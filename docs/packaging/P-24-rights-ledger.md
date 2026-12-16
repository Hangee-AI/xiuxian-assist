# P-24 · 授权台账与版权清单（可裁决版）

> 卡：W4 第四轮 **P-24**（包装 / 资产轨）｜2026-12-16｜基线 `origin/main` = `476da2c1bbc34a0b4b2b910e62c0ed839a564645`
> 上游（不重做）：[A-21-rights-ledger.md](./A-21-rights-ledger.md) v2（F-07 补证版，基线 `e9d7e94`）+ [A-21-user-provided-list.md](./A-21-user-provided-list.md)（26 条提料单）。
> 本文做什么：把 A-21 v2 的 **35 项未确认**逐项收敛成**可裁决项**——每条写清「**要什么材料 / 找谁要（Owner）/ 不提供的后果 / 仓库能否自核 / 拿不到怎么裁**」，并补齐**版权清单**与**裁决落盘规范**。
> 事实源：仓库 `docs/`、`src/`、`scripts/`、根目录 HTML、`package.json` / `package-lock.json` / `pnpm-lock.yaml`、`scripts/slim-manifest.json`。**仓库快照不含 `public/`、`assets/`、`dist/` 与任何 `.mp3` / `.glb` / `.woff2` / 视频实体**；文件层事实仍须完整工作区核验。
> 性质：**只写文档、不做法律结论**。不虚构授权状态；未确认项保持「未确认」，只给裁决路径。AI 披露口径与 [P-02 §4-Q7](./P-02-steam-page.md) / [P-04 §2](./P-04-assets-ai-legal.md) 对齐，本文不改写披露正文。

---

## 0. 一页看懂

### 0.1 与 F-07 / A-21 v2 的分工（不重建）

| 文档 | 职责 | 本文关系 |
|---|---|---|
| [A-21-rights-ledger.md](./A-21-rights-ledger.md) | 只读审计：全量建账、35 项未确认、R1–R13 风险、证据索引 | **父台账**；编号（F / A / I / D）、数量与风险等级全部沿用，不另起编号 |
| [A-21-user-provided-list.md](./A-21-user-provided-list.md) | 26 条提料单：按材料包汇总「要什么 / 影响哪个审核项」 | **材料包视图**；本文按 35 个未确认编号给出 Owner、后果与降级裁决，并与 26 条双向可追 |
| **本文 P-24** | 完整台账 + 版权清单 + **35 项可裁决化** | 只补裁决层：材料、Owner、后果、自核属性、降级规则、落盘与版权归属；**不把任何未确认写成已确认** |

**逐项关系**：A-21 v2 §5.1 的 35 项未确认 = 本文 §2 的 35 行（音频 19 + AI 11 + 代码与素材 5 + 字体 0），编号逐一对应；A-21 的 26 条提料单是「按材料包合并」的视图（如 #26 合并了 LICENSE / EULA / 隐私 / 三方声明 / 试听 / lockfile），不是另一套资产编号。

### 0.2 数量与状态总表（与 A-21 v2 §0.3 / §5.1 一致）

| 类别 | 建账数量（A-21 v2 口径） | 未确认（本文 §2 可裁决行） | 部分确认 | 已确认 / 不适用 |
|---|---|---:|---:|---|
| 字体 | 17 个 family | **0** | 1（F-01 随包子集缺文件与 OFL 文本） | 16（系统 / 本机回退 / CSS 通用族，不随包） |
| 音频 | 19 个文件 + 4 项非独立文件发声 | **19**（A-01～A-10、A-12～A-20） | 1（A-11 程序合成 `intro-amb`） | 3（A-21 合成音效、A-22 合成古琴 已确认；A-23 系统语音 不适用） |
| AI 生成图 / 资产 | 151 张 2D + 40 张剑狱内嵌图 + 32 个 GLB 具体路径（+ 5 个 petal3d 名 + 3 个 `abyss/` 别名）+ 2 段视频 | **11 组**（I-01～I-10、I-13） | 1（I-14 petal3d 5 件，含 3 个 Fab 烘焙） | 2（I-11 图鉴 66 项实机截图、I-12 docs 二进制品 非发行素材） |
| 代码与素材 | 9 个直接依赖 + 92 个 lock 条目（含根）+ 1 个 vendored 包 + pixelfx + 15 个 Fab 包 + Python 工具链 + 图标 / 非遗 / 截图 | **5 组**（D-13、D-14、D-18、D-19、D-20） | D-01、D-04～D-10、D-15、D-21（见 §3.4） | D-02、D-03、D-11、D-12、D-16、D-17（已确认）；其余见表 |
| **合计** | — | **35** | — | — |

> 口径提示：A-21 v2 §4.2b 的 **D-22（双 lockfile）** 行内标了「未确认」，但未计入 §5.1 的 35 项（D-22 与 S-5 相关）。本文**保持 35 行与 A-21 v2 §5.1 逐号一致**，把 D-22 放进 §3.5「口径漂移」单列并交 lead 定口径，不擅自改总数。

### 0.3 35 项裁决看板（计数与验收口径）

| 维度 | 分布 | 合计 |
|---|---|---:|
| 主 Owner（找谁要） | **用户** 33（音频 19 + AI 11 + D-13、D-14、D-20）／**lead** 1（D-18）／**工程** 1（D-19） | **35** |
| 核实属性 | **自核** 2（D-18 现状与草案、D-19 可自产）／**部分自核** 32（仓库可核清单/引用/缺口，授权结论须用户）／**须用户** 1（D-14 平台条款与账号） | **35** |
| 风险等级 | **高** 26（音频 13 + AI 11 + D-14、D-20）／**中** 9（音频 6 + D-13、D-18、D-19） | **35** |
| 其中「必须用户提供」 | 33 项（Owner = 用户的全部）；D-18 只需 lead 拍板 + 起草，D-19 工程可独立收口 | **33 / 35** |

**结论**：
1. **35/35 均可裁决**：每项都有明确 Owner、最低验收集、不提供后果与降级裁决；**没有任何一项仅靠仓库就能判为「已确认可商用」**。
2. **能自行核实的部分已在 P-24 收口**：仓库侧引用、数量、脚本链、字节旁证、缺口清单全部复核并链到证据（§8）；其中 **D-19 第三方声明可由工程直接产出**，**D-18 的现状确认与 EULA 草案可先起草**。
3. **必须用户提供的核心是三张底牌**：①平台账号 / 套餐 / 订单（D-14、D-20、I-13、A-01～A-10）；②原始母版与完整工作区文件（I-02、I-10、I-08、I-09、A-06、A-12/A-13、A-20）；③去标识 / 商用条款快照（D-14 汇总，R2 / R13）。
4. **拿不到就按 §2 的「降级裁决」处理**：替换、删除、下线或降范围，不把「平台能下载」写成「可商用」。

### 0.4 不能对外说的话（与 A-21 v2 §7 同口径）

- 不能说「全部美术 / 音频 / 视频 / 3D 素材已获商用授权」。
- 不能说「BGM 已清版权 / AI 图视频版权已清 / 3D 均为原创或均为 AI / 旁白由真人配音 / 字体已合规随包 / 已通过 Steam AI 审核 / 游戏代码开源」。
- 不能在未结清 **R1–R4、R11–R13** 前把对应素材用于商店页、预告片、press kit 或对外宣称已授权。

---

## 1. 裁决规则与 Owner 字典

### 1.1 四问与三档裁决

每项只用四问判定：**① 哪来的 ② 能不能商用 ③ 要不要署名 ④ 有没有证据**。

| 裁决结果 | 条件 | 后续动作 |
|---|---|---|
| **A. 可商用（已确认）** | 四问都能从凭证回答，且证据落盘 `asset-receipts/` | 写入 `ASSET_MANIFEST`；按需在 `THIRD_PARTY_LICENSES.txt` 署名；可用于商店页 / 预告片 |
| **B. 可商用但须署名 / 声明** | 许可允许商用，但要求版权行、许可全文或平台声明（MIT / OFL / Fab EULA / CC-BY 等） | 署名与许可文本随包；商店页按许可标注；可用于发行物 |
| **C. 不可商用 / 无凭证** | 免费档、条款不清、来源不明、拒绝提供或补不到 | **替换 / 删除 / 下线 / 降范围**；保留替换记录；不得进入商店素材与对外宣称 |

> 「部分确认」不是终态：只表示「类型有线索、缺凭证」，最终仍须落到 A / B / C 之一。**没有任何一项可以用「平台能下载」「AI 生成所以没事」直接落 A。**

### 1.2 Owner 字典（找谁要）

