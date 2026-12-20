# A-21 · 授权 / 合规 / 资产台账（100% 代码引用口径）

> **W8-D1 同步（2026-12-19 · 分支 `deliver/W8-D1` · 基线 `origin/main @ 5908541`）**：W7 新增的 **88 条 BLOCKED** AI 美术（W7-B1 12 / W7-B2 60 / W7-B3 16，15,408,128 B）已逐条处置并产出 [AI-ART-LEDGER-v3.md](./AI-ART-LEDGER-v3.md)（详见 §3.4 / §11）。处置分布：**可发布 0 · 需标注 76 · 替换 0 · 留待用户提交 12**；L-02 状态全部保持 `clearance=BLOCKED`（不改成 CLEAR）；88 条仍需用户提交 Steamworks AI 披露回执（G-04）与平台条款确认（G-08）。
>
> **v2 · 2026-12-16 · F-07 补证版**：基线更新到 `origin/main` @ `e9d7e94`；本轮只做「仓库内还能确认的来源补录 + 待提供缺口清单」，完整台账仍由 P-24 卡负责（`P-24-rights-ledger.md`），两边不是同一份。
> 审校对象：`Hangee-AI/xiuxian-assist`，基线 `e9d7e94`（2026-12-16 clone）；v1 基线为 `432bc85`。
> 范围：`docs/packaging/`、`README.md`、`src/`、`scripts/`、根目录 HTML、字体 / 音频 / 图片 / 3D / 视频引用、`package.json`、`package-lock.json`、`pnpm-lock.yaml`、LICENSE 类文件、`scripts/slim-manifest.json`。
> 性质：只读审计，**不改源码**；本文只出账与风险，不做法律结论。查不到就写「未确认」。
> 待用户 / lead 提供的材料单独成单：[A-21-user-provided-list.md](./A-21-user-provided-list.md)（26 条）。

---

## R-21 H4 热修补注（2026-12-19）· 授权待确认（标红）

> 用户裁决：1.0-rc.3 先把 BGM 回旧 8 首、恢复两条进场旁白；以下 10 个文件 **均来自剪映素材库 / 剪映体系导出**，商用授权 **<span style="color:#c00;font-weight:700">待用户确认授权</span>**，本表不替用户拍板。

| 编号 | 文件 | 用途（R-21 H4） | 来源 | 授权状态 | 若不确认，替代方案（二选一，不替用户拍板） |
|---|---|---|---|---|---|
| A-01 | `public/assets/voice/bgm/bgm-1.mp3` | 主菜单 / 场景日常曲 | 剪映素材库导出（`scripts/make-bgm-library.py` 记录） | <span style="color:#c00;font-weight:700">待用户确认授权</span> | ① CC0 曲库替换（见下方清单）；② 项目原创程序化重做（沿用 `scripts/lingxu_synth.py` 合成链路，按 0.4.0 听感重写 6 首日常曲） |
| A-02 | `public/assets/voice/bgm/bgm-2.mp3` | 主菜单 / 场景日常曲 | 剪映素材库导出 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 同上 |
| A-03 | `public/assets/voice/bgm/bgm-3.mp3` | 主菜单 / 场景日常曲 | 剪映素材库导出 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 同上 |
| A-04 | `public/assets/voice/bgm/bgm-4.mp3` | 主菜单 / 场景日常曲 | 剪映素材库导出 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 同上 |
| A-05 | `public/assets/voice/bgm/bgm-5.mp3` | 主菜单 / 场景日常曲 | 剪映素材库导出 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 同上 |
| A-06 | `public/assets/voice/bgm/bgm-6.mp3` | 主菜单 / 场景日常曲 | `JOBS` 无第 6 首映射；疑与 `tiyuan-01.mp3` 同源 | <span style="color:#c00;font-weight:700">待用户确认授权</span>（且来源缺失） | 优先查明来源；查不到按 CC0 / 原创重做替换，或从曲库删去该曲 |
| A-07 | `public/assets/voice/bgm/battle.mp3` | 战斗 / 渡劫 | 剪映素材库导出 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | CC0 战斗曲替换，或原创程序化重做（短循环、鼓点/低弦） |
| A-08 | `public/assets/voice/bgm/ending.mp3` | 大限 / 结局 | 剪映素材库导出 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | CC0 收束曲替换，或原创程序化重做（低钟 + 余韵） |
| A-12 | `public/assets/voice/intro-a-full.mp3` | H3 进场 CG 旁白 A | 剪映 / TTS 体系导出；无 `-full` 生成脚本记录 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 改为「字幕 + `intro-amb.mp3` 环境音」（`intro-amb` 为项目脚本合成，可商用）；或原创真人重录 / 可商用 TTS 重做并留条款 |
| A-13 | `public/assets/voice/intro-b-full.mp3` | H3 进场 CG 旁白 B | 同上 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 同上 |

### 若不确认：CC0 / 原创重做候选来源清单（只列来源，不替用户选）

