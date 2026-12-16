# A-21 · 授权 / 合规 / 资产台账（100% 代码引用口径）

> 审校对象：`Hangee-AI/xiuxian-assist`，HEAD `432bc8516c15dc54fb8c7bb6798e2a8db24fcfa0`（2026-12-16 `git fetch origin && git reset --hard origin/main`）。
> 范围：`docs/packaging/`、`README.md`、`src/`、`scenes.html`、`index.html`、字体 / 音频 / 图片 / 3D / 视频引用、`package.json`、`package-lock.json`、LICENSE 类文件。
> 性质：只读审计，**不改源码**；本文只出账与风险，不做法律结论。查不到就写「未确认」。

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
| AI 生成图 / 资产 | 151 张 2D + 45 个 GLB 路径 + 2 段视频 | 10 组 | 组内逐项数量见 §3；45 个 GLB 路径有重叠，不重复相加 |
| 代码与素材 | 9 个直接依赖 + 92 个 lock 条目（含根） + 1 个 vendored 包 + Python 工具链 + 图标 / 非遗 / 截图 | 4 组 | 详见 §4 |
| **合计** | — | **33 项** | 不含「部分确认」与「不适用」 |

**高风险 Top 3**：① 8 首 BGM / 2 首心渊曲的来源与商用授权；② AI 图 / 视频去水印 + 无生成记录；③ 45 个 GLB 的来源凭证（含 20 个 `textured (n).glb` 与 9 个心渊 GLB）。

---

## 1. 字体台账

### 1.1 随包 / 自托管字体

| 编号 | font-family | 类型 | 出处 | 是否随包 | 许可 | 可否商用 | 署名 | 状态 | 依据与动作 |
|---|---|---|---|---|---|---|---|---|---|
| F-01 | `Lingxu Serif` | 随包自托管（`@font-face` 别名） | `src/fonts.js:9-12`；`shijing.html:11-14` | **是**（代码注入 `@font-face`，src 指向 `assets/fonts/NotoSerifSC-subset.woff2`） | SIL Open Font License 1.1（代码注释与 P-04 §1.3 记载；**仓库无字体文件、无 OFL 文本**） | 是（OFL 允许商用） | 要：保留版权行与 OFL 全文；OFL 不要求 UI 署名 | 部分确认 | 打包时把 `NotoSerifSC-subset.woff2` 与 `LICENSE-NotoSerifSC.txt` 放进 `dist/` 和安装目录；确认子集化未改字体名 / 保留声明；仓库补一份许可文本 |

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
| A-01 | `assets/voice/bgm/bgm-1.mp3` | `src/bgm.js:16-17` | 是（意图） | 本机 `Music/11月9日(1).mp3` → 剪映导出 → `make-bgm-library.py` 转码 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 找剪映会员商用条款、导出记录、购买凭证；补不到就换曲 |
| A-02 | `bgm-2.mp3` | 同上 | 是（意图） | `11月9日(2).mp3` | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-03 | `bgm-3.mp3` | 同上 | 是（意图） | `11月9日(3).mp3` | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-04 | `bgm-4.mp3` | 同上 | 是（意图） | `11月9日(5).mp3` | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-05 | `bgm-5.mp3` | 同上 | 是（意图） | `11月9日(6).mp3` | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-06 | `bgm-6.mp3` | `src/bgm.js:17` | 是（意图） | **`JOBS` 没有第 6 首的映射；来源完全未知** | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 先查明文件从哪来；查不到就替换或删除该曲目 |
| A-07 | `assets/voice/bgm/battle.mp3` | `src/bgm.js:18`；`setMode` 在 `src/bgm.js:544` | 是（意图） | 本机 `战斗.mp3` → 剪映导出 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同 A-01；另确认 `setMode` 是否接上（当前 `src/` 无调用，曲目实际不播） |
| A-08 | `assets/voice/bgm/ending.mp3` | `src/bgm.js:19`；`playEnding` 在 `src/bgm.js:573` | 是（意图） | 本机 `结束语.mp3` → 剪映导出 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同 A-01 |
| A-09 | `assets/music/tiyuan-01.mp3` | `src/abyss/audio.js:103` | 是（意图） | 心渊自建层；仓库无生成脚本、无来源记录 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 补来源；补不到就换曲 |
| A-10 | `assets/music/battle.mp3` | `src/abyss/audio.js:104` | 是（意图） | 心渊战斗层；与主曲库同名不同目录；来源未注明 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同 A-09 |
| A-11 | `assets/voice/intro-amb.mp3` | `src/pano.js:1799` | 是（意图） | **项目内合成**：山风 + 松涛 + 远钟（`scripts/make-ambient.py`，numpy 合成） | 自有代码生成 | 是 | 否 | **64 秒**（脚本 `DUR=66`，首尾交叉淡化后 64s 循环） | 未试听 | 部分确认 | 保留生成脚本与参数作为凭证；文件入包后实际听一遍 |
| A-12 | `assets/voice/intro-a-full.mp3` | `src/pano.js:1879` | 是（代码期望） | 代码找整段文件；`make-narration.py` 只产出分句 `intro-a-1..3`，**没有生成 `-full` 的脚本** | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 确认文件是否存在；不存在则改代码找分句，或重生成整段并保留条款 |
| A-13 | `assets/voice/intro-b-full.mp3` | `src/pano.js:1891` | 是（代码期望） | 同上 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-14 | `assets/voice/intro-a-1.mp3` | `scripts/make-narration.py` 输出 | 是（若生成） | edge-tts `zh-CN-YunjianNeural`，`rate -18%`、`pitch -22Hz`，再 asetrate / atempo / 混响 / loudnorm | 未确认（TTS 服务条款与音色商用权未归档） | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 确认实际用的是 edge-tts 免费接口还是 Azure 正式订阅；保存账号、音色、条款快照 |
| A-15 | `intro-a-2.mp3` | 同上 | 是（若生成） | 同上 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-16 | `intro-a-3.mp3` | 同上 | 是（若生成） | 同上 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-17 | `intro-b-1.mp3` | 同上 | 是（若生成） | 同上 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-18 | `intro-b-2.mp3` | 同上 | 是（若生成） | 同上 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |
| A-19 | `intro-b-3.mp3` | 同上 | 是（若生成） | 同上 | 未确认 | 未确认 | 未确认 | 未确认 | 未试听 | 未确认 | 同上 |