| Owner | 是谁 | 持有 / 负责 | 本文负责项 |
|---|---|---|---:|
| **用户** | 项目所有人（素材与账号持有人；完整工作区与各平台账号在本机） | 剪映 / 豆包 / 即梦 / Aholo / Meowa / Fab 账号与订单、Steamworks 账号、`C:\Users\18007\...` 原机文件、原始带水印母版、`Music/` 源曲 | 33 |
| **lead** | 项目负责人 | 拍板（补授权 / 替换 / 下架 / 授权模式 / 法务委任）、合并验收、对外口径 | 1（D-18） |
| **工程** | 工程助手 / 仓库维护 | 仓库内可自产：第三方声明、lockfile、许可文本归档、ffprobe / sha256、替换代码 | 1（D-19） |
| **协办：法务** | 外部法务 / 合规（**未委任前由 lead 代管**） | 去水印合规、AIGC 标识适用范围、EULA 定稿、侵权判断 | 协办 D-18 / I-02 / I-10 / I-13 |
| **协办：包装 / 美术 / 音频 / 3D** | 内容产出助手 | 重生成、替换、试听、生成记录汇总、EULA 草案 | 按 lead 派工 |

> 「找谁要」以**主 Owner** 为准；协办只负责复核 / 起草 / 替换执行，不改变主 Owner 的举证责任。

### 1.3 核实属性图例

| 标签 | 含义 | 本类项 |
|---|---|---|
| **自核** | 仓库内可确认现状，或工程 / 包装可直接产出（不需用户交素材） | D-18、D-19（2） |
| **部分自核** | 仓库可核实**清单 / 引用 / 数量 / 脚本链 / 缺口**；但**授权结论**必须用户提供凭证 | 音频 19、AI 11、D-13、D-20（32） |
| **须用户** | 仓库不能证明（连清单都只有引用），必须用户提供账号 / 条款 / 文件 | D-14（1） |

**仓库可自核的边界**（别再让用户重复提供）：
- 仓库能给的：代码引用、文件名清单、数量口径、生成脚本 / 参数、`slim-manifest.json` 字节旁证、缺失的许可文件清单、可从 `package-lock.json` 读出的 license 元数据、可从官方仓库取得的 MIT / OFL 文本。
- 仓库**不能**给的：账号与套餐档位、订单 / 发票、导出当日条款快照、原始带水印母版、实际文件 sha256 / 时长 / 音轨、实际试听结果、法务结论。

### 1.4 裁决顺序（与 A-21 v2 §6 对齐）

1. **先 P0 阻断项**：D-14（平台条款底牌）→ A-01～A-10（BGM / 心渊曲）→ I-02 / I-10 / I-13（去水印 + Meowa 档位）→ I-07 / I-08 / I-09（GLB 来源）→ A-12/A-13（TTS）→ D-20（Fab 档位）。
2. **再 P0 声明与素材凭证**：`asset-receipts/` + `ASSET_MANIFEST`、D-19 第三方声明、Steam AI 披露同步（P-02 / P-04）。
3. **再 P1 声明类**：D-18 LICENSE / EULA / 隐私、F-01 字体 OFL、19 个音频全量试听（见 §3）。
4. **每项结案必须落三件**：裁决结果（A / B / C）+ 凭证文件路径 + `ASSET_MANIFEST` 行；缺一不算结案。

---

## 2. 35 项未确认 → 可裁决（逐项）

> 编号、数量、风险等级与 A-21 v2 保持一致；每行即一条可裁决项。表内「仓库现状」只写可核事实；所有未确认结论在材料到手前不升级。

### 2.1 音频（19 项）