| 用途 | 路径 ①：CC0 / 公共领域曲库（需逐条保存许可页与下载凭证） | 路径 ②：项目原创重做（无第三方权利负担） |
|---|---|---|
| 6 首日常 BGM | [OpenGameArt（CC0 筛选）](https://opengameart.org/art-search-advanced?field_art_type_tid%5B%5D=12&field_art_licenses_tid%5B%5D=4) · [FreePD（Public Domain）](https://freepd.com/) · [Kenney Audio（CC0）](https://kenney.nl/assets/category:Audio) | 用 `scripts/lingxu_synth.py` 的环形合成/混响/响度校准链路重写 6 首（D 宫五声 / 古琴 / 箫 / 远钟，60 BPM，96–120 s 无缝循环）；生成脚本与参数入库作凭证 |
| 战斗 BGM | 同上（选 CC0 战斗/紧张循环，逐首登记） | 原创合成：低弦脉冲 + 鼓点 + 雷云噪声，90–120 s 循环 |
| 结局 BGM | 同上（选 CC0 收束/静谧曲） | 原创合成：低钟 + 长余韵 + 主题回归 |
| 两条进场旁白 | [Freesound（CC0 筛选）](https://freesound.org/search/?f=license%3A%22Creative+Commons+0%22) 仅作音效/环境素材，中文旁白仍建议自录 | ① 字幕 + `intro-amb.mp3`（现成、自有脚本合成）；② 原创真人重录并保存授权书；③ 使用有明确商用条款的 TTS 并归档账号/条款快照 |

> 口径：以上 10 个文件在 rc.3 按用户裁决先回旧/回补，**但授权未确认前不得对外宣称「已授权 / 可商用」**；若用户最终不能确认剪映商用授权，按上表替换。详见 `docs/handoff/REPORT_R21-H4.md`。

---

## 0. 先看结论与硬限制

### 0.1 这份台账能保证什么、不能保证什么

| 项 | 事实 | 影响 |
|---|---|---|
| 代码引用 | 已扫完 `src/`、根目录 HTML、`docs/packaging/`、`package.json` / `package-lock.json`、字体 / 音频 / 图片 / GLB 路径 | 四类资产可按「代码引用」100% 建账 |
| 素材实体 | **仓库快照内没有 `public/`、`assets/`、`dist/`，没有任何 `.woff2` / `.mp3` / `.glb` / 立绘 / CG / 视频文件**；`git ls-files` 的 106 个二进制全部是 `docs/` 截图与交接产物 | 文件是否存在、大小、时长、是否试听、实际打包内容，**全部只能标未确认** |
| README 自述 | `README.md:84` 明确写「仓库是纯前端源码树，不含美术/音频素材与构建产物」 | 与本次扫描一致，不是漏扫 |
| 文档基准 | `P-04` / `P-06` 基于旧快照 `c27b90c`；部分数字与行号已和 HEAD 不一致（见 §8） | 本文以 HEAD 代码为准，旧文档只作线索 |
| 运行时 AI | 未发现游戏运行期调用生成式模型；`src/api/aholo.js` 未被运行时代码 import，`src/` 的 `fetch` 只取本地页面 / JSON / GLB / 音频 | 可维持「运行时不调用 AI」口径，但仍需在 Steam 内容调查里披露预生成 AI |
| 本轮补证（F-07） | 新增可确认项：`slim-manifest.json` 的文件级字节旁证、Fab/Megascans 15 包**实际在用**（原以为只是采购清单）、Meowa 生成的剑狱 40 张内嵌图、pixelfx MIT 随包、双 lockfile | 未确认项由 33 调整为 **35**；新增 4 条台账条目（I-13 / I-14 / D-21 / D-22）、修订 12 条；新增风险 R11–R13 |

### 0.2 状态与风险口径

| 状态 | 含义 |
|---|---|
| 已确认 | 来源、许可、商用、署名四项都能从仓库证据回答 |
| 部分确认 | 许可类型或来源有线索，但缺凭证 / 缺文件 / 缺条款文本 |
| 未确认 | 四项中至少一项答不出来，且没有可点证据 |
| 不适用 | 系统字体、运行时系统语音、非发行物等，不构成随包再分发 |

风险等级：**高**＝可能阻断上架或引发版权投诉；**中**＝上架前应补齐、否则审核 / 举证被动；**低**＝记录即可。

### 0.3 数量总表

| 类别 | 建账数量 | 其中未确认 | 说明 |
|---|---:|---:|---|
| 字体 | 17 个 family | 0 | 1 个随包自托管；15 个系统 / 本机回退；1 组 CSS 通用族。随包字体的 OFL 凭证缺失，单独标「部分确认」 |
| 音频 | 19 个文件 + 4 项非独立文件发声 | 19 | 19 个文件全部未试听；18 个文件许可未确认，另 1 项视频内音轨未确认 |
| AI 生成图 / 资产 | 151 张 2D + 40 张剑狱内嵌图 + 32 个 GLB 具体路径（+ 5 个 petal3d 名 + 3 个 `abyss/` 别名）+ 2 段视频 | 11 组 | 组内逐项数量见 §3；GLB 改为「具体路径」口径（A-21 v1 的「45」含别名与旧件，见 §8 #9） |
| 代码与素材 | 9 个直接依赖 + 92 个 lock 条目（含根） + 1 个 vendored 包 + pixelfx + 15 个 Fab 包 + Python 工具链 + 图标 / 非遗 / 截图 | 5 组 | 详见 §4；Fab 与 pixelfx 为本轮新增 |
| **合计** | — | **35 项** | 不含「部分确认」与「不适用」；较 v1 的 33 项 +2（Meowa、Fab 实际在用），pixelfx 记「部分确认」 |

**高风险 Top 3（v2 调整）**：① 8 首 BGM / 2 首心渊曲的来源与商用授权；② AI 图 / 视频去水印 + 无生成记录（新增 Meowa 40 张同样无记录）；③ GLB 来源凭证（`textured (n).glb` 20 件、心渊 9 件、Fab 烘焙 3 件）。

---

## 1. 字体台账

### 1.1 随包 / 自托管字体

| 编号 | font-family | 类型 | 出处 | 是否随包 | 许可 | 可否商用 | 署名 | 状态 | 依据与动作 |
|---|---|---|---|---|---|---|---|---|---|
| F-01 | `Lingxu Serif` | 随包自托管（`@font-face` 别名） | `src/fonts.js:9-12`；`shijing.html:11-14`；子集来源 `GAME_RELEASE_OPTIMIZATION.md:293`（以本机 `NotoSerifSC-VF.ttf` 子集化，1.1MB） | **是**（代码注入 `@font-face`，src 指向 `assets/fonts/NotoSerifSC-subset.woff2`） | SIL Open Font License 1.1（代码注释与 P-04 §1.3 记载；**仓库无字体文件、无 OFL 文本**） | 是（OFL 允许商用） | 要：保留版权行与 OFL 全文；OFL 不要求 UI 署名 | 部分确认 | 打包时把 `NotoSerifSC-subset.woff2` 与 `LICENSE-NotoSerifSC.txt` 放进 `dist/` 和安装目录；确认子集化未改字体名 / 保留声明；仓库补一份许可文本 |

> 说明：所有页面通过 `ensureSerifFont()` 注入同一个 `Lingxu Serif`，实际字体是 Noto Serif SC 子集。仓库没有 `assets/`，所以「字体是否真的随包」目前只能按代码意图记为「是」，不能核验文件。

### 1.2 系统字体 / 本机字体 / 通用族（不随包）

| 编号 | font-family | 类型 | 出处（示例） | 是否随包 | 许可 | 可否商用 | 署名 | 状态 | 依据与动作 |
|---|---|---|---|---|---|---|---|---|---|
| F-02 | `Noto Serif SC` | 本机字体（可选回退，不保证玩家机器有） | `src/style.css:13`；`secret-realm.html:20` | 否 | OFL 1.1（若本机安装的是 Noto；未随包） | 作为本机字体渲染可用；不得把字体文件随包再分发 | 否（不随包） | 不适用 | 记录为回退；若某台机器没有，继续回退到宋体 |
| F-03 | `Source Han Serif SC` | 本机字体（可选回退） | `src/style.css:13`；`backhill.html:19` | 否 | OFL 1.1（若本机安装的是 Source Han Serif） | 同上 | 否 | 不适用 | 同上 |
| F-04 | `Songti SC` | 系统字体（macOS 预装） | `src/style.css:13`；`scenes.html:108` | 否 | Apple 系统字体 EULA（未逐款附文本） | 作为系统字体渲染可用；不得提取 / 再分发字体文件 | 否 | 不适用 | 不随包；不要在外宣中称「自带宋体」 |
| F-05 | `STSong` | 系统字体（macOS 预装） | `scenes.html:108`；`walk.html:24` | 否 | Apple 系统字体 EULA | 同上 | 否 | 不适用 | 同上 |
| F-06 | `SimSun` | 系统字体（Windows 预装） | `scenes.html:108`；`walk.html:24` | 否 | Microsoft 系统字体 EULA | 同上 | 否 | 不适用 | 同上 |
| F-07 | `NSimSun` | 系统字体（Windows 预装） | `src/shijing/tex.js:98` | 否 | Microsoft 系统字体 EULA | 同上 | 否 | 不适用 | 同上 |
| F-08 | `PingFang SC` | 系统字体（macOS 预装） | `src/style.css:14`；`backhill.html:42` | 否 | Apple 系统字体 EULA | 同上 | 否 | 不适用 | 同上 |
| F-09 | `Microsoft YaHei` | 系统字体（Windows 预装） | `scenes.html:20`；`abyss.html:665` | 否 | Microsoft 系统字体 EULA | 同上 | 否 | 不适用 | 同上 |
| F-10 | `Hiragino Sans GB` | 系统字体（macOS 预装） | `src/style.css:14` | 否 | Apple 系统字体 EULA | 同上 | 否 | 不适用 | 同上 |
| F-11 | `KaiTi` | 系统字体（Windows 预装） | `src/jindeng/template.html:18` | 否 | Microsoft 系统字体 EULA | 同上 | 否 | 不适用 | 同上 |
| F-12 | `Kaiti SC` | 系统字体（macOS 预装） | `src/jindeng/template.html:18` | 否 | Apple 系统字体 EULA | 同上 | 否 | 不适用 | 同上 |
| F-13 | `STKaiti` | 系统字体（macOS 预装） | `src/jindeng/template.html:18` | 否 | Apple 系统字体 EULA | 同上 | 否 | 不适用 | 同上 |
| F-14 | `STXingkai` | 系统字体（macOS 预装） | `src/jindeng/template.html:100` | 否 | Apple 系统字体 EULA | 同上 | 否 | 不适用 | 同上 |
| F-15 | `Xingkai SC` | 系统字体（macOS 预装） | `src/jindeng/template.html:108` | 否 | Apple 系统字体 EULA | 同上 | 否 | 不适用 | 同上 |
| F-16 | `Arial Narrow` | 系统字体（Windows 预装） | `abyss.html:665` | 否 | Microsoft / Monotype 系统字体 EULA | 同上 | 否 | 不适用 | 同上 |
| F-17 | `system-ui` / `-apple-system` / `sans-serif` / `serif` / `ui-monospace` / `monospace` | CSS 通用族 | `src/style.css:14`；多处 | 否 | 无字体文件，由浏览器 / OS 解析 | 不适用（不是素材） | 否 | 不适用 | 无需动作 |

**字体小结**：随包只有 1 款（Noto Serif SC 子集，OFL）；其余全是系统 / 本机回退，不构成字体再分发。最大问题不是「字体许可不明」，而是 **OFL 文本和字体文件都不在本仓库快照；README 指向的 `assets/fonts/LICENSE-NotoSerifSC.txt` 只存在于完整工作区**，上架包必须补齐。

---

## 2. 音频台账

### 2.1 音频文件（19 个）

> 统一说明：**19 个文件全部不在仓库内，全部「未试听」**；时长除 `intro-amb.mp3` 外均无法从仓库确认。来源列里的「剪映导出」是 `scripts/make-bgm-library.py` 文件头与 `JOBS` 映射的记录，不等于已获商用授权。

| 编号 | 文件 | 代码出处 | 是否随包 | 来源 / 生成方式 | 许可 | 可否商用 | 署名 | 时长 | 试听 | 状态 | 修复动作 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A-01 | `assets/voice/bgm/bgm-1.mp3` | `src/bgm.js`（R-21 H4 回 0.4.0 曲库） | 是（R-21 H4 回补） | 本机 `Music/11月9日(1).mp3` → 剪映导出 → `make-bgm-library.py` 转码 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 未确认 | 未确认 | 未试听 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 找剪映会员商用条款、导出记录、购买凭证；不能确认则按 R-21 H4 替代清单换 CC0 / 原创重做 |
| A-02 | `bgm-2.mp3` | 同上 | 是（R-21 H4 回补） | `11月9日(2).mp3` | <span style="color:#c00;font-weight:700">待用户确认授权</span> | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 未确认 | 未确认 | 未试听 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 同上 |
| A-03 | `bgm-3.mp3` | 同上 | 是（R-21 H4 回补） | `11月9日(3).mp3` | <span style="color:#c00;font-weight:700">待用户确认授权</span> | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 未确认 | 未确认 | 未试听 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 同上 |
| A-04 | `bgm-4.mp3` | 同上 | 是（R-21 H4 回补） | `11月9日(5).mp3` | <span style="color:#c00;font-weight:700">待用户确认授权</span> | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 未确认 | 未确认 | 未试听 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 同上 |
| A-05 | `bgm-5.mp3` | 同上 | 是（R-21 H4 回补） | `11月9日(6).mp3` | <span style="color:#c00;font-weight:700">待用户确认授权</span> | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 未确认 | 未确认 | 未试听 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 同上 |
| A-06 | `bgm-6.mp3` | `src/bgm.js`（R-21 H4 回 0.4.0 曲库） | 是（R-21 H4 回补） | **`JOBS` 没有第 6 首的映射；来源完全未知**。`scripts/slim-manifest.json` 记 `bgm-6.mp3` 与 `assets/music/tiyuan-01.mp3` 的 out 同为 **2,620,021 字节**，疑同一文件 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 未确认 | 未确认 | 未试听 | <span style="color:#c00;font-weight:700">待用户确认授权</span>（来源缺失） | 先查明文件从哪来（是否为心渊曲副本）；不能确认则替换为 CC0 / 原创重做，或删除该曲目 |
| A-07 | `assets/voice/bgm/battle.mp3` | `src/bgm.js`（R-21 H4 战斗/渡劫映射） | 是（R-21 H4 回补） | 本机 `战斗.mp3` → 剪映导出 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 未确认 | 未确认 | 未试听 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 同 A-01；R-21 H4 已把 `setScene('tribulation')` / `setMode('battle')` 接到该曲 |
| A-08 | `assets/voice/bgm/ending.mp3` | `src/bgm.js`（R-21 H4 `playEnding` 映射） | 是（R-21 H4 回补） | 本机 `结束语.mp3` → 剪映导出 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 未确认 | 未确认 | 未试听 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 同 A-01 |
| A-09 | `assets/music/tiyuan-01.mp3` | `src/abyss/audio.js:103` | 是（意图） | 心渊自建层；仓库无生成脚本、无来源记录 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 补来源；补不到就换曲 |
| A-10 | `assets/music/battle.mp3` | `src/abyss/audio.js:104` | 是（意图） | 心渊战斗层；与主曲库同名不同目录；来源未注明 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同 A-09 |
| A-11 | `assets/voice/intro-amb.mp3` | `src/pano.js:1799` | 是（意图） | **项目内合成**：山风 + 松涛 + 远钟（`scripts/make-ambient.py`，numpy 合成） | 自有代码生成 | 是 | 否 | **64 秒**（脚本 `DUR=66`，首尾交叉淡化后 64s 循环） | 未试听 | 部分确认 | 保留生成脚本与参数作为凭证；文件入包后实际听一遍 |
| A-12 | `assets/voice/intro-a-full.mp3` | `src/pano.js:1879`；R-21 H4 `publish.sh` 回补 | 是（R-21 H4 回补，H3 进场 CG 用） | 代码找整段文件；`make-narration.py` 只产出分句 `intro-a-1..3`，**没有生成 `-full` 的脚本**；来源归入剪映 / TTS 体系 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 未确认 | 未确认 | 未试听 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 不能确认则改「字幕 + `intro-amb.mp3`」或重录 / 可商用 TTS 重做并留条款 |
| A-13 | `assets/voice/intro-b-full.mp3` | `src/pano.js:1891`；R-21 H4 `publish.sh` 回补 | 是（R-21 H4 回补，H3 进场 CG 用） | 同上 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 未确认 | 未确认 | 未试听 | <span style="color:#c00;font-weight:700">待用户确认授权</span> | 同上 |
| A-14 | `assets/voice/intro-a-1.mp3` | `scripts/make-narration.py` 输出 | 是（若生成） | edge-tts `zh-CN-YunjianNeural`，`rate -18%`、`pitch -22Hz`，再 asetrate / atempo / 混响 / loudnorm | 未确认（TTS 服务条款与音色商用权未归档） | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 确认实际用的是 edge-tts 免费接口还是 Azure 正式订阅；保存账号、音色、条款快照 |
| A-15 | `intro-a-2.mp3` | 同上 | 是（若生成） | 同上 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-16 | `intro-a-3.mp3` | 同上 | 是（若生成） | 同上 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-17 | `intro-b-1.mp3` | 同上 | 是（若生成） | 同上 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-18 | `intro-b-2.mp3` | 同上 | 是（若生成） | 同上 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-19 | `intro-b-3.mp3` | 同上 | 是（若生成） | 同上 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |

### 2.2 非独立文件 / 运行时发声

| 编号 | 项 | 代码出处 | 是否随包 | 来源 | 许可 | 可否商用 | 署名 | 时长 | 试听 | 状态 | 修复动作 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A-20 | `intro-a.mp4` / `intro-b.mp4` 内嵌音轨（若有） | `src/main.js:626,635`；`src/pano.js:1872,1884`；`index.html:81` | 是（视频随包） | 豆包 AI 视频生成；`scripts/clean-video.py:36` 用 `-an`，**经该脚本产出则无音轨**；实际文件是否经该脚本未确认 | 未确认 | 未确认 | 未确认 | 视频文档记录 8s + 12s；音轨未确认 | 未试听 | 未确认 | 先确认视频是否带音轨；若带，查来源并试听；不要与旁白叠音 |
| A-21 | 合成音效 37 条（主游戏 28 + 斗法 9） | `src/audio.js:140`、`:469` | 否（代码现场合成） | 项目代码 WebAudio 合成，零素材文件 | 自有代码 | 是 | 否 | 不适用 | 未试听 | 已确认 | 无需授权动作；可对外说「音效为程序合成」 |
| A-22 | 合成古琴回退 | `src/bgm.js:54` 起 | 否（代码现场合成） | 项目代码合成（D 调、BPM 52、48 拍循环） | 自有代码 | 是 | 否 | 不适用 | 未试听 | 已确认 | 无需授权动作 |
| A-23 | 浏览器 `speechSynthesis` 系统语音 | `src/pano.js` 的旁白回退 | 否（玩家 OS 运行时） | 玩家操作系统语音 | 不随包 | 不适用 | 否 | 不适用 | 未试听 | 不适用 | 商店页不得据此宣称「有配音」 |

**音频小结**：真正干净的是合成音效、合成古琴、`intro-amb`；**BGM 8 首 + 心渊 2 首 + 旁白 6 句 + 2 个整段旁白文件全部未确认**。其中 `bgm-6` 连生成映射都没有，是最容易被漏掉的一首。

### 2.3 文件级旁证（本轮新增，`scripts/slim-manifest.json`）

> 该清单是发布瘦身脚本的产物记录，只记输出字节数，但能证明「打包时这些文件存在 / 不存在」，比纯代码推断强一档。下列均为 `dist-share` 条目。

| 文件 | out（字节） | 能说明什么 |
|---|---:|---|
| `assets/voice/bgm/bgm-1.mp3` | 1,453,004 | 8 首曲目里 7 首有实际文件记录 |
| `bgm-2.mp3` | 2,212,172 | 同上 |
| `bgm-3.mp3` | 1,738,988 | 同上 |
| `bgm-4.mp3` | 1,474,604 | 同上 |
| `bgm-5.mp3` | 743,948 | 同上 |
| `bgm-6.mp3` | **2,620,021** | **与 `music/tiyuan-01.mp3` 同值**，疑同一文件 |
| `battle.mp3`（主曲库） | 985,292 | 有文件 |
| `ending.mp3` | 435,788 | 有文件 |
| `assets/music/tiyuan-01.mp3` | **2,620,021** | 心渊探索层；与 `bgm-6` 同值 |
| `assets/music/battle.mp3` | **无条目** | 心渊战斗层在 `dist-share` 未记录，可能未随包 |
| `assets/voice/intro-amb.mp3` | 768,670 | 环境音有文件 |
| `intro-a-full` / `intro-b-full` / `intro-a-1..3` / `intro-b-1..3` | **无条目** | **打包时这 8 个旁白文件不在发布目录**；与代码只找 `-full` 一致 |

**由此可确认的两点**（不涉及授权判断）：
1. `bgm-6` 很可能不是独立第 6 首，而是心渊曲的副本；台账仍按「未确认」处理，等文件本身核对。
2. 线上开场「旁白」目前只能证明到「字幕 + 系统语音回退」：`src/pano.js` 只调 `playVoice('intro-*-full','')`，回退 `speak('')` 为空串；6 个分句文件**全仓库 0 处代码引用**。因此不能对外称「有配音」，也不能把 6 个分句的 TTS 条款当成已随包素材。

---

## 3. AI 生成图 / 资产台账

> Steam 的「内容调查」要求披露开发或运行中使用的生成式 AI，区分「预生成」与「实时生成」；本项目未发现运行时生成，因此全部按预生成披露。官方依据：[Steamworks 内容调查（简体中文）](https://partner.steamgames.com/doc/gettingstarted/contentsurvey?l=schinese)。商店页若出现「AI Generated Content Disclosure」区块，文案应与内容调查一致；本文不代替法务判断。
>
> **工具口径补充（v2）**：仓库里有三条生图管线，不能一律写「豆包 / 即梦」——① `docs/24-report.md:84` 记豆包出 2:1 全景与舆图；② `scripts/gen-image.mjs:1-6,67` 与 `scripts/gen-art.mjs:1-12` 走 **Aholo Lux3D `multimodalToImage`** 文生图 / 图生图；③ `scripts/build-meowa-manifest.py` + `embed-meowa-art.py` 走 **Meowa** 生成剑狱像素素材。三家的账号、条款、署名要求各不相同，生成记录必须按工具分开归档。

### 3.1 AI 生成 2D 图（代码引用 151 张）

| 编号 | 资产组 | 数量 | 代码 / 文档出处 | 生成工具 | 生成记录 | 随包 | 许可 / 商用 | 平台披露 | 状态 | 动作 |
|---|---|---:|---|---|---|---|---|---|---|---|
| I-01 | 事件 CG | 28 张 | `src/scenes.js:1322-1351` 的 `CG_LIST`；`assets/cg/<name>.jpg`；提示词 `docs/07-scene-images.md` | 豆包 / 即梦（文生图） | **无生成记录归档**：无账号、日期、原图、批次；只有提示词文档 | 是（意图） | 未确认 | Steam 预生成 AI 披露：是 | 未确认 | 逐张登记生成时间 / 账号 / 提示词 / 原图；挑出可能撞 IP 的图替换 |
| I-02 | 全景 pano | 22 张（文档记录） | `src/pano.js` 的 `assets/pano/<name>.jpg`；提示词 `docs/14-panorama-prompts.md`、`docs/15-location-panorama-prompts.md`；数量见 `docs/release-grade-deep-dive.md:109` | 豆包 / 即梦（2:1） | **无生成记录归档**；`docs/24-report.md:85` 明确记录「OpenCV inpaint 擦掉『豆包AI生成』」 | 是（意图） | 未确认；**去水印合规性未确认** | Steam 预生成 AI 披露：是 | 未确认 | 先读豆包 / 即梦条款是否允许去除生成标识；不合规则重生成或换无水印授权版；保留原始带水印母版 |
| I-03 | 地点 / 舆图静态图 | 4 张 | `src/scenes.js`：`assets/scenes/gate.jpg`、`plaza.jpg`、`sect-map-hi.jpg`、`tribulation.jpg` | 豆包 / 即梦 | 无生成记录 | 是（意图） | 未确认 | Steam 预生成 AI 披露：是 | 未确认 | 同 I-01；舆图若含真实地名 / 文物元素，逐项核 |
| I-04 | 人物立绘 | **85 个唯一文件名 / 90 个岗位条目** | `src/npc_pool.js` 的 `NPC_POOL`；`src/data_people*.js` 的 `art`；提示词 `docs/20-npc-prompts.md`、`docs/22-npc-prompts-60.md` | 豆包 3:4 白底 → 去背 / 抠图（`tools/cutout.py`） | 无生成记录；文档只记「白底去背 → 立绘」 | 是（意图） | 未确认 | Steam 预生成 AI 披露：是 | 未确认 | 逐人登记；确认无真人肖像 / 可识别真人特征；去背不改版权归属，但生成记录仍要留 |
| I-05 | 妖兽 / 画谱卡 | 10 个唯一文件名（13 个战斗条目） | `src/realm_content.js:18,81` 的 `BEASTS` / `ELITES`；`assets/beasts/` | 豆包 + 去背 | 无生成记录 | 是（意图） | 未确认 | Steam 预生成 AI 披露：是 | 未确认 | 同 I-04；画谱卡风格与立绘分开登记 |
| I-06 | 标题背景 | 2 张 | `index.html`：`assets/scenes/gate-v2.jpg`、`gate-lite.webp` | AI 生成 + 后处理（`GAME_RELEASE_OPTIMIZATION.md` §3.2 记录） | 无生成记录 | 是（意图） | 未确认 | Steam 预生成 AI 披露：是 | 未确认 | 同 I-01；确认 `gate-lite.webp` 是否由 `gate-v2.jpg` 压缩而来，保留母版 |
| I-13 | 剑狱内嵌像素素材 | **40 张 WebP（data URI）+ 5 张章节 CG** | `dungeon.html` 内 40 个 `data:image/webp;base64`；CG 键 `cg_prologue` / `cg_s2` / `cg_s3` / `cg_s4` / `cg_end`；`scripts/build-meowa-manifest.py`、`scripts/embed-meowa-art.py` | **Meowa**（meowa.ai，像素 / 游戏资产生成） | **无**：无账号、套餐档位、生成日期、原图 | 是（`dungeon.html` 已上线） | **待定**：Meowa 条款规定付费档生成物可商用且无需署名，免费档仅非商业；账号是否付费未知 | Steam 预生成 AI 披露：是 | 未确认 | 补账号 + 套餐 / 点数记录 + 生成批次；若为免费档，必须重生成或替换；确认 5 张 CG 未用第三方参考图 |

### 3.2 AI 生成 3D / 视频（32 个 GLB 具体路径 + 5 个 petal3d 名 + 2 段视频）

| 编号 | 资产组 | 数量 | 代码 / 文档出处 | 生成工具 | 生成记录 | 随包 | 许可 / 商用 | 平台披露 | 状态 | 动作 |
|---|---|---:|---|---|---|---|---|---|---|---|
| I-07 | 后山 hub / 秘境四图 / 塔 / 角色 / 道具 GLB | **32 个具体路径**（含与心渊共用的名字；`abyss/` 前缀别名 3 个另计） | `src/backhill/`、`src/secret-realm/`、`backhill.html`、`secret-realm.html`；`docs/34-asset-inventory.md`；`scripts/gen-prop.mjs:1-20`（gate / alchemy / sword / realm / tribulation）、`gen-character.mjs:1-14`、`gen-tower-low.mjs:1-3` | Aholo Lux3D；部分程序化 / 后处理；`petal3d` 另有 3 个 Fab 烘焙件（见 I-14 与 D-20） | **部分**：`docs/24-report.md` 有 taskId（4876237 / 4876364 / 4876622）与 worldId；无账号条款快照 | 是（意图） | 未确认（Aholo 平台条款未归档） | Steam 预生成 AI 披露：是（AI 3D 部分） | 未确认 | 逐件登记工具 / 账号 / 批次 / taskId；确认 Aholo 条款允许游戏发行与再分发 |
| I-08 | `textured (n).glb` 原始批次 | 20 件（其中 11 件已改名；8 个改名件在 HEAD 代码有引用，`lantern-stone` / `bones-armor` / `sword-giant` 无引用；4 件识别未用，6 件未识别） | `docs/34-asset-inventory.md:1-40`：原始文件在 `C:\Users\18007\Downloads\`，仅记「从 Downloads 下的一批」 | **未确认**（可能是 AI 3D 生成，也可能是下载素材；文档未写工具） | **无**：没有生成记录、购买记录、授权记录 | 部分（11 件可能进包） | 未确认 | Steam 预生成 AI 披露：若为 AI 生成则「是」；当前连是否 AI 都不能确认 | 未确认 | 逐件补凭证；补不到就替换（后山五景是纯代码，可作替代） |
| I-09 | 心渊 GLB | 9 个 | `src/abyss/assets.js:8-16`：`shade.glb`、`sword.glb`、`spider.glb`、`boss.glb`、`gate.glb`、`pillar-a.glb`、`banner.glb`、`stele.glb`、`lantern.glb` | **未确认**（仓库无对应生成脚本 / 文档） | 无 | 是（意图） | 未确认 | Steam 预生成 AI 披露：若为 AI 生成则「是」 | 未确认 | 同 I-08；先查文件元数据 / 生成日志，查不到就替换或删除 |
| I-10 | 开场视频 | 2 段 | `src/main.js:626,635`、`src/pano.js:1872,1884`：`assets/video/intro-a.mp4`、`intro-b.mp4`；`docs/12-intro-video.md:18-33` | 豆包视频生成 | **部分**：有 241 帧水印位置记录与去水印脚本；无生成账号 / 日期 / 原始母版 | 是（意图） | 未确认；**去水印合规性未确认** | Steam 预生成 AI 披露：是 | 未确认 | 确认平台条款；保留原始带水印母版；不合规则重生成 / 购买授权 |
| I-14 | 风回原 petal3d 烘焙 GLB | 5 个（`beech` / `rocks` / `grass` / `wildgrass` / `forestfloor`） | `src/petal3d/assets.js:23`；`scripts/bake-mega-glb.mjs:15-19` | **非 AI**：`beech` / `rocks` / `grass` 由 Fab 包烘焙；另 2 个来源未注明 | 有脚本可复现（3 个）；无 Fab 订单 | 是（`petal3d` 为仓库页，`publish.sh` 只发 `petal2d`，是否进包待定） | **部分确认**：Fab EULA 可查，档位未知（见 D-20）；另 2 个来源未注明 | 不适用（非 AI）；Fab 声明义务适用 | 部分确认 | 补 Fab 订单；确认 `wildgrass` / `forestfloor` 来源；确认是否进发行包 |

### 3.3 非 AI / 非发行物对照（避免把截图算成 AI 图）

| 编号 | 资产组 | 数量 | 出处 | 性质 | 随包 | 状态 | 说明 |
|---|---|---:|---|---|---|---|---|
| I-11 | 图鉴实机截图 `GALLERY` | 66 项 | `src/gallery-data.js:1-3`；`src/scenes.js` 的 `assets/pano/${n}` | **实机截图，不是 AI 生成图** | 是（意图） | 已确认 | 由 `scripts/process_screenshots.py` 自动生成；本身是游戏画面，不增加 AI 披露项 |
| I-12 | `docs/` 截图 / 交接产物 | 106 个受版本控制的二进制 | `docs/assist-input/`、`docs/handoff/artifacts/` 等 | 文档证据，不是发行素材 | 否 | 已确认 | 不参与商店包授权，但对外发 press kit 时仍需确认截图内无第三方素材 |

**AI 小结**：2D 151 张 + 剑狱内嵌 40 张全部是「AI 生成 + 人工挑选 / 后处理」；3D 40 个具体路径、视频 2 段也含 AI 生成（另有 3 个 Fab 烘焙 GLB 不属于 AI）。**没有任何一组有完整的生成记录 / 平台商用条款 / 原始母版归档**。最危险的是 I-02（pano 去水印）与 I-10（视频去水印）；I-13 是 v2 新发现，风险等级与 I-02 同级（同样是无记录 + 可能免费档）。

### 3.4 W7 新增 88 条 BLOCKED（W8-D1 同步 · 2026-12-19）

> 逐条 88 行（资产路径 / 来源 / 当前状态 / 处置 / 依据 / 剩余风险 / 用途 / 字节 / sha256）见 [AI-ART-LEDGER-v3.md](./AI-ART-LEDGER-v3.md)；本节只同步分组与口径。A-21 v2 的 §3.1 仍为 2026-12-16 基线统计，不含 W7 增量。

| 编号 | 资产组 | 数量 | 字节 | 代码/证据出处 | 生成工具 | 生成记录 | 随包 | 许可/商用 | 平台披露 | 状态 | 处置 | 剩余风险 |
|---|---|---:|---:|---|---|---|---|---|---|---|---|---|
| I-15 | W7-B1 主视觉 Key Art（3 张 × 16:9/9:16 × JPG/WebP） | 12 | 3,263,982 | `public/assets/art/w7/**`；`docs/packaging/W7-gallery/manifest.json`；`deliver/W7-B1/prompts.json`、`process_w7_b1.py`（`origin/deliver/W7-B1` / `origin/lingxu/integration`） | 平台 `GenerateImage` 文生图（2026-12-18） | prompt/原始尺寸/raw sha256 有；**模型/权重/版本/seed 未返回**；raw 带「AI生成」角标，后处理裁底 9%（raw 不入库） | 是（已接线标题/云游/后山/landing） | **未确认**（平台商用条款/模型权重未归档） | Steam 预生成 AI 披露：是 | `in_package` / **BLOCKED** | **留待用户提交** | 高：平台条款与去角标合规待用户/平台确认；G-04/G-08 未闭环；若不允许则转替换 |
| I-16 | W7-B2 高光事件插画（30 张 × JPG/WebP） | 60 | 9,466,258 | `public/assets/cg/w7-e*.{jpg,webp}`；`deliver/W7-B2/prompts.json`、`process_w7_b2.py`、`output-manifest.json`；`docs/review/w7/B2/integration-check.json` | 平台 `GenerateImage` 文生图（2026-12-19） | 同上；30/30 人工检视 PASS（e13/e23/e26 重生去伪字） | 是（已接线 `src/data_events_ext15.js` 事件卡） | **未确认** | Steam 预生成 AI 披露：是 | `in_package` / **BLOCKED** | **需标注** | 高：平台条款/去角标待确认；已接线玩家可见路径；G-04/G-08 未闭环 |
| I-17 | W7-B3 立绘（12 人 + 阿蘅 4 表情，透明底 PNG8） | 16 | 2,677,888 | `public/assets/npc/w7/**`；`deliver/W7-B3/prompts.json`、`process_w7_b3.py`、`output-manifest.json`；`docs/review/w7/B3/verify-report.json` | 平台 `GenerateImage` 文生图（2026-12-19） | 同上；16/16 透明底 PNG8 ≤200KB；4 张弃稿未入库 | 是（已接线 `src/scenes.js` / `src/data_events_ext16.js`） | **未确认** | Steam 预生成 AI 披露：是 | `in_package` / **BLOCKED** | **需标注** | 高：平台条款/去角标待确认；已接线玩家可见面板/事件卡；未见第三方 IP/真人肖像（内部审阅）；G-04/G-08 未闭环 |
| **合计** | — | **88** | **15,408,128** | — | — | — | — | — | — | **0 CLEAR / 88 BLOCKED** | **可发布 0 / 需标注 76 / 替换 0 / 留待用户提交 12** | 88 条共用用户侧 Steamworks 回执 + 平台条款确认 |

---

## 4. 代码与素材台账

### 4.1 直接依赖与实际 import

| 编号 | 包 / 组件 | 声明版本 | lock 实际版本 | 实际 import / 使用 | 用途 | 许可 | 是否随包 | 可否商用 | 署名 | 状态 |
|---|---|---|---|---|---|---|---|---|---|---|
| D-01 | `three` | `^0.170.0` | `0.170.0` | `src/pano.js`、`src/abyss/assets.js`、`src/walk.js`、`src/backhill/` 等 44 处 `from 'three'` | 3D 渲染 | **MIT**（`package-lock.json` 元数据；仓库无 LICENSE 文本） | 是（运行期） | 是 | 要：随包附 MIT 声明与版权行 | 部分确认（缺 MIT 声明） |
| D-02 | `vite` | `^5.4.11` | `5.4.21` | `package.json` scripts；`scripts/*.mjs` 间接 | 构建 / dev server | **MIT**（lock 元数据） | 否（仅构建期） | 是 | 构建工具，不进发行包；如分发源码需附 | 已确认 |
| D-03 | `esbuild` | `^0.28.2` | `0.28.2` | 15 处 `from 'esbuild'`（`scripts/*.mjs`） | 打包 | **MIT**（lock 元数据） | 否（仅构建期） | 是 | 同上 | 已确认 |
| D-04 | `electron` | `33.0.0` | **lock 无此包** | `desktop/main.cjs:15`、`desktop/preload.cjs:11` `require('electron')` | 桌面壳运行时 | Electron 官方为 MIT；**仓库无 LICENSE 文本、lock 未锁定** | 是（若发桌面版） | 是 | 要：Electron MIT + Chromium 的 BSD 等声明 | 部分确认 |
| D-05 | `electron-builder` | `25.1.8` | **lock 无此包** | `scripts/build-desktop.mjs:85` 动态 import | 桌面打包 | 官方为 MIT；**仓库无 LICENSE 文本、lock 未锁定** | 否（仅构建期） | 是 | 构建工具 | 部分确认 |
| D-06 | `@manycore/aholo-sdk-asset` | `^1.3.0` | `1.4.0` | `scripts/gen-prop.mjs:16`、`gen-character.mjs`、`gen-world.mjs` 等 | 资产生成 | **MIT**（`package-lock.json` 元数据；仓库无条款文本） | 否（开发期） | 是（按 MIT 元数据） | 若随包 / 再分发要附 MIT 声明 | 部分确认 |
| D-07 | `@manycore/aholo-sdk-lux3d` | `^1.9.0` | `1.10.0` | `scripts/gen-*.mjs` 9 处 | 3D 资产生成 | **MIT**（lock 元数据；无文本） | 否（开发期） | 是（按 MIT 元数据） | 同上 | 部分确认 |
| D-08 | `@manycore/aholo-sdk-world` | `^1.4.0` | `1.5.0` | `scripts/gen-world.mjs:17` | 世界生成 | **MIT**（lock 元数据；无文本） | 否（开发期） | 是（按 MIT 元数据） | 同上 | 部分确认 |
| D-09 | `@manycore/aholo-viewer` | `^1.12.0` | `1.16.0` | `src/walk.js:25`、`src/viewer-test.js:13` | 3DGS 查看器 | **MIT**（lock 元数据；无文本） | **是（仅 `walk.html` / `viewer.html` 技术演示页）** | 是（按 MIT 元数据） | 若技术演示页进包，要附 MIT 声明 | 部分确认 |
| D-10 | `@manycore/aholo-sdk-core` | 传递依赖 | `1.4.0` | 由 aholo SDK 间接引入 | 传递依赖 | **MIT**（lock 元数据） | 否 / 随 SDK | 是 | 若随包要附 | 部分确认 |

### 4.2 vendored / 传递依赖 / 工具链

| 编号 | 包 / 组件 | 版本 / 位置 | 实际使用 | 许可 | 是否随包 | 状态 | 说明 |
|---|---|---|---|---|---|---|---|
| D-11 | `rollup` / `postcss` / `nanoid` / `picocolors` / `source-map-js` / `fsevents` 等 | lock 记录 | Vite 传递依赖 | MIT / ISC / BSD-3-Clause（lock 元数据） | 否（仅构建期） | 已确认 | `source-map-js` 为 BSD-3-Clause，其余 MIT / ISC；构建期不随包 |
| D-12 | `scripts/.vendor/blake3` | 1.1MB vendored | **未发现任何 `import` / `require` 引用**（`scripts/`、`src/` 均无） | **MIT**（`scripts/.vendor/blake3/LICENSE`，Copyright © 2019 Connor Peet） | 否（当前未引用） | 已确认 | 若将来打进发行包，需附 MIT 声明；当前建议删除或注明用途 |
| D-13 | Python 资产工具链：Pillow / OpenCV / numpy / imageio-ffmpeg / edge-tts | `scripts/*.py` | 去背、inpaint 去水印、合成环境音、TTS | **未确认**（仓库无 Python 依赖清单 / license 文件；工具本身不随包） | 否（仅生产期） | 未确认 | 输出物授权取决于工具 / 服务条款；edge-tts 的语音商用权是重点 |
| D-14 | 生成平台服务条款：豆包 / 即梦 / 剪映 / Aholo / Meowa / Azure（edge-tts） | — | 2D / 视频 / BGM / 3D / TTS | **未确认**（无条款快照、无账号记录） | 不适用 | 未确认 | 这是 AI 资产与 BGM 风险的根凭证；必须归档。Meowa 条款已可点（付费档可商用、免费档不可），但账号档位未知 |

### 4.2b 随包第三方代码（本轮新增）

| 编号 | 包 / 组件 | 版本 / 位置 | 实际使用 | 许可 | 是否随包 | 状态 | 说明 |
|---|---|---|---|---|---|---|---|
| D-21 | `pixelfx` | `scripts/build-pixelfx.mjs` 打包为 `window.PFX`；源码在完整工作区 `vendor/pixelfx`（**不在快照**） | `dungeon.html:15007-15009` 像素特效层；`scripts/.pfx-entry.mjs` 全量入口 | **MIT**（`build-pixelfx.mjs:68` banner 与 `dungeon.html` 注释均写 MIT + 上游 URL） | **是**（`dungeon.html` 已上线） | 部分确认 | MIT 要求随副本保留版权行与许可全文；当前只有一行中文注释 + URL，`THIRD_PARTY_LICENSES.txt` 里也没有；需补上游 commit 与 LICENSE 全文 |
| D-22 | 双 lockfile | `package-lock.json`（npm）与 `pnpm-lock.yaml`（pnpm 9）并存 | 构建 / 依赖解析 | — | 不适用 | 未确认 | 两份 lock 不一致：`pnpm-lock.yaml` 同样**无 `electron` / `electron-builder`**；aholo 版本也不同（pnpm 1.3.0/1.9.0/1.4.0/1.12.0 vs npm 1.4.0/1.10.0/1.5.0/1.16.0）。上架前需定一份为准并重生成 |

### 4.3 非遗 / 图标 / 截图 / 项目自身许可

| 编号 | 项 | 出处 | 来源 | 许可 | 可否商用 | 署名 | 状态 | 说明 |
|---|---|---|---|---|---|---|---|---|
| D-15 | 非遗素材 | 全仓库检索 `非遗` / `非物质文化遗产`：**0 处**；检索 `佛龛` / `经幡` / `古琴` 等文化母题：仅出现在 AI 提示词与程序化描述 | 未发现直接引入的非遗扫描件 / 传承人作品 / 纹样库 | 不适用（未发现素材） | 不适用 | 不适用 | 部分确认 | 目前不能证明使用了非遗素材，也不能证明 AI 输出与某件具体非遗作品无关；若外宣提「非遗」，必须先补来源 |
| D-16 | 图标 | `index.html` / `scenes.html` / `panorama.html` 等：0 个 `<svg>`、0 个图标字体、0 个 emoji 图标库 | 文字 / CSS 绘制 / 原生控件 | 项目自有 | 是 | 否 | 已确认 | 没有 Font Awesome / Material Icons / iconfont 之类依赖 |
| D-17 | 图鉴实机截图 | `src/gallery-data.js` 66 项；`assets/pano/` | 游戏实机截图（`scripts/process_screenshots.py` 自动生成） | 项目自有画面 | 是 | 否 | 已确认 | 作为商店页截图时，确认画面内无第三方字体 / 素材的额外限制 |
| D-18 | 项目自身 LICENSE | 根目录无 `LICENSE` / `COPYING` / `NOTICE`；仅 `scripts/.vendor/blake3/LICENSE` | — | **无项目授权文本** | 未确认 | 未确认 | 未确认 | 发行前需定 EULA / 最终用户许可；代码是否开源、是否允许反编译要写清 |
| D-19 | `THIRD_PARTY_LICENSES.txt` / NOTICE | 仓库内不存在 | — | — | — | — | 未确认 | 必须新建：three MIT、@manycore MIT（若随包）、Electron MIT + Chromium BSD、Noto OFL、**pixelfx MIT（D-21）**、其余构建依赖 |
| D-20 | Megascans / Fab 扫描件（15 个包） | **已确认在用（不是只采购清单）**：`scripts/copy-mega.py:1-10` 从 `FabLibrary` 复制到 `public/assets/mega`；`src/secret-realm` 31 处、`src/backhill/main.js:2212`、`scripts/build-secret-realm.mjs:73`、`scripts/build-jindeng.mjs:33-34`；`scripts/bake-mega-glb.mjs:15-19` 把 3 个包烘成 `beech/rocks/grass.glb` | 15 个包名见 §6 附注 | **Fab EULA**（[官方](https://www.fab.com/eula)）：可作为 Project 依赖随包分发，但须限制终端用户提取、不得单独分发；许可分 Personal / Professional 档，近 12 个月数字内容业务收入 > 10 万美元只能买 Professional | 取决于是否买到对应档位 | 条款未要求署名（以各包 EULA 为准） | 未确认 | 逐包补订单与许可档位；确认是否有「禁止游戏内使用」的包；`public/assets/mega` 原始 gltf 不应作为可提取文件随包 |

**代码小结**：`three` / `vite` / `esbuild` 的 MIT 类型有 lock 证据；`@manycore` 在 `package-lock.json` 里也标了 MIT，但**仓库没有条款文本，P-04 仍写「未确认」**，需要统一口径。`electron` / `electron-builder` 根本没进 lock，桌面版依赖清单不完整，是上架前的实际缺口。

---

## 5. 未确认项汇总与风险清单

### 5.1 未确认 35 项分布（v2）

| 类别 | 未确认项 | 具体 |
|---|---:|---|
| 音频 | 19 | A-01～A-10（10 首 BGM / 心渊曲）、A-12～A-20（2 个整段旁白 + 6 个分句 + 视频内音轨） |
| AI 生成图 / 资产 | 11 | I-01～I-10（2D 六组 + 3D 三组 + 视频一组）+ **I-13（剑狱 Meowa 40 图 + 5 CG，v2 新增）** |
| 代码与素材 | 5 | D-13（Python 工具链）、D-14（生成平台条款）、D-18（项目 LICENSE）、D-19（第三方声明）、**D-20（Fab 15 包，v2 由「部分确认」升级为未确认）** |
| 字体 | 0 | F-01 许可类型已知，仅缺 OFL 文本 / 字体文件，记「部分确认」 |
| **合计** | **35** | 较 v1 的 33 项：+I-13、+D-20 实际在用 |

### 5.2 风险清单（高 → 低）

| # | 等级 | 风险 | 证据 | 后果 | 修复动作 |
|---|---|---|---|---|---|
| R1 | **高** | 8 首主曲库 + 2 首心渊曲来源 / 商用授权未确认；`bgm-6` 连 `JOBS` 映射都没有 | `scripts/make-bgm-library.py:9-25`；`src/bgm.js:16-19`；`src/abyss/audio.js:103-104`；`P-06 §8` | 版权投诉 / 下架 / 索赔；商店审核问询 | 逐首补剪映会员商用条款 + 购买 / 导出记录；`bgm-6` 单独查明；补不到一律替换为可商用曲库 |
| R2 | **高** | AI 图 / 视频去水印 + 无生成记录（pano 22 张、开场视频 2 段、剑狱 Meowa 40 图） | `docs/24-report.md:85`（OpenCV inpaint）；`docs/12-intro-video.md:18-33`（裁切 / 逐帧遮水印）；`scripts/clean-video.py`；`dungeon.html` 40 个 data URI；`scripts/embed-meowa-art.py` | 违反生成平台条款；被举报后商店下架；无法举证；若为中国大陆分发还涉及 AIGC 标识 | 先读豆包 / 即梦 / Meowa 条款；不合规则重生成或购买无水印商用授权；**保留原始带水印母版**；逐张 / 逐段补生成记录 |
| R3 | **高** | GLB 来源不清：`textured (n).glb` 20 件（仅记「从 Downloads 下的一批」）、心渊 9 件（无脚本 / 文档）、Fab 烘焙 3 件（有包名无订单） | `docs/34-asset-inventory.md:1-40`；`src/abyss/assets.js:8-16`；`scripts/bake-mega-glb.mjs:15-19`；`src/backhill/`、`src/secret-realm/` | 权属不清；再分发风险；无法回答 Steam 的 AI 3D 披露 | 逐件登记工具 / 账号 / 批次 / taskId / Fab 订单；补不到就替换；技术演示页（`walk.html` / `viewer.html`）建议不进发行包 |
| R4 | **高** | 旁白 TTS 音色商用条款未确认；代码只找 `-full`，而 `slim-manifest` 无 `-full` 也无 6 个分句 → 打包时发布目录没有旁白文件 | `src/pano.js:1879,1891`（`playVoice(..., '')`）；`scripts/make-narration.py:11-22`；`scripts/slim-manifest.json`；全仓库检索 `intro-a-1` 0 处 | 不能对外称「有配音」；若 `-full` 实际存在则 TTS 商用风险仍在；音色随 OS 变 | 确认 `-full` 是否存在；若存在补 edge-tts / 硅基流动 / 火山 / Azure 的服务与音色条款；若不存在，明确「字幕 + 系统语音」口径并删掉分句脚本的误导 |
| R5 | **高** | 发行素材实体与凭证不在仓库：无法核验文件、时长、打包内容；无 `asset-receipts/` | `README.md:84`；`git ls-files` 无 `public/` / `assets/` / `dist/`；仓库无授权台账目录 | 「100% 台账」只能到代码引用层；审核 / 维权时无法举证 | 在完整工作区建 `docs/packaging/asset-receipts/`（不入公开镜像），按本台账挂凭证；发行包生成 `ASSET_MANIFEST`（路径 / 大小 / sha256 / 来源 / 许可） |
| R6 | **中** | 第三方声明缺失：`THIRD_PARTY_LICENSES.txt` 不存在；three MIT、@manycore MIT、Electron / Chromium、Noto OFL、**pixelfx MIT** 都未完整随包 | 仓库无 `LICENSE` / `NOTICE`；`package-lock.json` 仅有 license 元数据；`dungeon.html:15007-15009` 只有一行 MIT 注释 | MIT / OFL / BSD 声明义务未履行；桌面版审核风险 | 生成 `THIRD_PARTY_LICENSES.txt`；桌面版另附 Electron / Chromium 声明；pixelfx 补上游 LICENSE 全文与版权行 |
| R7 | **中** | Steam AI 披露尚未落到商店页 / 内容调查 | `P-02` 只有草案；仓库无已提交的披露表单 | 商店页被退回 / 审核问询 | 按 Steam 内容调查填「预生成 AI」；商店页加 AI 披露区块；文案与 P-02 / P-04 逐字一致；明确「运行时不调用 AI」 |
| R8 | **中** | 字体 OFL 文本与字体文件不在仓库；README 写了 `assets/fonts/LICENSE-NotoSerifSC.txt` 但该路径在快照不存在 | `src/fonts.js:1-12`；`README.md:165`；`shijing.html:11-14` | OFL 声明保留义务未履行；无法证明子集来源 | 把字体 + OFL 全文放进 `dist/` 与安装目录；仓库补 `assets/fonts/LICENSE-NotoSerifSC.txt`；记录子集化脚本 / 参数 |
| R9 | **中** | 项目自身无 LICENSE / EULA；两份 lock 与 `package.json` 不同步（npm lock 根版本 0.1.0、无 electron / electron-builder；pnpm lock 也无 electron，且 aholo 版本不同） | 根目录无 LICENSE；`package-lock.json` 根 `version: 0.1.0`；`pnpm-lock.yaml:1-20`；`package.json:43-44` | 发行授权范围不清；桌面依赖无法复现 | 定 EULA / 隐私政策；选一份 lock 为准并重生成；把 Electron / electron-builder 锁进去 |
| R10 | **低** | 未发现非遗素材直接使用；但 AI 提示词含佛龛 / 经幡 / 古琴等文化母题，来源未逐项说明 | 全仓库 `非遗` 0 处；`docs/33-plaza-asset-prompts.md:64-69` 等 | 若外宣称「非遗」或与具体传承人作品高度相似，可能被质疑 | 不主动宣称「非遗」；如要使用，补来源 / 授权 / 传承人署名；对 AI 输出做相似性抽查 |
| R11 | **高** | Fab / Megascans 15 包已在用，但无订单 / 许可档位；Fab 限制「不得单独分发 Content」 | `scripts/copy-mega.py:1-10`；`src/secret-realm` 31 处；`scripts/bake-mega-glb.mjs:15-19`；[Fab EULA](https://www.fab.com/eula) | 若档位不符或某包禁止游戏内使用 → 侵权；raw gltf 随包可能违反再分发限制 | 逐包补订单 / 档位；发行包只放烘焙后的 glb（内嵌贴图），移除可提取的 `mega/*.gltf` 与 `.bin`；收录 Fab 声明 |
| R12 | **高** | 剑狱 40 张 Meowa 素材无账号 / 套餐记录；Meowa 免费档仅非商业 | `dungeon.html` 40 个 data URI；`scripts/build-meowa-manifest.py`；[Meowa Asset Terms](https://meowa.ai/terms) | 若为免费档 → 不可商用；Steam 商店页与游戏内都构成商业使用 | 补账号与套餐 / 点数记录；免费档则重生成或替换；5 张 CG 另需确认参考图授权 |
| R13 | **中** | 去水印与中国大陆 AIGC 标识要求可能冲突（若面向大陆传播） | `docs/24-report.md:85`；`docs/12-intro-video.md:18-25`；[《人工智能生成合成内容标识办法》](https://www.gov.cn/zhengce/zhengceku/202503/content_7014286.htm)（2025-09-01 施行）第七条、第九条 | 平台要求说明是否提供生成合成服务；去除显式标识需有用户标识义务与日志依据 | 补平台「无显式标识导出」记录与条款（第九条）；商店页 / 页面加 AI 生成说明；是否适用待法务确认 |

---

## 6. 上线前必须补齐清单（按风险从高到低）

| 顺序 | 优先级 | 要补什么 | 具体动作 | 建议负责人 |
|---:|---|---|---|---|
| 1 | P0 | BGM / 心渊曲授权 | 8 首主曲库 + 2 首心渊曲逐首定来源；`bgm-6` 单独查；补不到就替换；产出 `asset-receipts/audio.md` | lead + 音频 |
| 2 | P0 | AI 图 / 视频合规 | 读豆包 / 即梦条款；确认去水印是否允许；不合规则重生成 / 购买授权；保留原始带水印母版；逐张登记生成记录 | lead + 法务 / 美术 |
| 3 | P0 | 3D GLB 凭证 | 按具体路径逐件登记（`textured (n).glb` 20、心渊 9、Aholo 7、petal3d 5）；补不到就替换；决定 `walk.html` / `viewer.html` 是否进包 | lead + 3D |
| 4 | P0 | 旁白 TTS | 确认 `-full` 是否存在；若存在补服务与音色条款；若不存在，明确「字幕 + 系统语音」口径；保存账号 / 条款快照 | lead + 音频 |
| 5 | P0 | 素材凭证与 manifest | 建 `asset-receipts/`；生成 `ASSET_MANIFEST`（路径 / 大小 / sha256 / 来源 / 许可 / 试听记录）；发行包内附 | lead + 包装 |
| 6 | P0 | 第三方声明 | 生成 `THIRD_PARTY_LICENSES.txt`：three MIT、@manycore MIT（若随包）、Electron MIT / Chromium BSD、Noto OFL、**pixelfx MIT**、构建依赖；桌面版另附 | lead + 工程 |
| 7 | P0 | Steam AI 披露 | 填内容调查「预生成 AI」；商店页加 AI 披露区块；与 P-02 / P-04 对齐；明确无实时 AI、无真人配音 / 无声音克隆 | 包装 + lead |
| 8 | P0 | **Fab 15 包** | 逐包补订单 / 许可档位；发行包只放烘焙 glb，移除可提取 raw gltf；确认无「禁止游戏内使用」的包 | lead + 3D |
| 9 | P0 | **Meowa 40 图** | 补账号与套餐档位；免费档则重生成 / 替换；5 张 CG 确认参考图授权 | lead + 美术 |
| 10 | P1 | 字体 OFL | 字体文件 + OFL 全文进 `dist/` 与安装目录；仓库补许可文本；记录子集化参数 | 工程 |
| 11 | P1 | 项目 LICENSE / EULA | 定授权范围、禁止反编译 / 再分发素材、第三方组件声明、AI 披露、隐私政策 | lead + 法务 |
| 12 | P1 | 全量试听 | 19 个音频文件逐个试听；记录时长、响度、循环接缝、是否与旁白叠音 | 音频 + QA |
| 13 | P2 | 非遗 / 图标 / 双 lockfile | 保留「未使用非遗」的检索记录；图标已确认无第三方库；两份 lock 定一份为准 | 包装 / 工程 |

**附注 · 已确认在用的 15 个 Fab / Megascans 包**（来自 `src/`、`scripts/` 的 `mega/` 引用）：
`Ancient_Temple_Jungle_Roots-b8621abc`、`Ancient_Temple_Stairs-3b79f3b7`、`Cliff_Rock_Boulder_Field-31a6384e`、`Dead_Tree-32d7481a`、`Dead_Tree_Stump-e74682c8`、`Forest_Floor-95f47239`、`Game_ready_grass-ce4a3934`、`Granite_Rock_Face-6896fe23`、`Grass-2f4c8d27`、`Grass_Clumps-e6d0a66a`、`Medieval_Sword-c4ebfb22`、`Old_Gravestone-656f0685`、`Realistic_Beech_Tree_3D_Vegetation-b9989d64`、`Stone_Pillar-15ef9b82`、`Wild_Grass-50d9a417`。
其中 `Realistic_Beech_Tree_3D_Vegetation` / `Cliff_Rock_Boulder_Field` / `Grass_Clumps` 三个经 `scripts/bake-mega-glb.mjs` 烘成 `beech.glb` / `rocks.glb` / `grass.glb`。

---

## 7. 不能对外宣称「已授权」的项

### 7.1 绝对不能说

- 「全部美术 / 音频 / 视频素材已获商用授权」——**不成立**：2D 六组、3D 三组、视频一组、BGM 10 首、旁白 6 句均未确认。
- 「BGM 已清理版权 / 可商用」——**不成立**：主曲库来自剪映导出，`bgm-6` 来源缺失，心渊两首来源未注明。
- 「AI 图片 / 视频版权已清」——**不成立**：无生成记录、无平台商用条款、存在去水印事实。
- 「W7-B1/B2/B3 88 条 AI 图已清权 / 已可商用」——**不成立**：平台 `GenerateImage` 模型/权重/商用条款未归档，去「AI生成」角标待确认，L-02 仍全部 `BLOCKED`；逐条处置见 [AI-ART-LEDGER-v3.md](./AI-ART-LEDGER-v3.md)（可发布 0 / 需标注 76 / 替换 0 / 留待用户提交 12）。
- 「3D 资产均为原创 / 已授权」——**不成立**：Aholo 条款未归档，20 个 `textured (n).glb` 仅记「从 Downloads 下的一批」，心渊 9 个 GLB 无来源；另有 15 个 Fab/Megascans 包在用，其中 3 个已烘成 `beech/rocks/grass.glb`。
- 「3D 资产全部由 AI 生成」——**也不成立**：Fab 扫描件不是 AI，`petal3d` 的 3 个 glb 是 Fab 烘焙件；Steam AI 披露应按「AI 与非 AI 混合」写。
- 「所有 AI 图都是豆包 / 即梦出的」——**不成立**：仓库还有 Aholo `multimodalToImage`（`scripts/gen-image.mjs`、`gen-art.mjs`）与 Meowa（`scripts/build-meowa-manifest.py`）两条管线。
- 「剑狱素材是自绘 / 无版权风险」——**不能宣称**：`dungeon.html` 内 40 张 WebP + 5 张 CG 由 Meowa 生成，账号套餐未知；免费档按 Meowa 条款不可商用。
- 「旁白由真人配音」——**不能宣称**：代码只支持 TTS / 系统语音；`slim-manifest` 显示发布目录里连 `-full` 和 6 个分句都没有，当前只能证明「字幕 + 系统语音回退」。
- 「字体已合规随包」——**不能宣称**：OFL 文本与字体文件都不在仓库快照；发行包是否已附未验证。
- 「@manycore SDK 可自由再分发」——**不成立**：lock 标 MIT，但仓库无条款文本，`aholo-viewer` 还会在技术演示页运行期加载。
- 「pixelfx 已合规」——**不能宣称**：MIT 属实，但 `dungeon.html` 只有一行注释，没有版权行与许可全文。
- 「已通过 Steam AI 审核 / 已完成披露」——**不成立**：目前只有 P-02 草案，无已提交表单。
- 「游戏代码开源 / 可自由使用」——**不成立**：根目录无项目 LICENSE。
- 「已使用非遗素材并获授权」——**不成立**：未发现直接素材，也没有授权记录。

### 7.2 可以说（有代码依据）

- 「游戏运行时不调用任何生成式 AI 模型」——`src/` 无运行期推理请求；`src/api/aholo.js` 未被运行时 import。
- 「当前代码路径无真人配音、无声音克隆」——现有代码只有 TTS / 系统语音，仓库内未发现声音克隆脚本；素材文件不在仓库，最终仍需试听确认。
- 「后山秘境五景为纯代码程序化生成」——`src/shijing.js` 文件头与 `src/shijing/` 代码可查。
- 「音效为 WebAudio 程序合成」——`src/audio.js` 28 + 9 条配方，零素材文件。
- 「截图来自实机画面」——`src/gallery-data.js` 由截图处理脚本生成，非 AI 图。
- 「文本为 AI 辅助起草、人工改写」——P-01 / P-04 口径；但需保留改写记录，避免被质疑「全部 AI 生成」。

---

## 8. 与 P-01 / P-02 / P-04 / P-06 的差异（审计发现）

| # | 旧文档口径 | HEAD 事实 | 处理建议 |
|---|---|---|---|
| 1 | P-04 记 BGM「6 首日常 + battle + ending = 8」 | `scripts/make-bgm-library.py` 的 `JOBS` 只有 7 项：5 首日常 + battle + ending；`src/bgm.js:17` 却引用 `bgm-1..6` | **`bgm-6` 来源缺失**，补映射或删曲；P-04 / P-06 同步 |
| 2 | P-04 记 NPC 立绘 33 张；A-21 v1 记「85 个文件名 / 88 个岗位」 | HEAD `src/npc_pool.js`：**90 个岗位条目 / 85 个唯一文件名**（`file:` 去重） | 区分「岗位条目数」「唯一文件名数」「实际出图数」；发行前以 `ASSET_MANIFEST` 为准 |
| 3 | P-04 记 `intro-amb`「未注明（疑合成或素材库）」 | `scripts/make-ambient.py` 明确为 numpy 合成，64 秒循环 | 改为「自有合成」，风险降为低 |
| 4 | P-04 记 TTS 支持硅基流动 / 火山 / Azure 三选一 | `scripts/make-narration.py:11-22` 实际用 `edge-tts` + `zh-CN-YunjianNeural`；`src/pano.js:1879,1891` 只播 `-full`；6 个分句文件全仓库 0 处引用；`slim-manifest` 无旁白条目 | 口径改为「仓库可证明的路径是字幕 + 系统语音回退」；`-full` 是否存在待完整工作区确认 |
| 5 | P-04 记 `@manycore/aholo-*` 许可「未确认」 | `package-lock.json` 对 5 个包均标 **MIT**（含传递 `aholo-sdk-core`） | 口径改为「lock 标 MIT，但仓库无条款文本；随包需附 MIT 声明」 |
| 6 | P-06 的部分行号（如 `setMode` 359） | HEAD `src/bgm.js:544`；设置文案在 `src/scenes.js:7449-7450` | 文档行号需按 HEAD 更新；本文以 HEAD 为准 |
| 7 | P-04 认为 `walk.html` / `viewer.html` 可能运行期加载 viewer | 确认 `src/walk.js:25`、`src/viewer-test.js:13` import `@manycore/aholo-viewer` | 建议技术演示页不进发行包；若进，必须附 MIT 声明并确认条款 |
| 8 | README 称「仓库不含素材」 | `git ls-files` 证实：无 `public/` / `assets/` / `dist/`，106 个二进制全是 docs | 保持该说明；同时把「素材台账在完整工作区」写进 README 授权段 |
| 9 | A-21 v1 记「45 个 GLB 路径」 | 本轮按具体路径核对：`src/` 与根 HTML 共 **32 个具体路径 + 1 个模板**（`src/petal3d/assets.js:23` 的 `glb/${name}.glb` → 5 个具体名），另有 `abyss/` 前缀别名 3 个 | 台账改用「具体路径」口径；45 含别名 / 旧件 / 未用件，不适合作为披露数量 |
| 10 | A-21 v1 把 Fab / Megascans 记为「只是采购清单」 | `scripts/copy-mega.py` + `src/secret-realm` 31 处 + `bake-mega-glb.mjs` 证明 **15 个包实际在用**，3 个已烘成 petal3d 的 glb | D-20 从「部分确认」升级为「未确认」；新增 R11 |
| 11 | A-21 v1 未覆盖 `dungeon.html` 的 Meowa 素材 | `dungeon.html` 有 40 个 `data:image/webp;base64` + 5 个 CG 键；`build-meowa-manifest.py` / `embed-meowa-art.py` 可证生成链 | 新增 I-13、R12；`dungeon.html` 已上线，不能当「未发布页」忽略 |
| 12 | A-21 v1 未覆盖 `pixelfx` | `scripts/build-pixelfx.mjs` + `dungeon.html:15007-15009`；MIT 有注释无全文；`vendor/pixelfx` 不在快照 | 新增 D-21、R6 扩展 |
| 13 | P-04 / P-06 记「剪映 BGM 8 首」 | `make-bgm-library.py` 只映射 7 首；`slim-manifest` 的 `bgm-6.mp3` 与 `music/tiyuan-01.mp3` 同为 2,620,021 字节 | `bgm-6` 可能不是独立曲目；台账仍记未确认，等文件核对 |

---

## 9. 证据索引

### 9.1 字体

- [src/fonts.js](../../src/fonts.js) — `Lingxu Serif` 注入、`assets/fonts/NotoSerifSC-subset.woff2` 路径、OFL 注释。
- [shijing.html](../../shijing.html#L11-L14) — 页面内 `@font-face`。
- [src/style.css](../../src/style.css#L13-L14) — `--serif` / `--sans` 字体栈。
- [scenes.html](../../scenes.html#L108) / [panorama.html](../../panorama.html#L16-L17) / [src/jindeng/template.html](../../src/jindeng/template.html#L18) — 系统字体栈。

### 9.2 音频

- [src/bgm.js](../../src/bgm.js#L16-L19) — 曲库目录、6 首日常 + battle + ending。
- [scripts/make-bgm-library.py](../../scripts/make-bgm-library.py#L18-L26) — 剪映源文件映射（7 项，无 `bgm-6`）。
- [scripts/make-narration.py](../../scripts/make-narration.py#L11-L22) — edge-tts / `zh-CN-YunjianNeural`。
- [scripts/make-ambient.py](../../scripts/make-ambient.py#L1-L11) — numpy 合成、`DUR=66`、成品 64 秒循环。
- [src/pano.js](../../src/pano.js#L1799) / [src/pano.js](../../src/pano.js#L1879-L1891) — 环境音、只播 `-full` 旁白。
- [src/abyss/audio.js](../../src/abyss/audio.js#L95-L104) — 心渊双层配乐（2 个文件）。
- [src/scenes.js](../../src/scenes.js#L7449-L7450) — 设置文案「斗法换战斗曲」「系统语音」。
- [scripts/clean-video.py](../../scripts/clean-video.py#L1-L8) / `:36` — 默认水印框与 `-an` 去音轨。
- [scripts/slim-manifest.json](../../scripts/slim-manifest.json) — 发布瘦身记录：`bgm-6` / `tiyuan-01` 同 2,620,021 字节；旁白无条目。

### 9.3 AI 图 / 3D / 视频

- [src/scenes.js](../../src/scenes.js#L1322-L1351) — 28 张 CG 清单（`CG_LIST` 84 个字符串 / 3 字段）。
- [src/npc_pool.js](../../src/npc_pool.js) — 90 个岗位条目 / 85 个唯一立绘文件名。
- [src/realm_content.js](../../src/realm_content.js#L18) / [src/realm_content.js](../../src/realm_content.js#L81) — BEASTS 10 张 / ELITES 复用 3 张。
- [src/abyss/assets.js](../../src/abyss/assets.js#L8-L16) — 9 个心渊 GLB。
- [scripts/gen-prop.mjs](../../scripts/gen-prop.mjs#L1-L20) — Aholo 五件小物件节点（gate / alchemy / sword / realm / tribulation）。
- [scripts/gen-character.mjs](../../scripts/gen-character.mjs#L1-L14) — 主角三步（textTo3d → autoRig → retarget）。
- [scripts/gen-tower-low.mjs](../../scripts/gen-tower-low.mjs#L1-L3) — 塔降面重出（imgTo3d G1 15 万面）。
- [scripts/gen-image.mjs](../../scripts/gen-image.mjs#L1-L6) / [scripts/gen-art.mjs](../../scripts/gen-art.mjs#L1-L12) — Aholo `multimodalToImage` 文生图 / 图生图。
- [docs/34-asset-inventory.md](../34-asset-inventory.md#L1-L40) — 20 个 `textured (n).glb` 批次。
- [docs/24-report.md](../24-report.md#L65-L85) — Aholo taskId / worldId、豆包出图、OpenCV 去水印。
- [docs/12-intro-video.md](../12-intro-video.md#L18-L33) — 视频水印裁切 / 逐帧遮水印。
- [dungeon.html](../../dungeon.html#L15007-L15009) — pixelfx MIT 注释 + PFX 特效层。
- [scripts/build-meowa-manifest.py](../../scripts/build-meowa-manifest.py#L1-L10) / [scripts/embed-meowa-art.py](../../scripts/embed-meowa-art.py#L1-L25) — 剑狱 Meowa 素材清单与内嵌。
- [src/gallery-data.js](../../src/gallery-data.js#L1-L3) — 66 项实机截图。

### 9.4 代码 / 许可

- [package.json](../../package.json#L35-L46) — 9 个直接依赖。
- [package-lock.json](../../package-lock.json) — license 元数据；lock 根版本 `0.1.0`、无 electron / electron-builder。
- [pnpm-lock.yaml](../../pnpm-lock.yaml#L1-L20) — 第二份 lock；同样无 electron，aholo 版本与 npm lock 不同。
- [scripts/.vendor/blake3/LICENSE](../../scripts/.vendor/blake3/LICENSE) — MIT（Connor Peet）。
- [scripts/build-pixelfx.mjs](../../scripts/build-pixelfx.mjs#L60-L70) — pixelfx 打包 banner（MIT + 上游 URL）。
- [scripts/copy-mega.py](../../scripts/copy-mega.py#L1-L10) / [scripts/bake-mega-glb.mjs](../../scripts/bake-mega-glb.mjs#L15-L19) — Fab 包复制与烘焙。
- [README.md](../../README.md#L163-L168) — 授权与致谢段；[README.md](../../README.md#L84) — 仓库不含素材。
- [P-04](./P-04-assets-ai-legal.md#L43-L68) — 旧字体 / 音频 / 依赖台账。
- [P-06](./P-06-audio-voice.md#L207-L250) — 音频授权台账与 P0 缺口。
- 外部依据：
  - [Steamworks 内容调查（简体中文）](https://partner.steamgames.com/doc/gettingstarted/contentsurvey?l=schinese) — 生成式 AI 的预生成 / 实时生成披露要求。
  - [Fab End User License Agreement](https://www.fab.com/eula) — Project 内分发、禁止单独分发、许可档位。
  - [Meowa Generated Assets Terms](https://meowa.ai/terms) — 付费档可商用且无需署名，免费档仅非商业（页面标注 2026-09-30 更新）。
  - [edge-tts LICENSE](https://github.com/rany2/edge-tts/blob/master/LICENSE) — 工具为 LGPLv3（`srt.py` MIT），不随包；服务侧条款仍需确认。
  - [《人工智能生成合成内容标识办法》](https://www.gov.cn/zhengce/zhengceku/202503/content_7014286.htm) — 2025-09-01 施行，第七条、第九条与去标识相关。

---

## 10. 待 lead 定

1. **BGM 补授权还是替换**：8 首主曲库 + 2 首心渊曲，预算与时间是否允许换成正版曲库？（直接影响 P-09 上线门槛）
2. **去水印的法律判断**：本文只列风险，不做结论；若 lead / 法务认为可接受，需在台账写明依据并保留原始母版。
3. **3D 资产是否进 Steam 包**：`walk.html` / `viewer.html` / `model.html` 建议不进；后山 hub / 秘境四图 / 心渊是否保留，需与内容体量一起定。
4. **TTS 音色与命名**：继续 edge-tts 云健，还是换 Azure 正式订阅 / 真人？统一 `-full` 还是分句播放？
5. **项目自身 LICENSE / EULA**：闭源专有、源码可见但禁止再分发、还是开源？这决定 README 与商店页的授权表述。
6. **AI 披露尺度**：按 P-04「AI 辅助 + 逐项列明」写，还是按「部分内容由 AI 生成」写；两者都在事实范围内，但审核尺度不同。
7. **客服邮箱 / 生效日期**：P-04 §4 需要真实邮箱，本文不编。
8. **非遗口径**：是否要在外宣中使用「非遗」；若使用，必须先补来源 / 授权 / 传承人署名。
9. **Fab 许可档位**：15 个包当时按 Personal 还是 Professional 领取 / 购买？若个人档，商业发行前是否需补差？（Fab EULA 以近 12 个月数字内容业务收入 10 万美元为界）
10. **Meowa 账号档位**：剑狱 40 图是免费档还是付费档生成？免费档按条款不可商用，需重生成或替换；`dungeon.html` 是否仍要保留在线上入口。
11. **AIGC 标识办法是否适用**：Steam 全球版与国内 Web / 4399 版是否分开处理；若适用，去水印的合规路径（第九条「无显式标识导出」+ 用户标识义务 + 6 个月日志）由谁负责留档。

---

## 11. W8-D1 同步：88 条 BLOCKED 逐条处置索引（2026-12-19）

- **台账**：[AI-ART-LEDGER-v3.md](./AI-ART-LEDGER-v3.md)（88 行逐条：资产路径 / 来源 / 当前状态 / 处置 / 依据 / 剩余风险 + 用途 + 字节/sha256 附录）。
- **范围**：`docs/packaging/L-02-rights-ledger.json` 中 `clearance=BLOCKED` 的 88 条：W7-B1 12 / W7-B2 60 / W7-B3 16，合计 15,408,128 B。
- **处置分布**：**可发布 0 · 需标注 76（B2 60 + B3 16）· 替换 0 · 留待用户提交 12（B1 12）**；88 条 L-02 状态全部保持 `BLOCKED`（不改成 CLEAR）。
- **用户侧剩余**：88 条共用 1 份 Steamworks AI 披露回执（G-04，`docs/packaging/asset-receipts/steamworks-ai-receipt.*`）+ 平台 `GenerateImage` 商用/去标识条款确认（G-08）；配套可粘贴稿见 `docs/packaging/STEAM-AI-DISCLOSURE.md`（W8-D2 分支）。
- **复核命令**：`node scripts/verify-ai-art-ledger.mjs`（核对 v3 逐条表 ↔ L-02 88 条、处置分布、附录与源文件 sha256、A-21 同步标记）。
- **对外表述红线**：制作名单与 README 如实写「AI 辅助美术（人工筛选/修整）+ 程序化音效 + 原创文本」，**不写「全手绘」「零 AI」**。

---

*A-21 v2（F-07 补证）· 2026-12-16 · 只读审计，未改源码；完整台账见 P-24。W8-D1 增量同步见文首与 §3.4/§11（2026-12-19）。*