### 2.2 非独立文件 / 运行时发声

| 编号 | 项 | 代码出处 | 是否随包 | 来源 | 许可 | 可否商用 | 署名 | 时长 | 试听 | 状态 | 修复动作 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A-20 | `intro-a.mp4` / `intro-b.mp4` 内嵌音轨（若有） | `src/main.js:626,635`；`src/pano.js:1872,1884`；`index.html:81` | 是（视频随包） | 豆包 AI 视频生成；是否带音轨、音轨来源未注明 | 未确认 | 未确认 | 未确认 | 视频文档记录 8s + 12s；音轨未确认 | 未试听 | 未确认 | 先确认视频是否带音轨；若带，查来源并试听；不要与旁白叠音 |
| A-21 | 合成音效 37 条（主游戏 28 + 斗法 9） | `src/audio.js:140`、`:469` | 否（代码现场合成） | 项目代码 WebAudio 合成，零素材文件 | 自有代码 | 是 | 否 | 不适用 | 未试听 | 已确认 | 无需授权动作；可对外说「音效为程序合成」 |
| A-22 | 合成古琴回退 | `src/bgm.js:54` 起 | 否（代码现场合成） | 项目代码合成（D 调、BPM 52、48 拍循环） | 自有代码 | 是 | 否 | 不适用 | 未试听 | 已确认 | 无需授权动作 |
| A-23 | 浏览器 `speechSynthesis` 系统语音 | `src/pano.js` 的旁白回退 | 否（玩家 OS 运行时） | 玩家操作系统语音 | 不随包 | 不适用 | 否 | 不适用 | 未试听 | 不适用 | 商店页不得据此宣称「有配音」 |

**音频小结**：真正干净的是合成音效、合成古琴、`intro-amb`；**BGM 8 首 + 心渊 2 首 + 旁白 6 句 + 2 个整段旁白文件全部未确认**。其中 `bgm-6` 连生成映射都没有，是最容易被漏掉的一首。

---

## 3. AI 生成图 / 资产台账