| ID | 资产 / 范围 | 未确认点（仓库现状） | 要什么材料（最低验收集） | 找谁要（Owner） | 核实属性 | 风险 | 不提供的后果（审核项 + 实质） | 拿不到时裁决（降级） |
|---|---|---|---|---|---|---|---|---|
| **A-01** | `assets/voice/bgm/bgm-1.mp3` ← `11月9日(1).mp3`（剪映导出；`slim-manifest` 1,453,004 B） | 无原曲名 / 购买凭证 / 商用条款 / 导出日期；未试听 | ①原曲名 + 曲库页链接 ②剪映会员或单曲购买凭证（订单号 / 截图）③导出当日商用条款快照（是否允许游戏内商用、是否需署名）④导出日期 ⑤文件时长 + sha256（与 1,453,004 B 核对） | 用户（原机 `Music/` + 剪映账号） | 部分自核（[src/bgm.js](../../src/bgm.js#L16-L17)、[make-bgm-library.py](../../scripts/make-bgm-library.py#L18-L26)、[slim-manifest.json](../../scripts/slim-manifest.json) 可核；授权须用户） | 高 | **DMCA / 索赔 / 下架**；Steam 内容调查素材来源、商店页素材审核答不出；阻断 P-24 100% Gate | 判 **C**：lead 拍板换 CC0 / 已购免版税曲库或删曲；保留替换记录与凭证 |
| **A-02** | `bgm-2.mp3` ← `11月9日(2).mp3`（2,212,172 B） | 同 A-01 | 同 A-01（本曲对应 `11月9日(2).mp3`） | 用户 | 部分自核 | 高 | 同 A-01 | 同 A-01 |
| **A-03** | `bgm-3.mp3` ← `11月9日(3).mp3`（1,738,988 B） | 同 A-01 | 同 A-01（本曲对应 `11月9日(3).mp3`） | 用户 | 部分自核 | 高 | 同 A-01 | 同 A-01 |
| **A-04** | `bgm-4.mp3` ← `11月9日(5).mp3`（1,474,604 B） | 同 A-01 | 同 A-01（本曲对应 `11月9日(5).mp3`） | 用户 | 部分自核 | 高 | 同 A-01 | 同 A-01 |
| **A-05** | `bgm-5.mp3` ← `11月9日(6).mp3`（743,948 B） | 同 A-01 | 同 A-01（本曲对应 `11月9日(6).mp3`） | 用户 | 部分自核 | 高 | 同 A-01 | 同 A-01 |
| **A-06** | `bgm-6.mp3`（2,620,021 B，与 `music/tiyuan-01.mp3` 同值） | `JOBS` 无第 6 首映射、来源完全未知；疑为 `tiyuan-01` 副本 | ①该文件来源说明 ②完整工作区 `bgm-6.mp3` 与 `tiyuan-01.mp3` 的 sha256 / 时长比对 ③是否同一文件 ④若为独立曲目，按 A-01 补四项 | 用户（完整工作区） | 部分自核（[make-bgm-library.py](../../scripts/make-bgm-library.py#L18-L26) 只有 7 项、[slim-manifest.json](../../scripts/slim-manifest.json) 同值、[src/bgm.js](../../src/bgm.js#L17) 引用可核） | 高 | 同 A-01；且 Steam 内容调查「来源」直接答不出 | 判 **C**：若为副本则去重（改引用 / 删曲）；若独立且无凭证则替换为可商用曲 |
| **A-07** | `assets/voice/bgm/battle.mp3` ← `战斗.mp3`（985,292 B） | 剪映导出凭证缺失；`setMode` 在 [src/bgm.js](../../src/bgm.js#L544)，当前 `src/` 无调用（仓库可核） | 同 A-01；另确认该曲是否实播 / 是否保留 | 用户 | 部分自核 | 高 | 同 A-01；若实播无授权曲风险仍在 | 判 **C**：确认不实播可从首版移除；要保留则替换为可商用曲 |
| **A-08** | `assets/voice/bgm/ending.mp3` ← `结束语.mp3`（435,788 B） | 剪映导出凭证缺失；`playEnding` 在 [src/bgm.js](../../src/bgm.js#L573) | 同 A-01（本曲对应 `结束语.mp3`） | 用户 | 部分自核 | 高 | 同 A-01（结局曲必播，风险直接） | 同 A-01 |
| **A-09** | `assets/music/tiyuan-01.mp3`（心渊探索层，2,620,021 B） | 仓库无生成脚本 / 来源文档 | ①曲名 / 来源（自制 / AI / 曲库）②若 AI：平台、账号、生成日期、条款 ③若曲库：订单 + 商用条款 ④与 `bgm-6` 是否同一文件（sha256） | 用户 | 部分自核（[src/abyss/audio.js](../../src/abyss/audio.js#L103)、[slim-manifest.json](../../scripts/slim-manifest.json) 可核） | 高 | 同 A-01（心渊专属曲同样商用不明） | 判 **C**：换可商用曲库，或改用 [src/bgm.js](../../src/bgm.js#L54) 的合成古琴方案 |
| **A-10** | `assets/music/battle.mp3`（心渊战斗层） | 来源未注明；`slim-manifest` 无 `dist-share/assets/music/battle.mp3` 条目（可能未随包，仓库可核） | 同 A-09；另确认是否随包（发行清单核对） | 用户 | 部分自核（[src/abyss/audio.js](../../src/abyss/audio.js#L104)、[slim-manifest.json](../../scripts/slim-manifest.json) 可核） | 高 | 同 A-01；若未随包也需确认是否该保留引用 | 判 **C**：不随包则删引用；随包则替换或删层 |
| **A-12** | `assets/voice/intro-a-full.mp3`（代码期望；`slim-manifest` 无条目） | 代码只播 `-full`（[src/pano.js](../../src/pano.js#L1879)）；`make-narration.py` 只产分句；发布清单里无此文件 | ①完整工作区是否存在（路径 / 大小 / sha256）②由哪家 TTS / 哪个音色生成 ③服务账号 + **商用条款快照**（合成语音用于商业游戏是否允许）④是否付费订阅（免费接口通常不含商用）⑤6 个分句是否随包 | 用户（完整工作区 + TTS 账号） | 部分自核（[src/pano.js](../../src/pano.js#L1879)、[make-narration.py](../../scripts/make-narration.py#L11-L22)、[slim-manifest.json](../../scripts/slim-manifest.json) 可核；文件与条款须用户） | 高 | **不能对外称「有配音」**；若文件存在且无条款 → 声音权 / 平台条款投诉；Steam AI 披露（TTS）与内容调查 | 判 **C**：关掉 `-full` 播放，保留字幕 + 系统语音回退；删掉分句脚本的歧义说明 |
| **A-13** | `assets/voice/intro-b-full.mp3` | 同 A-12（[src/pano.js](../../src/pano.js#L1891)） | 同 A-12（本文件为 `intro-b-full`） | 用户 | 部分自核 | 高 | 同 A-12 | 同 A-12 |
| **A-14** | `assets/voice/intro-a-1.mp3`（edge-tts `zh-CN-YunjianNeural`，`rate -18%`、`pitch -22Hz`） | 是否已生成 / 是否随包未知；全仓库 0 处代码引用；`slim-manifest` 无条目 | ①是否生成、是否随包 ②若随包，按 A-12 补服务 / 音色 / 账号 / 商用条款 ③实际生成参数与日期 ④是否与 `-full` 叠音 | 用户 | 部分自核（[make-narration.py](../../scripts/make-narration.py#L11-L22)、全仓库 0 引用、[slim-manifest.json](../../scripts/slim-manifest.json) 可核） | 中 | 若随包且无条款同 A-12；若不存在，对外口径仍可能被脚本误导 | 判 **C / 不随包**：明确「不随包」并从发布清单与说明中移除歧义 |
| **A-15** | `intro-a-2.mp3` | 同 A-14 | 同 A-14 | 用户 | 部分自核 | 中 | 同 A-14 | 同 A-14 |
| **A-16** | `intro-a-3.mp3` | 同 A-14 | 同 A-14 | 用户 | 部分自核 | 中 | 同 A-14 | 同 A-14 |
| **A-17** | `intro-b-1.mp3` | 同 A-14 | 同 A-14 | 用户 | 部分自核 | 中 | 同 A-14 | 同 A-14 |
| **A-18** | `intro-b-2.mp3` | 同 A-14 | 同 A-14 | 用户 | 部分自核 | 中 | 同 A-14 | 同 A-14 |
| **A-19** | `intro-b-3.mp3` | 同 A-14 | 同 A-14 | 用户 | 部分自核 | 中 | 同 A-14 | 同 A-14 |
| **A-20** | `intro-a.mp4` / `intro-b.mp4` 内嵌音轨（若有） | 实际文件是否有音轨未确认；[clean-video.py](../../scripts/clean-video.py#L36) 用 `-an`，若经该脚本产出则无音轨 | ①ffprobe 确认两视频有无音轨（路径 / 流信息 / sha256）②若带音轨：来源、试听、账号与条款 ③是否与旁白叠音 | 用户（完整工作区文件） | 部分自核（[clean-video.py](../../scripts/clean-video.py#L36) 与 [docs/12-intro-video.md](../12-intro-video.md#L18-L33) 可核；文件音轨须用户） | 高 | 若带来源不明音轨 → 版权风险 + 与旁白叠音；Steam 内容调查 / 商店视频审核 | 判 **C**：重新用 `-an` 导出或静音；保留无音轨版本 |

### 2.2 AI 生成图 / 3D / 视频（11 项）

| ID | 资产 / 范围 | 未确认点（仓库现状） | 要什么材料（最低验收集） | 找谁要（Owner） | 核实属性 | 风险 | 不提供的后果（审核项 + 实质） | 拿不到时裁决（降级） |
|---|---|---|---|---|---|---|---|---|
| **I-01** | 事件 CG 28 张（`assets/cg/`，`CG_LIST`） | 豆包 / 即梦文生图；无账号、日期、原图、批次、条款；无生成记录归档 | ①逐张（或同批次）清单（文件名 / 提示词版本 / 生成日期）②账号 + 批次 ③原图 / 母版 ④平台商用 / 署名 / 去标识条款快照 ⑤撞 IP / 真人风险抽查记录 | 用户（豆包 / 即梦账号 + 原图） | 部分自核（[src/scenes.js](../../src/scenes.js#L1322-L1351)、[docs/07-scene-images.md](../07-scene-images.md) 提示词可核；账号 / 原图 / 条款须用户） | 高 | Steam 内容调查（预生成 AI）、商店页截图权属问答不出；撞 IP 可能下架 | 判 **C**：逐张替换为可举证图 / 程序化 / 自产；结清前不得声称已授权 |
| **I-02** | 全景 pano 22 张（`assets/pano/`；OpenCV inpaint 去「豆包AI生成」） | 豆包 / 即梦 2:1；[docs/24-report.md](../24-report.md#L84-L85) 记去水印；无账号 / 条款 / 原图 / 去标识依据 | ①逐张清单（文件名 / 地点 / 生成日期）②**原始带水印图** ③平台账号 + 条款快照（是否允许商用、是否允许去标识）④若平台提供「无显式标识导出」，给导出记录与用户标识义务说明（《标识办法》第九条）⑤法务复核记录 | 用户（账号 + 原图；法务复核由 lead 组织） | 部分自核（[src/pano.js](../../src/pano.js) 引用、[docs/15-location-panorama-prompts.md](../15-location-panorama-prompts.md) 提示词、[docs/24-report.md](../24-report.md#L84-L85) 去水印记录可核） | 高 | **违反平台条款**；被举报后商店下架；AIGC 标识（R13）；Steam 内容调查 + 商店截图审核无法举证 | 判 **C**：重生成无水印 / 购买商用授权；或先用 2.5D 程序化场景替代部分地点；**保留原始带水印母版** |
| **I-03** | 地点 / 舆图静态图 4 张（`gate.jpg`、`plaza.jpg`、`sect-map-hi.jpg`、`tribulation.jpg`） | 豆包 / 即梦；无生成记录；舆图可能含真实地名 / 文物元素 | 同 I-01；另逐项核对舆图 / 场景中的真实地名、文物元素是否需要授权或修改 | 用户 | 部分自核（[src/scenes.js](../../src/scenes.js) 引用可核） | 高 | 同 I-01；舆图若含真实元素另增加被投诉风险 | 同 I-01 |
| **I-04** | 人物立绘 85 个唯一文件名 / 90 个岗位条目（`NPC_POOL`、`assets/npc/`） | 豆包 3:4 白底 → `tools/cutout.py` 去背；无生成记录；是否含可识别真人未逐人确认 | ①逐人 / 批次清单（文件名 / 岗位 / 提示词 / 生成日期）②账号 + 批次 ③原图 ④平台条款快照 ⑤**无真人肖像 / 可识别真人特征**确认记录 | 用户 | 部分自核（[src/npc_pool.js](../../src/npc_pool.js)、[docs/20-npc-prompts.md](../20-npc-prompts.md)、[docs/22-npc-prompts-60.md](../22-npc-prompts-60.md) 可核；账号 / 原图 / 肖像确认须用户） | 高 | 肖像权 / 版权投诉；Steam 内容调查（AI 图）+ 商店页素材审核 | 判 **C**：疑似真人 / 撞 IP 的单张替换或重生成；保留原图与修改记录 |
| **I-05** | 妖兽 / 画谱卡 10 个唯一文件名（13 个战斗条目，`BEASTS` / `ELITES`） | 豆包 + 去背；无生成记录；画谱卡风格未与立绘分开登记 | 同 I-04；画谱卡单独批次登记（文件名 / 提示词 / 日期 / 账号 / 条款） | 用户 | 部分自核（[src/realm_content.js](../../src/realm_content.js#L18)、[src/realm_content.js](../../src/realm_content.js#L81) 可核） | 高 | 同 I-04 | 同 I-04 |
| **I-06** | 标题背景 2 张（`assets/scenes/gate-v2.jpg`、`gate-lite.webp`） | AI 生成 + 后处理；无生成记录；`gate-lite` 是否由 `gate-v2` 压制未确认 | 同 I-01；另确认 `gate-lite.webp` 与 `gate-v2.jpg` 的派生关系并保留母版 | 用户 | 部分自核（[index.html](../../index.html) 引用、[GAME_RELEASE_OPTIMIZATION.md](../../GAME_RELEASE_OPTIMIZATION.md) §3.2 记录可核） | 高 | 同 I-01（标题图直接用于商店页 / 主视觉风险最高） | 同 I-01 |
| **I-13** | 剑狱 `dungeon.html` 内嵌 40 张 WebP（data URI）+ 5 张章节 CG（Meowa 生成） | 生成工具链可确认；**账号 / 套餐档位 / 日期全无**；Meowa 免费档仅非商业 | ①Meowa 账号 ②生成时套餐档位（免费 / 付费 / 点数购买）③发票或订阅记录（决定能否商用）④生成日期与批次 ⑤是否使用参考图（若第三方图须其授权）⑥40 张原图清单 + 5 张 CG 来源 | 用户（Meowa 账号） | 部分自核（[dungeon.html](../../dungeon.html)、[build-meowa-manifest.py](../../scripts/build-meowa-manifest.py)、[embed-meowa-art.py](../../scripts/embed-meowa-art.py) 可核；账号 / 套餐须用户） | 高 | **若为免费档 → 按条款不可商用**；`dungeon.html` 已上线 → 投诉 / 下架；Steam AI 披露 + 商店页截图审核 | 判 **C**：补不到付费档证明 → 重生成 / 替换为可商用像素素材，或把剑狱降为附录 / 下线；未证明前不作商店素材 |
| **I-07** | 后山 hub / 秘境四图 / 塔 / 角色 / 道具 GLB：32 个具体路径（含与心渊共用名；`abyss/` 前缀别名 3 个另计） | Aholo Lux3D / 程序化 / 后处理；仅部分有 taskId / worldId，无账号条款快照；部分路径来源未逐件登记 | ①逐件清单（路径 / 工具 / 账号 / 批次 / taskId / 日期）②Aholo 平台条款快照（商用 / 再分发 / 是否需署名）③概念图来源（豆包 / 即梦）与生成记录 ④程序化 / 后处理说明 | 用户（Aholo 账号 + 生成记录） | 部分自核（[scripts/gen-prop.mjs](../../scripts/gen-prop.mjs#L1-L20)、[gen-character.mjs](../../scripts/gen-character.mjs#L1-L14)、[gen-tower-low.mjs](../../scripts/gen-tower-low.mjs#L1-L3)、[docs/24-report.md](../24-report.md#L65-L85) 的 taskId 可核） | 高 | 权属 / 再分发被问询；Steam 内容调查（AI 3D）答不出；DMCA | 判 **C**：补不到替换 / 程序化；`walk.html` / `viewer.html` / `model.html` 技术演示页不进发行包 |
| **I-08** | `textured (n).glb` 原始批次 20 件（8 个改名件在 HEAD 有引用；`lantern-stone` / `bones-armor` / `sword-giant` 无引用） | [docs/34-asset-inventory.md](../34-asset-inventory.md#L1-L40) 只记「从 Downloads 下的一批」；工具 / 来源 / 是否 AI 均未确认 | ①下载页 URL / 平台 / 作者 ②授权类型（免费 / 购买 / CC）③**是否 AI 生成**（决定 Steam 披露）④20 件完整清单与当前用途 ⑤第三方 EULA 是否允许游戏内再分发 | 用户（原机 Downloads 记录 / 购买记录） | 部分自核（[docs/34-asset-inventory.md](../34-asset-inventory.md#L1-L40) 清单与 8 个引用可核；来源 / 授权须用户） | 高 | 权属不清；无法回答 Steam 的 AI 3D 披露；DMCA；第三方许可声明缺项 | 判 **C**：补不到逐件替换（后山五景纯代码可作替代）；删除 3 个无引用改名件 |
| **I-09** | 心渊 GLB 9 件（`shade` / `sword` / `spider` / `boss` / `gate` / `pillar-a` / `banner` / `stele` / `lantern`） | 仓库无生成脚本 / 文档；与 I-08 的对应关系无映射 | ①逐件来源（Aholo / textured 批次 / 其他）②与 I-08 的映射表 ③若 AI：taskId + 条款 ④若第三方：授权凭证 | 用户 | 部分自核（[src/abyss/assets.js](../../src/abyss/assets.js#L8-L16) 9 件路径可核；来源须用户） | 高 | 同 I-08 | 判 **C**：用已清权的 I-08 改名件替代（前提是 I-08 已结案）或改程序化几何；删无法举证件 |
| **I-10** | 开场视频 2 段（`assets/video/intro-a.mp4`、`intro-b.mp4`；8s + 12s） | 豆包视频生成；有裁切 / 逐帧遮水印记录（[docs/12-intro-video.md](../12-intro-video.md#L18-L33)）；无账号 / 日期 / 原始母版 / 条款 | ①**原始带水印母版** ②生成平台 / 账号 / 日期 / 任务 id ③条款快照（商用 / 是否允许去除生成标识）④若按《标识办法》第九条走「无显式标识导出」，需用户协议 + 平台留日志说明 ⑤是否有音轨（联动 A-20） | 用户 | 部分自核（[src/main.js](../../src/main.js#L626)、[src/pano.js](../../src/pano.js#L1872-L1884)、[clean-video.py](../../scripts/clean-video.py)、[docs/12-intro-video.md](../12-intro-video.md#L18-L33) 可核） | 高 | 违反平台条款；商店页视频审核；AIGC 标识（R13）；DMCA；无法举证 | 判 **C**：重生成并走平台「无标识导出」；或删开场视频，只留字幕 + 静态图；**保留原始母版** |

### 2.3 代码与素材（5 项）

| ID | 资产 / 范围 | 未确认点（仓库现状） | 要什么材料（最低验收集） | 找谁要（Owner） | 核实属性 | 风险 | 不提供的后果（审核项 + 实质） | 拿不到时裁决（降级） |
|---|---|---|---|---|---|---|---|---|
| **D-13** | Python 资产工具链：Pillow / OpenCV / numpy / imageio-ffmpeg / edge-tts（`scripts/*.py`） | 仓库无 Python 依赖清单 / license 文件；工具本身不随包，但输出物授权取决于工具 / 服务条款；重点 edge-tts | ①实际 Python 环境与 `pip freeze`（版本）②各库版本 + license 文本归档 ③在线服务账号 / 订阅与条款快照（`edge-tts` 免费接口还是 Azure 正式订阅；能否商用）④生成脚本参数 / 日志归档（去背、inpaint、合成、TTS） | 用户（主，服务账号 / 条款）· 工程（协，环境与许可文本归档） | 部分自核（[scripts/*.py](../../scripts/make-narration.py) 依赖与输出链可核；实际版本 / 账号 / 条款须用户） | 中 | 输出物权利链无法举证；edge-tts 免费接口若不含商用 → 旁白 / 音频风险；第三方声明 / 审计问询 | 判 **C**：改用明确可商用 TTS 或真人录制并签授权；库许可文本由工程归档；工具不进发行包 |
| **D-14** | 生成平台服务条款：豆包 / 即梦 / 剪映 / Aholo / Meowa / Azure（edge-tts） | 无条款快照、无账号记录；这是 AI 图 / 视频 / BGM / 3D / TTS 风险的根凭证 | ①各平台账号 + 套餐档位（含 Meowa 免费 / 付费、剪映会员）②订单 / 发票 / 订阅记录 ③条款快照（URL + 抓取日期 + 全文 / PDF）④各平台对商用 / 去标识 / 署名 / 再分发的条款页 | 用户（各平台账号持有人） | **须用户**（仓库仅可核被引用的平台清单，无任何条款快照） | 高 | 35 项中绝大多数无法升为「已确认」；R1 / R2 / R3 / R4 / R11 / R12 全悬空；Steam / DMCA 无法举证 | 判 **C**：无条款 → 对应资产按不可商用处理并替换 / 下架；不得写「平台可下载即商用」 |
| **D-18** | 项目自身 LICENSE / EULA / 隐私政策 | 根目录无 `LICENSE` / `COPYING` / `NOTICE`；无 EULA、隐私政策、客服邮箱、生效日期 | ①授权模式拍板（闭源专有 / 源码可见禁再分发 / 开源）②EULA 文本定稿 ③隐私政策（本地存档、无遥测、无账号）④客服邮箱 + 生效日期 | **lead**（拍板）· 法务（定稿，未委任前 lead 代管）· 包装（起草） | 自核（仓库可确认无 LICENSE；草案可自产，仅模式 / 邮箱 / 生效日需 lead 拍板） | 中 | 发行授权范围不清；Steam 商店法律信息 / 退款消费者保护缺项；可能被误当开源 | 判 **B / C**：包装先出闭源专有 EULA 草案交 lead；拍板前不得宣称开源 / 可自由再分发 |
| **D-19** | `THIRD_PARTY_LICENSES.txt` / NOTICE | 仓库不存在；three MIT、@manycore MIT（lock 元数据）、Electron MIT + Chromium BSD、Noto OFL、pixelfx MIT 均未完整随包 | ①汇总文件：three MIT、@manycore 5 包 MIT（以 lock 元数据为准并附条款文本）、Electron MIT + Chromium BSD（桌面版）、Noto OFL、pixelfx MIT、其余构建依赖 ②各项目 LICENSE 全文 + 版权行 ③随包清单（`dist/` + 安装目录） | **工程**（主，自产）· lead（验收） | 自核（[package.json](../../package.json#L35-L46)、[package-lock.json](../../package-lock.json)、[scripts/build-pixelfx.mjs](../../scripts/build-pixelfx.mjs#L60-L70)、[src/fonts.js](../../src/fonts.js#L1-L12) 可核；许可全文可从官方仓库 / npm 包取得） | 中 | MIT / OFL / BSD 声明义务未履行；桌面版审核 / 举证风险；pixelfx 仅有 [dungeon.html](../../dungeon.html#L15007-L15009) 一行中文注释 | 判 **B**：上架前必须产出；@manycore 若不进包则不列，进入技术演示页则须附 MIT；pixelfx 补全文或移除 PFX 层（需代码卡） |
| **D-20** | Fab / Megascans 15 个包（`copy-mega.py` 复制；`src/secret-realm` 31 处、`src/backhill/main.js:2212`；3 个烘成 `beech` / `rocks` / `grass.glb`） | **已确认在用**，但无订单 / 许可档位；Fab EULA 分 Personal / Professional，禁单独分发 Content | ①Fab 账号 + 逐包订单 / 领取记录 ②每包许可档位（Personal 还是 Professional；Fab EULA 以近 12 个月数字内容业务收入 10 万美元为界）③购买 / 领取日期 ④各包额外限制（是否禁止游戏内使用 / 是否需署名）⑤发行包是否残留可提取的 raw `mega/*.gltf` / `.bin` | 用户（主，Fab 账号 / 订单）· lead（协，补差 / 替换决策） | 部分自核（[scripts/copy-mega.py](../../scripts/copy-mega.py#L1-L10)、[scripts/bake-mega-glb.mjs](../../scripts/bake-mega-glb.mjs#L15-L19)、[src/secret-realm/core.js](../../src/secret-realm/core.js#L424-L428)、[src/backhill/main.js](../../src/backhill/main.js#L2212) 等可核；订单 / 档位须用户） | 高 | 档位不符或某包禁止游戏内使用 → 侵权；raw gltf 随包违反再分发限制；第三方声明 / DMCA / 商店素材审核 | 判 **C**：补不到 → 移除 `mega/` 依赖改程序化材质与几何（`src/secret-realm` 已有回退路径）；发行包只放烘焙 glb，移除可提取 raw gltf / bin |

---

## 3. 已确认 / 部分确认 / 不适用（非 35 项，但不漏账）

> 按卡面「100% 来源与许可」口径补齐其余资产：下面这些**不计入 35 项未确认**，但给出的动作同样进 `asset-receipts/` 与上线前清单。

### 3.1 字体（17 个 family）

| 编号 | 项 | 哪来的 | 能否商用 | 要不要署名 | 状态 / 动作 |
|---|---|---|---|---|---|
| F-01 | `Lingxu Serif` = Noto Serif SC 子集（`assets/fonts/NotoSerifSC-subset.woff2`，1.1MB） | [src/fonts.js](../../src/fonts.js#L1-L12) 注入；`GAME_RELEASE_OPTIMIZATION.md:293` 记本机子集化 | 是（SIL OFL 1.1） | 保留版权行 + OFL 全文；UI 不必署名 | **部分确认**：仓库无字体文件、无 OFL 文本；打包时把字体 + `LICENSE-NotoSerifSC.txt` 放进 `dist/` 与安装目录；仓库补一份许可文本；记录子集化参数与是否改字体名 |
| F-02～F-16 | 15 个系统 / 本机回退字体（Noto Serif SC、Source Han Serif SC、Songti SC、STSong、SimSun、NSimSun、PingFang SC、Microsoft YaHei、Hiragino Sans GB、KaiTi、Kaiti SC、STKaiti、STXingkai、Xingkai SC、Arial Narrow） | 玩家 OS / 本机 | 作系统字体渲染可用；不得提取 / 再分发字体文件 | 否（不随包） | **不适用**：不随包；不要在外宣称「自带宋体」 |
| F-17 | CSS 通用族（`system-ui` / `-apple-system` / `sans-serif` / `serif` / `ui-monospace` / `monospace`） | 浏览器 / OS 解析 | 不适用 | 否 | **不适用**：无动作 |

### 3.2 音频非未确认（4 项）

| 编号 | 项 | 哪来的 | 能否商用 | 要不要署名 | 状态 / 动作 |
|---|---|---|---|---|---|
| A-11 | `assets/voice/intro-amb.mp3`（山风 + 松涛 + 远钟，64s 循环） | 项目内 numpy 合成（[make-ambient.py](../../scripts/make-ambient.py#L1-L11)，`DUR=66`） | 是（自有代码生成） | 否 | **部分确认**：保留生成脚本 / 参数作凭证；入包后实际试听一遍 |
| A-21 | 合成音效 37 条（主游戏 28 + 斗法 9） | 项目代码 WebAudio 现场合成（[src/audio.js](../../src/audio.js#L140)、`:469`），零素材文件 | 是 | 否 | **已确认**：无需授权动作；可对外说「音效为程序合成」 |
| A-22 | 合成古琴回退 | 项目代码合成（[src/bgm.js](../../src/bgm.js#L54) 起，D 调 BPM 52） | 是 | 否 | **已确认**：可作替换备选 |
| A-23 | 浏览器 `speechSynthesis` 系统语音 | 玩家 OS 运行时提供，不随包 | 不适用 | 否 | **不适用**：不得据此宣称「有配音」 |

### 3.3 AI / 非 AI 对照（3 项）

| 编号 | 项 | 性质 | 状态 | 动作 |
|---|---|---|---|---|
| I-11 | 图鉴 `GALLERY` 66 项实机截图 | 实机截图，非 AI 生成（[src/gallery-data.js](../../src/gallery-data.js#L1-L3)、`scripts/process_screenshots.py`） | **已确认** | 不增加 AI 披露项；作商店页截图时仍需确认画面内无第三方素材额外限制 |
| I-12 | `docs/` 下 106 个受版本控制二进制 | 文档证据 / 交接产物，不进发行包 | **已确认** | 外发 press kit 时仍需确认截图内无第三方素材 |
| I-14 | 风回原 `petal3d` 5 个 GLB（`beech` / `rocks` / `grass` / `wildgrass` / `forestfloor`） | 非 AI：3 个由 Fab 包烘焙（[scripts/bake-mega-glb.mjs](../../scripts/bake-mega-glb.mjs#L15-L19)），另 2 个来源未注明 | **部分确认** | 3 个烘焙件的 Fab 订单随 D-20 一并补；确认 `wildgrass` / `forestfloor` 来源；确认 `petal3d` 是否进发行包（`publish.sh` 只发 `petal2d`） |

### 3.4 代码与素材（其余）

| 编号 | 项 | 许可 / 事实 | 状态 | 动作 |
|---|---|---|---|---|
| D-01 | `three` | MIT（lock 元数据；仓库无 LICENSE 文本） | 部分确认 | 随 D-19 附 MIT 声明与版权行 |
| D-02 / D-03 | `vite` / `esbuild` | MIT（构建期） | 已确认 | 不进发行包；如分发源码需附 |
| D-04 / D-05 | `electron` / `electron-builder` | 官方 MIT；**lock 无此包** | 部分确认 | 桌面版上线前锁进 lock，并随 D-19 附 Electron MIT + Chromium BSD |
| D-06～D-10 | `@manycore/aholo-sdk-asset` / `lux3d` / `world` / `aholo-viewer` / `sdk-core` | lock 标 MIT（无条款文本）；`aholo-viewer` 仅技术演示页运行期加载 | 部分确认 | 开发期不随包；技术演示页不进包；若进包随 D-19 附 MIT |
| D-11 | `rollup` / `postcss` / `nanoid` / `picocolors` / `source-map-js` / `fsevents` 等 | MIT / ISC / BSD-3-Clause（lock 元数据，构建期） | 已确认 | 构建期不随包 |
| D-12 | `scripts/.vendor/blake3`（1.1MB） | MIT（[LICENSE](../../scripts/.vendor/blake3/LICENSE)，Connor Peet）；当前 0 引用 | 已确认 | 当前建议删除或注明用途；如进包附 MIT |
| D-15 | 非遗素材 | 全仓库 `非遗` 0 处；未发现直接引入素材 | 部分确认 | 不主动宣称「非遗」；若使用先补来源 / 授权 / 传承人署名 |
| D-16 | 图标 | 0 个 `<svg>` / 0 图标字体 / 0 emoji 图标库；文字 / CSS / 原生控件 | 已确认 | 无第三方图标库依赖 |
| D-17 | 图鉴实机截图 | 项目自有画面（66 项） | 已确认 | 同 I-11 |
| D-21 | `pixelfx`（随 `dungeon.html` 发布） | MIT（[build-pixelfx.mjs](../../scripts/build-pixelfx.mjs#L60-L70) banner + 上游 URL）；[dungeon.html](../../dungeon.html#L15007-L15009) 只有一行中文注释 | 部分确认 | 补上游 commit + LICENSE 全文 + 版权行，纳入 D-19；`vendor/pixelfx` 只在完整工作区 |
| D-22 | 双 lockfile（`package-lock.json` + `pnpm-lock.yaml`） | 两份都无 `electron` / `electron-builder`；`aholo` 版本不同（npm 1.4.0/1.10.0/1.5.0/1.16.0 vs pnpm 1.3.0/1.9.0/1.4.0/1.12.0） | **口径漂移：行内标未确认，未计入 A-21 v2 §5.1 的 35** | 交 lead 定一份 lock 为准并重生成，把 electron / electron-builder 锁进去；是否计入 36 项由 lead 定 |

### 3.5 部分确认动作归属（不进 35，但会挡发行）

| 项 | 动作 | Owner | 完成判定 |
|---|---|---|---|
| F-01 字体 OFL + 文件 | 字体文件 + OFL 全文进 `dist/` 与安装目录；仓库补 `assets/fonts/LICENSE-NotoSerifSC.txt`；记录子集化参数 | 工程 | 发行包能检出字体 + OFL 文本 |
| A-11 环境音 | 保留生成脚本 / 参数；入包后试听 | 工程 / 音频 | 试听记录入 `asset-receipts/` |
| D-21 pixelfx | 上游 commit + LICENSE 全文 + 版权行进 `THIRD_PARTY_LICENSES.txt` | 工程 | 与 D-19 一并产出 |
| I-14 petal3d | Fab 订单随 D-20；查 `wildgrass` / `forestfloor` 来源；确认是否进包 | 用户 / 工程 | 5 件逐件来源 + 是否进包 |
| D-22 双 lockfile | 定一份为准并重生成；锁 electron / electron-builder | lead / 工程 | 单一 lock 可复现安装 |

---

## 4. 版权清单（按权利人 / 许可分组）

> 「版权清单」回答：**谁的作品、以什么许可、随包时要不要保留版权行 / 许可文本**。未确认的第三方内容不写权利人，写「待凭证」。

| 分组 | 权利人 / 来源 | 涉及资产 | 许可 / 版权义务 | 当前状态 | 动作 |
|---|---|---|---|---|---|
| **项目自有** | 项目作者（主体名称由 lead 在 EULA 定；仓库 `package.json` author=`Hangee-AI`） | 全部代码、文本（AI 辅助起草 + 人工改写）、程序化后山五景、WebAudio 音效 / 古琴、苍梧等自产内容 | 仓库根目录**无 LICENSE**；具体授权范围待 D-18 定 | D-18 未确认 | 定授权模式 + EULA；保留人工改写记录以支撑文本权利主张 |
| **随包第三方代码** | three.js 作者（MIT） | 3D 渲染运行期 | 保留版权行 + MIT 全文 | D-01 部分确认 | 进 D-19 `THIRD_PARTY_LICENSES.txt` |
| **随包第三方代码** | patch-gg / pixelfx 作者（MIT） | `dungeon.html` PFX 特效层 | 保留版权行 + MIT 全文 | D-21 部分确认 | 进 D-19；补上游 commit / LICENSE |
| **随包字体** | Noto Serif SC（SIL OFL 1.1） | `Lingxu Serif` 子集 | 保留版权行 + OFL 全文；不得单独售卖字体 | F-01 部分确认 | 随包附 OFL；仓库补文本 |
| **桌面壳（若发）** | Electron（MIT）+ Chromium（BSD 等） | 桌面版运行时 | 保留 Electron MIT + Chromium BSD 声明 | D-04 / D-05 部分确认 | 桌面版随包声明；锁版本 |
| **开发期第三方** | @manycore / Vite / esbuild / rollup 等 | 生成与构建期（`aholo-viewer` 仅技术演示页） | MIT / ISC / BSD；不进包则不随包分发 | D-06～D-11 部分确认 | 技术演示页不进包；进包则附声明 |
| **Vendored（未引用）** | Connor Peet（blake3，MIT） | `scripts/.vendor/blake3` | 保留 MIT 全文 | D-12 已确认 | 删除或注明用途；进包则附声明 |
| **Fab / Megascans 扫描件** | Epic Fab 平台各包作者（EULA） | 15 个包（`mega/`）+ 3 个烘焙 GLB | 许可档位决定商用；不得单独分发 Content；限制终端用户提取 | D-20 未确认 | 补订单 / 档位；只放烘焙 glb，移除 raw gltf / bin |
| **AI 生成 2D（豆包 / 即梦）** | 生成平台条款（权利人 / 商用范围依条款与账号档位） | CG 28、pano 22、静态图 4、立绘 85、妖兽 10、标题 2 | 商用 / 署名 / 去标识须平台条款快照 | I-01～I-06 未确认 | 补账号 / 原始母版 / 条款；不合规则重生成或替换 |
| **AI 生成 2D（Meowa）** | Meowa（付费档权利转让给用户；免费档仅非商业） | 剑狱 40 WebP + 5 CG | 须付费档证明 | I-13 未确认 | 补套餐 / 发票；免费档替换或下线 |
| **AI 生成 3D（Aholo Lux3D）** | Aholo / 生成账号（条款未归档） | 后山 hub / 秘境 / 塔 / 角色 / 道具等具体路径 | 商用 / 再分发 / 署名依平台条款 | I-07 未确认 | 补 taskId / 账号 / 条款 |
| **来源不明 3D** | 待凭证（`textured (n).glb` 20 件、心渊 9 件） | 20 + 9 GLB | 无 | I-08 / I-09 未确认 | 补下载页 / 授权 / 是否 AI；补不到替换 |
| **AI 生成视频** | 豆包视频生成（条款未归档；有去水印事实） | `intro-a.mp4` / `intro-b.mp4` | 商用 / 去标识合规待核 | I-10 未确认 | 补原始母版 / 条款；不合规则重生成或删 |
| **BGM（剪映导出 / 来源不明）** | 剪映曲库原作者 / 原曲作者（待凭证） | `bgm-1..6`、`battle`、`ending` | 商用 / 署名待核 | A-01～A-08 未确认 | 补曲名 / 会员或单曲凭证 / 条款；否则替换 |
| **心渊曲（来源未注明）** | 待凭证 | `music/tiyuan-01.mp3`、`music/battle.mp3` | 待核 | A-09 / A-10 未确认 | 补来源 / 条款；否则替换或合成古琴 |
| **TTS 旁白** | edge-tts / 音色提供方（待凭证） | `intro-a-full` / `intro-b-full`（若存在）+ 6 分句 | 合成语音商用条款待核 | A-12～A-19 未确认 | 确认是否存在；补服务 / 账号 / 条款；否则只有字幕 + 系统语音 |
| **系统字体 / 系统语音** | Apple / Microsoft / 玩家 OS | 回退字体、`speechSynthesis` | 不随包、不再分发 | F-02～F-17、A-23 不适用 | 不宣称自带 / 有配音 |
| **非遗** | 未发现直接引入 | — | — | D-15 部分确认 | 不宣称「非遗」；如使用先补来源 / 授权 / 传承人署名 |

---

## 5. AI 披露口径对齐（P-02 §4-Q7 / P-04 §2）

> 本文不改写 AI 披露正文；只确认台账事实与披露口径的关系。当前对外口径以 [P-02 §4-Q7](./P-02-steam-page.md#L131-L134) 与 [P-04 §2](./P-04-assets-ai-legal.md#L72-L93) 为准，二者事实项一一对应。

| 事实项 | P-02 / P-04 口径 | 台账（A-21 v2 / 本文）现状 | 处理规则 |
|---|---|---|---|
| 运行时 AI | 「游戏运行时不调用任何 AI 模型」 | `src/` 无运行期推理；`src/api/aholo.js` 未被运行时代码 import | 可维持；任何新代码不得偷偷接运行期 AI |
| 预生成 AI | 文本 / 图像 / 音频 / 视频 / 部分 3D 为预生成 AI | 三条生图管线：豆包 / 即梦、Aholo Lux3D、Meowa；另有 Fab 非 AI 烘焙件 | Steam 内容调查按「预生成 + AI 与非 AI 混合」填；不写「全部 AI」 |
| TTS / 配音 | 「旁白为语音合成（TTS），**不含真人配音，也不含对真人声音的克隆**」 | 代码只找 `-full`；`slim-manifest` 显示发布目录无旁白；TTS 条款未确认（R4） | 在 A-12/A-13 结案前**不得对外称「有配音」**；「无真人配音、无声音克隆」可维持（需完整工作区试听确认） |
| 去水印 | P-02 / P-04 未写「已合规」 | pano 22 张 inpaint、视频 2 段裁切 / 遮水印、Meowa 档位未知（R2 / R12 / R13） | 披露照实写「经后期处理」，但**不得写「已获全部商用授权」**；合规路径由法务复核 |
| 3D 混合 | 后山五景程序化生成；hub / 秘境部分由 AI 3D 生成 | 32 个 GLB 具体路径 + Fab 15 包；来源待逐件凭证 | 披露维持「AI 与非 AI 混合」；不写「3D 均为 AI 或均为原创」 |
| 写作用语 | 「AI 辅助起草、开发者逐条改写」 | 保留人工改写记录是举证关键 | 不得写「全部 AI 生成」；存档改写 / 审校记录 |

**同步要求**：P-24 结案后若修正 AI 披露事实项，必须同步 [P-02](./P-02-steam-page.md) 与 [P-04](./P-04-assets-ai-legal.md)；三处措辞不得出现「运行时调用 AI」「真人配音」「已全部授权」等矛盾表述。

---

## 6. 证据落盘与增量登记

### 6.1 `asset-receipts/` 与 `ASSET_MANIFEST`

在**完整工作区**建 `docs/packaging/asset-receipts/`（不进公开镜像），按类别挂凭证：

```text
docs/packaging/asset-receipts/
├── README.md                 # 索引：编号 → 凭证文件 → Owner → 裁决日期
├── audio/                    # 曲名 / 订单 / 条款快照 / 试听记录 / 叠音检查
├── ai-2d/                    # 生成记录 / 原图 / 条款快照 / 去标识依据
├── ai-3d/                    # taskId / 账号 / 条款 / 来源映射
├── video/                    # 原始带水印母版 / 任务 id / 音轨检查
├── third-party/              # Fab 订单 / EULA / MIT / OFL / BSD 全文
├── services/                 # 豆包 / 即梦 / 剪映 / Aholo / Meowa / Azure 条款快照
└── project/                  # LICENSE / EULA / 隐私政策 / 改写记录
```

`ASSET_MANIFEST` 每行（CSV / JSON 均可）至少字段：

| 字段 | 说明 |
|---|---|
| `asset_id` | A-21 编号（A-01 / I-02 / D-20…）；新增资产用 `N-<批次>-<序号>` |
| `path` | 发行包内路径 |
| `size` / `sha256` | 文件实体验证；旁白 / 视频另记时长 / 音轨 |
| `source` | 哪来的（平台 / 作者 / 自制 / 项目内生成） |
| `license` | 许可类型 / 条款版本 |
| `commercial` | `yes` / `no` / `pending` |
| `attribution` | 是否要署名 + 署名文本 |
| `receipt` | 对应 `asset-receipts/` 凭证路径 |
| `status` | `已确认` / `部分确认` / `未确认` / `不适用` |
| `owner` | 主 Owner（用户 / lead / 工程） |
| `decided_at` | 裁决日期 |

### 6.2 本轮新增资产增量登记（H-03 / H-04 / I-02）

本轮 H 轨 / I 轨允许助手自行生成并入库新图；**任何新图入 `assets/` 或 `public/assets/` 时必须先补行**，否则 P-24 台账立刻失真：

| 必填项 | 要求 |
|---|---|
| 生成工具 / 账号 / 日期 | 写明工具（自选生图工具 / Aholo / 豆包 / 本地），账号与日期；无账号记录不得写「已授权」 |
| 提示词版本 / 原始母版 | 保存提示词与实际提交版本；保留原始输出以便回退 |
| 版权 / 商用 / 署名 | 查该工具条款并落条款快照；是否需署名写清 |
| 去水印 / 无 AI 文字检查 | 不得带平台水印 / AI 文字；若工具强加水印，须走合规导出或替换 |
| 回退图 | 列旧图路径，保证可一键回退 |
| 与 P-02 / P-04 一致 | 新增 AI 图须并入披露事实项；不能出现「无 AI」表述 |

> 基线 `476da2c` 上尚未见 I-02 / H-03 / H-04 新图入库；`docs/packaging/` 也没有它们的授权记录。后续合入时由 lead 在验收单里逐张核对本表，并把这些图追加进 `ASSET_MANIFEST`。

### 6.3 单条裁决记录模板（复制到 `asset-receipts/README.md`）

```text
[编号] [裁决：A 可商用 / B 可商用须署名 / C 不可商用替换或下架]
材料来源：<凭证文件路径>
四问：哪来的=… ｜ 能否商用=… ｜ 要不要署名=… ｜ 证据=…
Owner：<用户 / lead / 工程>；
裁决日期：YYYY-MM-DD；复检到期：YYYY-MM-DD
改动：ASSET_MANIFEST 行；THIRD_PARTY_LICENSES.txt（如需）；P-02/P-04（如影响披露）
```

---

## 7. 待 lead 定

1. **BGM 补授权还是替换**：8 首主曲库 + 2 首心渊曲；预算 / 时间是否允许换正版曲库。
2. **`bgm-6` 与 `tiyuan-01` 是否同一文件**：请完整工作区给两文件 sha256；若同一，按重复曲目去重。
3. **`-full` 是否存在**：给路径 / 大小 / sha256；若不存在，对外统一改「字幕 + 系统语音」并删分句脚本歧义。
4. **去水印法律判断**：接受 / 不接受；接受须在台账写明依据并保留原始带水印母版（I-02 / I-10）。
5. **Fab 15 包档位**：Personal 还是 Professional；是否需补差；发行包是否移除 raw `mega/*.gltf` / `.bin`。
6. **Meowa 账号档位**：免费还是付费；若免费，`dungeon.html` 重生成 / 替换 / 下线。
7. **AIGC 标识办法适用范围**：Steam 全球版与国内 Web / 4399 版是否分开处理；谁留「无显式标识导出」记录与 6 个月日志（R13）。
8. **项目 LICENSE / EULA**：闭源专有 / 源码可见禁再分发 / 开源；客服邮箱与生效日期（D-18）。
9. **双 lockfile（D-22）**：以 npm 还是 pnpm 为准；是否把 D-22 计入 36 项或保持 35 项口径。
10. **技术演示页范围**：`walk.html` / `viewer.html` / `model.html` 是否进发行包（建议不进）。
11. **非遗口径**：是否外宣使用「非遗」；若使用先补来源 / 授权 / 传承人署名。
12. **AI 披露尺度**：维持 P-02 / P-04 的「AI 辅助 + 逐项列明」；如有法务要求再统一改三处。
13. **部分确认项负责人**：F-01 字体 OFL、A-11 环境音、D-21 pixelfx、I-14 petal3d 是否本轮就派给工程 / 音频（见 §3.5）。

---

## 8. 外部依据与仓库证据索引

### 8.1 外部可点依据

- [Steamworks 内容调查（简体中文）](https://partner.steamgames.com/doc/gettingstarted/contentsurvey?l=schinese) — 生成式 AI 的预生成 / 实时披露要求。
- [Fab End User License Agreement](https://www.fab.com/eula) — Project 内分发、禁止单独分发、Personal / Professional 档位（近 12 个月数字内容业务收入 10 万美元界）。
- [Meowa Generated Assets Terms](https://meowa.ai/terms) — 付费档可商用且无需署名；免费档仅非商业（页面标注 Last updated 2026-09-30）。
- [edge-tts LICENSE](https://github.com/rany2/edge-tts/blob/master/LICENSE) — 工具为 LGPLv3（`srt.py` MIT），不随包；服务侧商用条款仍需确认。
- [《人工智能生成合成内容标识办法》](https://www.gov.cn/zhengce/zhengceku/202503/content_7014286.htm) — 2025-09-01 施行；第七条、第九条与去标识 / 无显式标识导出相关。

### 8.2 仓库证据索引（相对链接均可点）

**音频**
- [src/bgm.js](../../src/bgm.js#L16-L19) — 曲库目录、`bgm-1..6` + `battle` + `ending`；`setMode` 在 [src/bgm.js:544](../../src/bgm.js#L544)；`playEnding` 在 [src/bgm.js:573](../../src/bgm.js#L573)；合成古琴 [src/bgm.js:54](../../src/bgm.js#L54)。
- [scripts/make-bgm-library.py](../../scripts/make-bgm-library.py#L18-L26) — 剪映源文件映射（7 项，无 `bgm-6`）。
- [scripts/make-narration.py](../../scripts/make-narration.py#L11-L22) — edge-tts / `zh-CN-YunjianNeural`。
- [scripts/make-ambient.py](../../scripts/make-ambient.py#L1-L11) — numpy 合成、`DUR=66`、成品 64s 循环。
- [src/pano.js:1799](../../src/pano.js#L1799) / [src/pano.js:1879-1891](../../src/pano.js#L1879-L1891) — 环境音、只播 `-full` 旁白。
- [src/abyss/audio.js:95-104](../../src/abyss/audio.js#L95-L104) — 心渊双层配乐。
- [scripts/clean-video.py:36](../../scripts/clean-video.py#L36) — `-an` 去音轨；[docs/12-intro-video.md:18-33](../12-intro-video.md#L18-L33) — 水印裁切 / 逐帧遮水印。
- [scripts/slim-manifest.json](../../scripts/slim-manifest.json) — `bgm-6` / `tiyuan-01` 同 2,620,021 B；旁白无条目。
- [src/audio.js](../../src/audio.js#L140) — 合成音效配方。

**AI 图 / 3D / 视频**
- [src/scenes.js:1322-1351](../../src/scenes.js#L1322-L1351) — 28 张 CG 清单（`CG_LIST`）。
- [src/npc_pool.js](../../src/npc_pool.js) — 90 个岗位条目 / 85 个唯一立绘文件名。
- [src/realm_content.js:18](../../src/realm_content.js#L18) / [src/realm_content.js:81](../../src/realm_content.js#L81) — BEASTS 10 张 / ELITES 复用 3 张。
- [src/abyss/assets.js:8-16](../../src/abyss/assets.js#L8-L16) — 9 个心渊 GLB。
- [scripts/gen-prop.mjs](../../scripts/gen-prop.mjs#L1-L20) / [scripts/gen-character.mjs](../../scripts/gen-character.mjs#L1-L14) / [scripts/gen-tower-low.mjs](../../scripts/gen-tower-low.mjs#L1-L3) — Aholo 生成脚本。
- [scripts/gen-image.mjs](../../scripts/gen-image.mjs#L1-L6) / [scripts/gen-art.mjs](../../scripts/gen-art.mjs#L1-L12) — Aholo `multimodalToImage`。
- [docs/34-asset-inventory.md:1-40](../34-asset-inventory.md#L1-L40) — 20 个 `textured (n).glb` 批次。
- [docs/24-report.md:65-85](../24-report.md#L65-L85) — Aholo taskId / worldId、豆包出图、OpenCV 去水印。
- [dungeon.html:15007-15009](../../dungeon.html#L15007-L15009) — pixelfx MIT 注释 + PFX 层。
- [scripts/build-meowa-manifest.py](../../scripts/build-meowa-manifest.py#L1-L10) / [scripts/embed-meowa-art.py](../../scripts/embed-meowa-art.py#L1-L25) — 剑狱 Meowa 素材清单与内嵌。
- [src/gallery-data.js:1-3](../../src/gallery-data.js#L1-L3) — 66 项实机截图。
- [docs/15-location-panorama-prompts.md:7](../15-location-panorama-prompts.md#L7) — 提示词要求无脸 / 无文字 / 无水印。

**字体 / 代码 / 许可**
- [src/fonts.js:1-12](../../src/fonts.js#L1-L12) — `Lingxu Serif` 注入与 `assets/fonts/NotoSerifSC-subset.woff2`。
- [shijing.html:11-14](../../shijing.html#L11-L14) — 页面内 `@font-face`。
- [src/style.css:13-14](../../src/style.css#L13-L14) — `--serif` / `--sans` 字体栈。
- [package.json:35-46](../../package.json#L35-L46) — 9 个直接依赖；[package-lock.json](../../package-lock.json) — license 元数据（根版本 0.1.0、无 electron / electron-builder）；[pnpm-lock.yaml:1-20](../../pnpm-lock.yaml#L1-L20) — 第二份 lock。
- [scripts/.vendor/blake3/LICENSE](../../scripts/.vendor/blake3/LICENSE) — MIT（Connor Peet）。
- [scripts/build-pixelfx.mjs:60-70](../../scripts/build-pixelfx.mjs#L60-L70) — pixelfx banner（MIT + 上游 URL）。
- [scripts/copy-mega.py:1-10](../../scripts/copy-mega.py#L1-L10) / [scripts/bake-mega-glb.mjs:15-19](../../scripts/bake-mega-glb.mjs#L15-L19) — Fab 包复制与烘焙。
- [src/secret-realm/core.js:424-428](../../src/secret-realm/core.js#L424-L428) / [src/secret-realm/maps/jianzhong.js:42-47](../../src/secret-realm/maps/jianzhong.js#L42-L47) / [src/backhill/main.js:2212](../../src/backhill/main.js#L2212) — Fab 15 包实际在用。
- [README.md:84](../../README.md#L84) — 仓库不含美术 / 音频素材；[README.md:163-168](../../README.md#L163-L168) — 授权与致谢段。

**上游台账 / 包装文档**
- [A-21-rights-ledger.md](./A-21-rights-ledger.md) — v2 全量审计（35 项未确认、R1–R13 风险与行级证据）。
- [A-21-user-provided-list.md](./A-21-user-provided-list.md) — 26 条提料单。
- [P-02-steam-page.md](./P-02-steam-page.md#L131-L134) — AI 披露 Q7；[P-04-assets-ai-legal.md](./P-04-assets-ai-legal.md#L72-L93) — AI 披露建议口径；[P-06-audio-voice.md](./P-06-audio-voice.md) — 音频授权台账。
- [REPORT_F-07.md](../handoff/REPORT_F-07.md) — F-07 补证报告；[REPORT_A-21.md](../handoff/REPORT_A-21.md) — A-21 审计报告。
- [DISPATCH_W4_ROUND4_80.md](../handoff/DISPATCH_W4_ROUND4_80.md#L99-L104) — P 轨 P-24 卡面；[DISPATCH_W4_ROUND4_80.md](../handoff/DISPATCH_W4_ROUND4_80.md#L22) — 诚实边界。

---

## 9. 自检与维护

- **条目数**：§2 三张表合计 **35 行**（音频 19 + AI 11 + 代码与素材 5），与 A-21 v2 §5.1 的 35 项逐号一致；字体 0 项未确认。
- **Owner**：35 行均有明确主 Owner；汇总为 用户 33 / lead 1 / 工程 1。
- **相对链接**：全文相对链接逐条检查存在（0 缺失）；检查方法见 [REPORT_P-24.md](../handoff/REPORT_P-24.md)。
- **更新纪律**：任何资产从「未确认」升级为「已确认 / 部分确认」，必须同时在 `asset-receipts/` 落凭证并更新本表与 A-21（或明确由 A-21 归档）；新增 AI 资产按 §6.2 增量登记；不得只改结论不落证据。

---

*P-24 完 · 2026-12-16 · 基于 A-21 v2（F-07）收敛为 35 条可裁决项；只写文档、不做法律结论、未改源码。*