> Steam 的「内容调查」要求披露开发或运行中使用的生成式 AI，区分「预生成」与「实时生成」；本项目未发现运行时生成，因此全部按预生成披露。官方依据：[Steamworks 内容调查（简体中文）](https://partner.steamgames.com/doc/gettingstarted/contentsurvey?l=schinese)。商店页若出现「AI Generated Content Disclosure」区块，文案应与内容调查一致；本文不代替法务判断。

### 3.1 AI 生成 2D 图（代码引用 151 张）

| 编号 | 资产组 | 数量 | 代码 / 文档出处 | 生成工具 | 生成记录 | 随包 | 许可 / 商用 | 平台披露 | 状态 | 动作 |
|---|---|---:|---|---|---|---|---|---|---|---|
| I-01 | 事件 CG | 28 张 | `src/scenes.js:1322-1351` 的 `CG_LIST`；`assets/cg/<name>.jpg`；提示词 `docs/07-scene-images.md` | 豆包 / 即梦（文生图） | **无生成记录归档**：无账号、日期、原图、批次；只有提示词文档 | 是（意图） | 未确认 | Steam 预生成 AI 披露：是 | 未确认 | 逐张登记生成时间 / 账号 / 提示词 / 原图；挑出可能撞 IP 的图替换 |
| I-02 | 全景 pano | 22 张（文档记录） | `src/pano.js` 的 `assets/pano/<name>.jpg`；提示词 `docs/14-panorama-prompts.md`、`docs/15-location-panorama-prompts.md`；数量见 `docs/release-grade-deep-dive.md:109` | 豆包 / 即梦（2:1） | **无生成记录归档**；`docs/24-report.md:85` 明确记录「OpenCV inpaint 擦掉『豆包AI生成』」 | 是（意图） | 未确认；**去水印合规性未确认** | Steam 预生成 AI 披露：是 | 未确认 | 先读豆包 / 即梦条款是否允许去除生成标识；不合规则重生成或换无水印授权版；保留原始带水印母版 |
| I-03 | 地点 / 舆图静态图 | 4 张 | `src/scenes.js`：`assets/scenes/gate.jpg`、`plaza.jpg`、`sect-map-hi.jpg`、`tribulation.jpg` | 豆包 / 即梦 | 无生成记录 | 是（意图） | 未确认 | Steam 预生成 AI 披露：是 | 未确认 | 同 I-01；舆图若含真实地名 / 文物元素，逐项核 |
| I-04 | 人物立绘 | **85 个文件名 / 88 个岗位条目** | `src/npc_pool.js` 的 `NPC_POOL`；`src/data_people*.js` 的 `art`；提示词 `docs/20-npc-prompts.md`、`docs/22-npc-prompts-60.md` | 豆包 3:4 白底 → 去背 / 抠图（`tools/cutout.py`） | 无生成记录；文档只记「白底去背 → 立绘」 | 是（意图） | 未确认 | Steam 预生成 AI 披露：是 | 未确认 | 逐人登记；确认无真人肖像 / 可识别真人特征；去背不改版权归属，但生成记录仍要留 |
| I-05 | 妖兽 / 画谱卡 | 10 个唯一文件名（13 个战斗条目） | `src/realm_content.js:18,81` 的 `BEASTS` / `ELITES`；`assets/beasts/` | 豆包 + 去背 | 无生成记录 | 是（意图） | 未确认 | Steam 预生成 AI 披露：是 | 未确认 | 同 I-04；画谱卡风格与立绘分开登记 |
| I-06 | 标题背景 | 2 张 | `index.html`：`assets/scenes/gate-v2.jpg`、`gate-lite.webp` | AI 生成 + 后处理（`GAME_RELEASE_OPTIMIZATION.md` §3.2 记录） | 无生成记录 | 是（意图） | 未确认 | Steam 预生成 AI 披露：是 | 未确认 | 同 I-01；确认 `gate-lite.webp` 是否由 `gate-v2.jpg` 压缩而来，保留母版 |

### 3.2 AI 生成 3D / 视频（45 个 GLB 路径 + 2 段视频）

| 编号 | 资产组 | 数量 | 代码 / 文档出处 | 生成工具 | 生成记录 | 随包 | 许可 / 商用 | 平台披露 | 状态 | 动作 |
|---|---|---:|---|---|---|---|---|---|---|---|
| I-07 | 后山 hub / 秘境四图 / 塔 / 角色 / 道具 GLB | **36 个其余路径**（45 个总 GLB 路径减去心渊 9 个；含不同相对路径的别名，按路径计） | `src/backhill/`、`src/secret-realm/`、`backhill.html`、`secret-realm.html`；`docs/34-asset-inventory.md` | Aholo Lux3D（`scripts/gen-prop.mjs`、`gen-world.mjs`、`gen-character.mjs`）；部分为程序化 / 后处理 | **部分**：`docs/24-report.md` 有 taskId（4876237 / 4876364 / 4876622）与 worldId；无账号条款快照 | 是（意图） | 未确认（Aholo 平台条款未归档） | Steam 预生成 AI 披露：是（AI 3D 部分） | 未确认 | 逐件登记工具 / 账号 / 批次 / taskId；确认 Aholo 条款允许游戏发行与再分发 |
| I-08 | `textured (n).glb` 原始批次 | 20 件（其中 11 件已改名接入，4 件识别未用，6 件未识别） | `docs/34-asset-inventory.md:1-40`：原始文件在 `C:\Users\18007\Downloads\`，仅记「从 Downloads 下的一批」 | **未确认**（可能是 AI 3D 生成，也可能是下载素材；文档未写工具） | **无**：没有生成记录、购买记录、授权记录 | 部分（11 件可能进包） | 未确认 | Steam 预生成 AI 披露：若为 AI 生成则「是」；当前连是否 AI 都不能确认 | 未确认 | 逐件补凭证；补不到就替换（后山五景是纯代码，可作替代） |
| I-09 | 心渊 GLB | 9 个 | `src/abyss/assets.js:8-16`：`shade.glb`、`sword.glb`、`spider.glb`、`boss.glb`、`gate.glb`、`pillar-a.glb`、`banner.glb`、`stele.glb`、`lantern.glb` | **未确认**（仓库无对应生成脚本 / 文档） | 无 | 是（意图） | 未确认 | Steam 预生成 AI 披露：若为 AI 生成则「是」 | 未确认 | 同 I-08；先查文件元数据 / 生成日志，查不到就替换或删除 |
| I-10 | 开场视频 | 2 段 | `src/main.js:626,635`、`src/pano.js:1872,1884`：`assets/video/intro-a.mp4`、`intro-b.mp4`；`docs/12-intro-video.md:18-33` | 豆包视频生成 | **部分**：有 241 帧水印位置记录与去水印脚本；无生成账号 / 日期 / 原始母版 | 是（意图） | 未确认；**去水印合规性未确认** | Steam 预生成 AI 披露：是 | 未确认 | 确认平台条款；保留原始带水印母版；不合规则重生成 / 购买授权 |

### 3.3 非 AI / 非发行物对照（避免把截图算成 AI 图）

| 编号 | 资产组 | 数量 | 出处 | 性质 | 随包 | 状态 | 说明 |
|---|---|---:|---|---|---|---|---|
| I-11 | 图鉴实机截图 `GALLERY` | 66 项 | `src/gallery-data.js:1-3`；`src/scenes.js` 的 `assets/pano/${n}` | **实机截图，不是 AI 生成图** | 是（意图） | 已确认 | 由 `scripts/process_screenshots.py` 自动生成；本身是游戏画面，不增加 AI 披露项 |
| I-12 | `docs/` 截图 / 交接产物 | 106 个受版本控制的二进制 | `docs/assist-input/`、`docs/handoff/artifacts/` 等 | 文档证据，不是发行素材 | 否 | 已确认 | 不参与商店包授权，但对外发 press kit 时仍需确认截图内无第三方素材 |

**AI 小结**：2D 151 张全部是「AI 生成 + 人工挑选 / 后处理」；3D 45 个路径、视频 2 段也含 AI 生成。**没有任何一组有完整的生成记录 / 平台商用条款 / 原始母版归档**。最危险的是 I-02（pano 去水印）与 I-10（视频去水印）。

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
| D-14 | 生成平台服务条款：豆包 / 即梦 / 剪映 / Aholo / Azure（edge-tts） | — | 2D / 视频 / BGM / 3D / TTS | **未确认**（无条款快照、无账号记录） | 不适用 | 未确认 | 这是 AI 资产与 BGM 风险的根凭证；必须归档 |

### 4.3 非遗 / 图标 / 截图 / 项目自身许可

| 编号 | 项 | 出处 | 来源 | 许可 | 可否商用 | 署名 | 状态 | 说明 |
|---|---|---|---|---|---|---|---|---|
| D-15 | 非遗素材 | 全仓库检索 `非遗` / `非物质文化遗产`：**0 处**；检索 `佛龛` / `经幡` / `古琴` 等文化母题：仅出现在 AI 提示词与程序化描述 | 未发现直接引入的非遗扫描件 / 传承人作品 / 纹样库 | 不适用（未发现素材） | 不适用 | 不适用 | 部分确认 | 目前不能证明使用了非遗素材，也不能证明 AI 输出与某件具体非遗作品无关；若外宣提「非遗」，必须先补来源 |
| D-16 | 图标 | `index.html` / `scenes.html` / `panorama.html` 等：0 个 `<svg>`、0 个图标字体、0 个 emoji 图标库 | 文字 / CSS 绘制 / 原生控件 | 项目自有 | 是 | 否 | 已确认 | 没有 Font Awesome / Material Icons / iconfont 之类依赖 |
| D-17 | 图鉴实机截图 | `src/gallery-data.js` 66 项；`assets/pano/` | 游戏实机截图（`scripts/process_screenshots.py` 自动生成） | 项目自有画面 | 是 | 否 | 已确认 | 作为商店页截图时，确认画面内无第三方字体 / 素材的额外限制 |
| D-18 | 项目自身 LICENSE | 根目录无 `LICENSE` / `COPYING` / `NOTICE`；仅 `scripts/.vendor/blake3/LICENSE` | — | **无项目授权文本** | 未确认 | 未确认 | 未确认 | 发行前需定 EULA / 最终用户许可；代码是否开源、是否允许反编译要写清 |
| D-19 | `THIRD_PARTY_LICENSES.txt` / NOTICE | 仓库内不存在 | — | — | — | — | 未确认 | 必须新建：three MIT、@manycore MIT（若随包）、Electron MIT + Chromium BSD、Noto OFL、其余构建依赖 |
| D-20 | Megascans / Fab / UE5 扫描件 | `docs/36-megascans-shopping-list.md`、`docs/35-ue5-playbook.md` | **只是采购清单 / 方案，仓库无对应资产文件** | 未确认（Fab / Quixel 许可按资产而定） | 未确认 | 未确认 | 部分确认 | 若未来把 UE / 扫描资产接进发行包，逐件登记 Fab 许可；当前不要对外称「已使用 Megascans」 |

**代码小结**：`three` / `vite` / `esbuild` 的 MIT 类型有 lock 证据；`@manycore` 在 `package-lock.json` 里也标了 MIT，但**仓库没有条款文本，P-04 仍写「未确认」**，需要统一口径。`electron` / `electron-builder` 根本没进 lock，桌面版依赖清单不完整，是上架前的实际缺口。

---

## 5. 未确认项汇总与风险清单

### 5.1 未确认 33 项分布

| 类别 | 未确认项 | 具体 |
|---|---:|---|
| 音频 | 19 | A-01～A-10（10 首 BGM / 心渊曲）、A-12～A-20（2 个整段旁白 + 6 个分句 + 视频内音轨） |
| AI 生成图 / 资产 | 10 | I-01～I-10（2D 六组 + 3D 三组 + 视频一组） |
| 代码与素材 | 4 | D-13（Python 工具链）、D-14（生成平台条款）、D-18（项目 LICENSE）、D-19（第三方声明） |
| 字体 | 0 | F-01 许可类型已知，仅缺 OFL 文本 / 字体文件，记「部分确认」 |
| **合计** | **33** | — |

### 5.2 风险清单（高 → 低）

| # | 等级 | 风险 | 证据 | 后果 | 修复动作 |
|---|---|---|---|---|---|
| R1 | **高** | 8 首主曲库 + 2 首心渊曲来源 / 商用授权未确认；`bgm-6` 连 `JOBS` 映射都没有 | `scripts/make-bgm-library.py:9-25`；`src/bgm.js:16-19`；`src/abyss/audio.js:103-104`；`P-06 §8` | 版权投诉 / 下架 / 索赔；商店审核问询 | 逐首补剪映会员商用条款 + 购买 / 导出记录；`bgm-6` 单独查明；补不到一律替换为可商用曲库 |
| R2 | **高** | AI 图 / 视频去水印 + 无生成记录 | `docs/24-report.md:85`（OpenCV inpaint）；`docs/12-intro-video.md:18-33`（裁切 / 逐帧遮水印）；`scripts/clean-video.py` | 违反生成平台条款；被举报后商店下架；无法举证 | 先读豆包 / 即梦条款；不合规则重生成或购买无水印商用授权；**保留原始带水印母版**；逐张 / 逐段补生成记录 |
| R3 | **高** | 45 个 GLB 路径来源不清，含 20 个 `textured (n).glb`（仅记「从 Downloads 下的一批」）与 9 个心渊 GLB（无生成脚本 / 文档） | `docs/34-asset-inventory.md:1-40`；`src/abyss/assets.js:8-16`；`src/backhill/`、`src/secret-realm/` | 权属不清；再分发风险；无法回答 Steam 的 AI 3D 披露 | 逐件登记工具 / 账号 / 批次 / taskId；补不到就替换；技术演示页（`walk.html` / `viewer.html`）建议不进发行包 |
| R4 | **高** | 旁白 TTS 音色商用条款未确认；代码找 `-full`，脚本产出 `-1..3`，线上可能实际走系统语音 | `src/pano.js:1879,1891`；`scripts/make-narration.py:10-20`；`P-06 §4.2` | 不能对外称「有配音」；音色随 OS 变；TTS 商用风险 | 确认 edge-tts / Azure 实际服务与音色条款；统一 `-full` 或分句播放；重新生成后逐句试听；保存账号与条款快照 |
| R5 | **高** | 发行素材实体与凭证不在仓库：无法核验文件、时长、打包内容；无 `asset-receipts/` | `README.md:84`；`git ls-files` 无 `public/` / `assets/` / `dist/`；仓库无授权台账目录 | 「100% 台账」只能到代码引用层；审核 / 维权时无法举证 | 在完整工作区建 `docs/packaging/asset-receipts/`（不入公开镜像），按本台账挂凭证；发行包生成 `ASSET_MANIFEST`（路径 / 大小 / sha256 / 来源 / 许可） |
| R6 | **中** | 第三方声明缺失：`THIRD_PARTY_LICENSES.txt` 不存在；three MIT、@manycore MIT、Electron / Chromium、Noto OFL 都未随包 | 仓库无 `LICENSE` / `NOTICE`；`package-lock.json` 仅有 license 元数据 | MIT / OFL / BSD 声明义务未履行；桌面版审核风险 | 生成 `THIRD_PARTY_LICENSES.txt`；桌面版另附 Electron / Chromium 声明；发源码时附构建依赖许可 |
| R7 | **中** | Steam AI 披露尚未落到商店页 / 内容调查 | `P-02` 只有草案；仓库无已提交的披露表单 | 商店页被退回 / 审核问询 | 按 Steam 内容调查填「预生成 AI」；商店页加 AI 披露区块；文案与 P-02 / P-04 逐字一致；明确「运行时不调用 AI」 |
| R8 | **中** | 字体 OFL 文本与字体文件不在仓库；README 写了 `assets/fonts/LICENSE-NotoSerifSC.txt` 但该路径在快照不存在 | `src/fonts.js:1-12`；`README.md:165`；`shijing.html:11-14` | OFL 声明保留义务未履行；无法证明子集来源 | 把字体 + OFL 全文放进 `dist/` 与安装目录；仓库补 `assets/fonts/LICENSE-NotoSerifSC.txt`；记录子集化脚本 / 参数 |
| R9 | **中** | 项目自身无 LICENSE / EULA；`package-lock.json` 与 `package.json` 不同步（lock 根版本 0.1.0、无 electron / electron-builder） | 根目录无 LICENSE；`package-lock.json` 根 `version: 0.1.0`；`package.json:43-44` | 发行授权范围不清；桌面依赖无法复现 | 定 EULA / 隐私政策；重新生成 lock（在完整工作区 `npm install` 后提交）；把 Electron / electron-builder 锁进 lock |
| R10 | **低** | 未发现非遗素材直接使用；但 AI 提示词含佛龛 / 经幡 / 古琴等文化母题，来源未逐项说明 | 全仓库 `非遗` 0 处；`docs/33-plaza-asset-prompts.md:64-69` 等 | 若外宣称「非遗」或与具体传承人作品高度相似，可能被质疑 | 不主动宣称「非遗」；如要使用，补来源 / 授权 / 传承人署名；对 AI 输出做相似性抽查 |

---

## 6. 上线前必须补齐清单（按风险从高到低）

| 顺序 | 优先级 | 要补什么 | 具体动作 | 建议负责人 |
|---:|---|---|---|---|
| 1 | P0 | BGM / 心渊曲授权 | 8 首主曲库 + 2 首心渊曲逐首定来源；`bgm-6` 单独查；补不到就替换；产出 `asset-receipts/audio.md` | lead + 音频 |
| 2 | P0 | AI 图 / 视频合规 | 读豆包 / 即梦条款；确认去水印是否允许；不合规则重生成 / 购买授权；保留原始带水印母版；逐张登记生成记录 | lead + 法务 / 美术 |
| 3 | P0 | 3D GLB 凭证 | 45 个路径逐件登记；20 个 `textured (n).glb` 与 9 个心渊 GLB 优先；补不到就替换；决定 `walk.html` / `viewer.html` 是否进包 | lead + 3D |
| 4 | P0 | 旁白 TTS | 确认 edge-tts / Azure 服务与音色条款；统一 `-full` 或分句；重新生成并试听 6 句；保存账号 / 条款快照 | lead + 音频 |
| 5 | P0 | 素材凭证与 manifest | 建 `asset-receipts/`；生成 `ASSET_MANIFEST`（路径 / 大小 / sha256 / 来源 / 许可 / 试听记录）；发行包内附 | lead + 包装 |
| 6 | P0 | 第三方声明 | 生成 `THIRD_PARTY_LICENSES.txt`：three MIT、@manycore MIT（若随包）、Electron MIT / Chromium BSD、Noto OFL、构建依赖；桌面版另附 | lead + 工程 |
| 7 | P0 | Steam AI 披露 | 填内容调查「预生成 AI」；商店页加 AI 披露区块；与 P-02 / P-04 对齐；明确无实时 AI、无真人配音 / 无声音克隆 | 包装 + lead |
| 8 | P1 | 字体 OFL | 字体文件 + OFL 全文进 `dist/` 与安装目录；仓库补许可文本；记录子集化参数 | 工程 |
| 9 | P1 | 项目 LICENSE / EULA | 定授权范围、禁止反编译 / 再分发素材、第三方组件声明、AI 披露、隐私政策 | lead + 法务 |
| 10 | P1 | 全量试听 | 19 个音频文件逐个试听；记录时长、响度、循环接缝、是否与旁白叠音 | 音频 + QA |
| 11 | P2 | 非遗 / 扫描件 / 图标 | 保留「未使用非遗」的检索记录；若未来接入 Megascans / Fab，逐件登记；图标已确认无第三方库 | 包装 |

---

## 7. 不能对外宣称「已授权」的项

### 7.1 绝对不能说

- 「全部美术 / 音频 / 视频素材已获商用授权」——**不成立**：2D 六组、3D 三组、视频一组、BGM 10 首、旁白 6 句均未确认。
- 「BGM 已清理版权 / 可商用」——**不成立**：主曲库来自剪映导出，`bgm-6` 来源缺失，心渊两首来源未注明。
- 「AI 图片 / 视频版权已清」——**不成立**：无生成记录、无平台商用条款、存在去水印事实。
- 「3D 资产均为原创 / 已授权」——**不成立**：Aholo 条款未归档，20 个 `textured (n).glb` 仅记「从 Downloads 下的一批」，心渊 9 个 GLB 无来源。
- 「旁白由真人配音」——**不能宣称**：现有代码与脚本只支持 TTS / 系统语音；素材文件不在仓库，是否另有人工录制版本待试听确认。
- 「字体已合规随包」——**不能宣称**：OFL 文本与字体文件都不在仓库快照；发行包是否已附未验证。
- 「@manycore SDK 可自由再分发」——**不成立**：lock 标 MIT，但仓库无条款文本，`aholo-viewer` 还会在技术演示页运行期加载。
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
| 2 | P-04 记 NPC 立绘 33 张 | `src/npc_pool.js` 登记 **85 个文件名 / 88 个岗位**；P-04 的 33 可能是「实际已出图数」 | 区分「代码登记数」与「实际文件数」；发行前以 `ASSET_MANIFEST` 为准 |
| 3 | P-04 记 `intro-amb`「未注明（疑合成或素材库）」 | `scripts/make-ambient.py` 明确为 numpy 合成，64 秒循环 | 改为「自有合成」，风险降为低 |
| 4 | P-04 记 TTS 支持硅基流动 / 火山 / Azure 三选一 | `scripts/make-narration.py` 实际用 `edge-tts` + `zh-CN-YunjianNeural`；`src/pano.js` 找 `-full`，脚本产出 `-1..3` | 统一服务 / 音色 / 命名；P-04 / P-06 改写 |
| 5 | P-04 记 `@manycore/aholo-*` 许可「未确认」 | `package-lock.json` 对 5 个包均标 **MIT**（含传递 `aholo-sdk-core`） | 口径改为「lock 标 MIT，但仓库无条款文本；随包需附 MIT 声明」 |
| 6 | P-06 的部分行号（如 `setMode` 359） | HEAD `src/bgm.js:544`；设置文案在 `src/scenes.js:7449-7450` | 文档行号需按 HEAD 更新；本文以 HEAD 为准 |
| 7 | P-04 认为 `walk.html` / `viewer.html` 可能运行期加载 viewer | 确认 `src/walk.js:25`、`src/viewer-test.js:13` import `@manycore/aholo-viewer` | 建议技术演示页不进发行包；若进，必须附 MIT 声明并确认条款 |
| 8 | README 称「仓库不含素材」 | `git ls-files` 证实：无 `public/` / `assets/` / `dist/`，106 个二进制全是 docs | 保持该说明；同时把「素材台账在完整工作区」写进 README 授权段 |

---

## 9. 证据索引

### 9.1 字体

- [src/fonts.js](../../src/fonts.js) — `Lingxu Serif` 注入、`assets/fonts/NotoSerifSC-subset.woff2` 路径、OFL 注释。
- [shijing.html](../../shijing.html#L11-L14) — 页面内 `@font-face`。
- [src/style.css](../../src/style.css#L13-L14) — `--serif` / `--sans` 字体栈。
- [scenes.html](../../scenes.html#L108) / [panorama.html](../../panorama.html#L16-L17) / [src/jindeng/template.html](../../src/jindeng/template.html#L18) — 系统字体栈。

### 9.2 音频

- [src/bgm.js](../../src/bgm.js#L16-L19) — 曲库目录、6 首日常 + battle + ending。
- [scripts/make-bgm-library.py](../../scripts/make-bgm-library.py#L9-L25) — 剪映源文件映射（7 项，无 `bgm-6`）。
- [scripts/make-narration.py](../../scripts/make-narration.py#L1-L20) — edge-tts / `zh-CN-YunjianNeural`。
- [scripts/make-ambient.py](../../scripts/make-ambient.py#L1-L8) — 64 秒合成环境音。
- [src/pano.js](../../src/pano.js#L1799) / [src/pano.js](../../src/pano.js#L1879-L1891) — 环境音、`-full` 旁白。
- [src/abyss/audio.js](../../src/abyss/audio.js#L103-L104) — 心渊两首。
- [src/scenes.js](../../src/scenes.js#L7449-L7450) — 设置文案「斗法换战斗曲」「系统语音」。

### 9.3 AI 图 / 3D / 视频

- [src/scenes.js](../../src/scenes.js#L1322-L1351) — 28 张 CG 清单。
- [src/npc_pool.js](../../src/npc_pool.js) — 85 个 NPC 文件名 / 88 个岗位。
- [src/realm_content.js](../../src/realm_content.js#L18) / [src/realm_content.js](../../src/realm_content.js#L81) — BEASTS / ELITES。
- [src/abyss/assets.js](../../src/abyss/assets.js#L8-L16) — 9 个心渊 GLB。
- [docs/34-asset-inventory.md](../34-asset-inventory.md#L1-L40) — 20 个 `textured (n).glb` 批次。
- [docs/24-report.md](../24-report.md#L65-L85) — Aholo taskId / worldId、豆包出图、OpenCV 去水印。
- [docs/12-intro-video.md](../12-intro-video.md#L18-L33) — 视频水印裁切 / 逐帧遮水印。
- [src/gallery-data.js](../../src/gallery-data.js#L1-L3) — 66 项实机截图。

### 9.4 代码 / 许可

- [package.json](../../package.json#L35-L46) — 9 个直接依赖。
- [package-lock.json](../../package-lock.json) — license 元数据；lock 根版本 `0.1.0`、无 electron / electron-builder。
- [scripts/.vendor/blake3/LICENSE](../../scripts/.vendor/blake3/LICENSE) — MIT（Connor Peet）。
- [README.md](../../README.md#L163-L168) — 授权与致谢段；[README.md](../../README.md#L84) — 仓库不含素材。
- [P-04](./P-04-assets-ai-legal.md#L43-L68) — 旧字体 / 音频 / 依赖台账。
- [P-06](./P-06-audio-voice.md#L207-L250) — 音频授权台账与 P0 缺口。
- 外部依据：[Steamworks 内容调查（简体中文）](https://partner.steamgames.com/doc/gettingstarted/contentsurvey?l=schinese) — 生成式 AI 的预生成 / 实时生成披露要求。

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

---

*A-21 完 · 2026-12-16 · 只读审计，未改源码。*
