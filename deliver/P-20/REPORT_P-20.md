# REPORT_P-20 · 商店素材 v1（胶囊 / 截图清单 / 实机脚本 / 短长描述 / 标签 / 定价 / AI 披露）

- 卡：W4 第四轮 **P-20**（`docs/handoff/TASKS_WAVE4.md` §2.4） ｜ 轨：P（包装 / 资产）
- 分支：`deliver/P-20`
- 基线：`origin/main` @ `dc8745d`（2026-12-16 `git fetch origin && git reset --hard origin/main`）
- 性质：**只写文档 + 可执行截取脚本 / 清单 / 配文模板；不出图、不构建、不发布、不 push。**
- 交付文件（仓库内）：
  - `docs/packaging/P-20-store-assets-v1.md`（主交付）
  - `docs/handoff/REPORT_P-20.md`（本文件）
  - `deliver/P-20/P-20-store-assets-v1.md`（主文档副本）
  - `deliver/P-20/REPORT_P-20.md`（本报告副本）
  - `deliver/P-20/scripts/capture-store-shots.mjs`（实机截取脚本）
  - `deliver/P-20/store/capture-manifest.json`（8 主 + 4 备选镜头清单）
  - `deliver/P-20/store/captions.txt`（配文 / 来源 / 状态模板，全部 PENDING）
- 未改 `src/`、`*.html`、`README.md`、其它 `docs/packaging/*.md`；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署、未 push。

---

## 0. 三行结论

1. **文字部分已备**：短描述（97 字，逐字 P-02/P-25）、长描述初稿（数字按 P-25/P-26 当前实测）、18 个标签 + 首屏 8 个、定价建议（P-05 方案 A + 来源/日期）、AI 披露（短索引 + 逐字全文）全部落在 `P-20-store-assets-v1.md`。
2. **图像部分全部 PENDING**：仓库快照无 `assets/`、`public/`（实测无这两个目录），H-02 核心 UI / H-03 场景 keyart / H-04 立绘未合入；7 个官方尺寸胶囊/库资产、8 张 1920×1080 主截图、2+ 备选图均未出图，已给规格、安全区、构图、配文、验收与拍摄脚本。
3. **尺寸按 P-27 定死**：Main 1232×706 + Header 920×430 为两个主上传胶囊尺寸，另含 Small 462×174、Library Capsule 600×900、Hero 3840×1240、Logo 1280×720、Community Icon 184×184；616×353 / 460×215 / 231×87 等只作 QA 缩图，不作上传源。

---

## 1. 卡面 / 用户要求 → 交付位置

| 要求 | 交付位置 | 状态 |
|---|---|---|
| 与 P-27 版式/尺寸对齐（Steam 7 种官方尺寸） | P-20 §0、§1、§2.1 尺寸矩阵、§2.3 安全区草图；与 P-27 §4.1/§5 槽位 A1–A7 一一对应 | 已对齐 |
| 胶囊 2 尺寸 | P-20 §2 明确：主胶囊 1232×706 + 头图 920×430（卡面「2 尺寸」落为主上传两尺寸）；Small 462×174 及库资产 4 项按 P-27 补全，共 7 项 | 已定稿；全部 PENDING |
| 品牌色按 ART_BIBLE_v2 | P-20 §2.2 色板（20 token：bg/ink/night/xuan/text/gold/cinnabar/qing/lamp/jade/omen/danger）+ 字体 400/0.16em + 母题 + 禁止清单 | 已对齐，未新增 hex |
| 6–8 张截图清单（实机状态/文件名/尺寸/构图） | P-20 §3.1 8 张主图（顺序同 P-27 §3.1）+ §3.2 4 张备选（R1–R4）+ §3.3 采集规格 / S1–S5 存档状态；每张标 PENDING / 1920×1080 / 构图 / 配文 / P-25 映射 | 已交付；全部 PENDING |
| 实机截取脚本（从真实运行截） | P-20 §3.4 + `deliver/P-20/scripts/capture-store-shots.mjs` + `store/capture-manifest.json`；`--check` / `--verify` / `--shot` / `--base-url`；拒绝 `file://` 与 `?debug/?test/?cg/?npc`；强制 1920×1080；只读真实存档，缺档报错 | 脚本已交付；`--check`/`--verify` 通过；未对游戏实跑（无 H-02/资产） |
| 短描述初稿 | P-20 §4.1，97 字，与 P-02 §1.1 / P-25 §1.3 逐字一致 | 已备 |
| 长描述初稿 | P-20 §4.2（钩子 / 世界 / 玩法四段 / 五条特色 / 体量诚实段 / 版本说明双腿 / 路线含不做 / 内容提示）；数字改用当前实测；单世不写分钟数；旧数字不采用 | 已备（初稿） |
| 标签 | P-20 §5：全量 18 个（P-02 §3）+ 首屏 8 个（P-27 §2.3）+ 禁用标签 + 待定项 | 已备 |
| 定价建议 | P-20 §6：P-05 方案 A（EA ¥28–32 / $6.99–7.99，首周 -10%，1.0 ¥48）+ 竞品参考（标注来源与 2026-12-15 日期）+ 商店页必须 `[待定]` 占位 + F-04 重开提示 | 已备（内部参考） |
| AI 披露初稿 | P-20 §7：首屏短索引（P-27 §1.5）+ 全文逐字 P-02 Q7 / P-04 §2 / P-25 §2.4 / P-26 §4.5 + Steam 表单映射 + 措辞纪律 + 素材侧披露与 P-24 gate | 已备 |
| 文案与数字按 P-25/P-26 当前实测 | P-20 §0 实测表 + §4.2 + §9：事件 637 / 第二幕 64 / 心事 265 / 人物 44（名录 27）/ 开篇 42 + 回响 46 / 主线 4 章 54 节点 / 路线 25 / 神功 11（8+3）/ 境界 5 / 图鉴 10 类去重 190 / 后山 5 景 20 点 / 终局 12 / 成就 43 / 文本 261,185；单世时长未实测 | 已对齐（HEAD `dc8745d` 复跑一致） |
| 截图出不了图就标 PENDING + 拍摄脚本 | 所有 A1–A7 / S1–S10 / R3–R4 均标 PENDING；§3.4 给脚本与拍摄顺序 | 已交付 |
| 不虚构 / 红线 | 不写发行商、价格/发售日数字、开放世界/联机/多语言/动作战斗/全语音/已上架 Steam/已获全部商用授权；产出 `deliver/P-20` 与报告，bundle 到共享盘回路径/SHA | 已执行，见 §6 |

---

## 2. 关键取舍与口径说明

### 2.1 尺寸：卡面「胶囊 2 尺寸」与 P-27 七尺寸的关系

- P-20 卡面原写「胶囊 2 尺寸」；用户明确「版式与尺寸按 P-27（Steam 七种官方尺寸已定死）」。因此 P-20 不另立尺寸，按 P-27 §4.1/§5 落全 7 项，并把「2 尺寸」解释为主上传的两枚胶囊：**Main Capsule 1232×706** 与 **Header Capsule 920×430**；Small 462×174、Library Capsule 600×900、Library Hero 3840×1240、Library Logo 1280×720、Community Icon 184×184 一并列入 A1–A7。
- 旧口径 616×353 / 460×215 / 231×87 在 P-20 中明确为 50% QA 派生图（另有 184×69 / 120×45 / 300×450），**不是另一套上传源**，避免 Steam 审核尺寸不符。
- 胶囊/头图/库图文字只留「灵墟」字标 + 朱砂「墟」印；副标/宣传句只在 Steam 文案区，依据 Steamworks「除游戏标题外不要其他文字」与 P-27 裁决。

### 2.2 数字：P-25/P-26 当前实测 vs 旧快照

- 用户要求「文案与数字按 P-25-press-kit.md / P-26-community-devlog.md 的当前实测口径」。本卡在 HEAD `dc8745d` 复跑，结果与 P-25/P-26 一致：**637 / 265 / 44 / 42+46 / 54 / 190 / 261,185**。
- P-27 §2.3 信任条仍写 `588 / 42 / 188`，P-02 §2.5 与 P-01/README §四也为旧快照；P-20 **不采用旧数字**，只在 §0「口径冲突提醒」与 §8 验收项中作为待同步项列出（避免二次引用）；建议 lead 合入时同步 P-27 §2.3 / P-02 §2.5 / P-01 / README。
- 单世时长统一「未做本机计时实测，不写具体分钟数」。
- 图鉴按概念去重 190（三份 27 人名册共用），不写 244 条图鉴条目；后山写 5 景 20 点且只作「可玩扩展」。

### 2.3 截图：为什么全部 PENDING

- 仓库快照 `ls assets` / `ls public` 均不存在（README §五已说明只有源码树），线上可打开的 0.2.1 仍是旧 UI；P-27/P-25 明确「旧候选只作构图参考，不当终版」，H-02 核心 UI、H-03 场景 keyart、H-04 立绘尚未合入。
- 因此 8 张主图 + 4 张备选全部标 **PENDING**，并在 `deliver/P-20/store/captions.txt` 与 `capture-manifest.json` 标同一状态；不谎称素材已就绪。
- 已给可执行路径：`capture-store-shots.mjs`（Playwright/Chromium）以 1440×810 视口 + deviceScaleFactor 4/3 输出 1920×1080，读真实存档 JSON（`lingxu.save.v1`）与 H-02 实际 DOM 选择器；`--check` 校验清单结构/命名/配文长度/禁用参数，`--verify` 校验 PNG 尺寸；缺真实存档或选择器不命中即失败，不造假图。
- 当前只运行了 `--check` / `--verify`（0/12 PENDING，符合阶段），**未启动服务器、未跑构建、未实截**；H-02 后需补 manifest 的 `steps.waitFor` / click。

### 2.4 定价与市场数字

- P-05 推荐方案 A（EA ¥28–32 / $6.99–7.99，首周 -10%，1.0 涨到 ¥48 / $9.99–12.99）作为内部建议；商店页一律 `¥[待定]` / `$[待定]`，不写折扣/日期/地区（P-22 红线）。
- 竞品参考只引用 P-05 §1 的 **2026-12-15 Steam 国区快照**（山河旅探 ¥58/14,510/96%；觅长生 ¥58/27.88k/93%；暖雪 ¥58；活侠传 ¥68/17,524/63%），每条标来源与日期；不冒充 2026-12-16 新抓。
- P-05 自身已标「F-04 2026-12-16 复核后需 lead 按新体量重开定价结论」；当前文本 261,185 字（P-05 撰写时约 24 万字），但单世时长仍未实测，因此保持方案 A 默认建议并交 lead 拍板。

### 2.5 AI 披露

- 逐字采用 P-02 Q7 / P-04 §2 压缩同文（P-25 §2.4、P-26 §4.5 同）。核对发现：当前仓库 `P-02-steam-page.md` §4-Q7 **已含**「不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色」末句；P-27 §1.4/D-27-10 记录「P-02 Q7 缺该句」是旧状态，本报告记录以便 lead 复核，不改 P-27/P-02。
- 首屏短索引固定用 P-27 §1.5；完整披露放 About 末尾与 Steam AI 披露表单；不写「全部 AI 制作」「无 AI」「已获全部商用授权」；写明运行时无模型、无真人配音/无声音克隆。
- 素材侧：截图必须实机；胶囊/keyart 若 AI 辅助需去水印、无文字、无第三方 IP 并登记 P-24；P-24 §0.4 的 R1–R4、R11–R13 未结清前，对应素材不用于商店页 / press kit / 对外宣称已授权。

---

## 3. 自检输出（实际命令与结果）

### 3.1 当前 main 计数 / 资产状态（HEAD `dc8745d`）

```text
$ node -e "Promise.all([import('./src/life.js'),import('./src/data_people.js'),import('./src/codex.js'),import('./src/gallery-data.js'),import('./src/shijing/data.js'),import('./src/data_arts.js'),import('./src/data_fate.js'),import('./src/data_achievements.js')])..."
EVENTS 637
STORY 54
MINDS 265
PEOPLE 44
PEOPLE_ORDER 27
OPENERS 42
RETURNS 46
CHAPTERS 4
WAY_CARDS 25
REALMS 5
EPITAPH 20
GALLERY 66
SHIJING 5 20
ARTS 8 3
FATE_ENDINGS 5
ACHIEVEMENTS 43
CODEX_TOTAL 244
CODEX_CATS 10
$ grep -c "^    id: '" src/data_act2.js
64
$ python3（src/data_*.js 中文字符求和）
ZH 261185
$ grep '"version"' package.json
4:  "version": "0.2.1",
$ ls assets; ls public
NO assets
NO public
```

### 3.2 脚本与清单检查

```text
$ node --check deliver/P-20/scripts/capture-store-shots.mjs
（退出码 0，无输出）

$ node deliver/P-20/scripts/capture-store-shots.mjs --check
[P-20] manifest check OK: 12 shots（PENDING 12），输出 1920x1080
[P-20] manifest: /workspace/repo/deliver/P-20/store/capture-manifest.json

$ node deliver/P-20/scripts/capture-store-shots.mjs --verify
[P-20] PENDING（尚未出图，符合当前阶段）: 12 张
...
[P-20] verified 0 / 12（缺 12 张 PENDING）
（退出码 0）
```

### 3.3 文档自检

- 相对链接全部指向仓库内存在文件（`P-01/P-02/P-04/P-05/P-22`、`../../package.json`、`../../index.html`）；共享盘交付版文档（P-23/P-24/P-25/P-26/P-27、ART_BIBLE_v2）以纯文本标注「共享盘交付版，main 未合」，不做失效相对链接。
- 旧数字（588/42/188/240,121）只出现在「口径冲突提醒」与「验收不采用旧数字」语境，未进入短/长描述、标签、定价、AI 披露正文。
- 禁用词只出现在红线 / 不写 / 禁用标签语境，无事实宣称。
- 短描述实测 97 字，与 P-02 §1.1 / P-25 §1.3 逐字一致（可用 `python3` 数中文字符/长度复核）。

---

## 4. 没做什么 / 边界

- 没出任何图片：未生成/导出胶囊、头图、库资产、截图、QA 缩图；`deliver/P-20/capsules/` 与 `store/screenshots/` 未创建（只在文档中给目录约定）。
- 没运行截图脚本的 capture 模式：无 H-02/H-03/H-04 与本地服务，仓库无 `assets/`/`public/`；未跑 `build-*`/`vite`/`release-check`/`publish.sh`。
- 没提供真实存档 S1–S5（应在完整工作区导出，脚本只读不造假）；manifest 的 `steps` 选择器需 H-02 合入后按实际 DOM 补齐。
- 没改 P-27 / P-02 / P-01 / README 的旧数字；没改任何源码、其它 packaging 文档。
- 没写正式价格/折扣/发售日/地区/主体/邮箱/发行商；没写「已获全部商用授权」。
- 没做英文商店页（游戏仅简中；英文只用于媒体参考，见 P-25）。

---

## 5. 交付与 bundle

- 分支：`deliver/P-20`（基于 `origin/main` `dc8745d`）
- 共享盘目录：`/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-20/`
- bundle：`/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-20/P-20.bundle`（thin bundle，需要本地已有 base `dc8745d`）
- bundle ref：`refs/heads/deliver/P-20`
- copies：主文档 / 报告 / 脚本 / manifest / captions
- **bundle SHA / 大小 / 文件清单见同目录 `BUNDLE.txt`**（bundle 不能包含自身 sha，故由共享盘 `BUNDLE.txt` 给出最终值；交付回复同步回路径与 SHA）。
- 推送：公开镜像只读且本环境无 GitHub 凭据，不 push；交付走共享盘 bundle。

---

## 6. 待 lead 定

1. **H-02/H-03/H-04 合入与完整工作区素材**（所有图像 PENDING 的根阻塞）；谁提供 `keyart_master_2560x1440.png` 与 H-04 人物新图。
2. **P-24 授权 gate**：R1–R4、R11–R13 未结清前，胶囊/截图是否可进商店页 / press kit；AI 辅助 keyart 的来源与条款归档。
3. **Keyart 主选**：概念 A 墟门石阶 / B 命簿红线 / C 雷台三问（默认 A，B 备 Library，C 留预告片尾）。
4. **真实存档 S1–S5**：由谁在完整工作区导出、谁执行 8 张实机截取；第 7 位用人物还是 R1 测灵根。
5. **EA vs 1.0 直发**：长描述版本说明选哪套；商店页默认只写「即将推出」。
6. **价格 / 折扣 / 发售日 / 地区 / 主体 / 邮箱**：全部 `[待定]`；P-05 方案 A 是否采纳或按新体量重开。
7. **旧数字同步**：P-27 §2.3（588/42/188）、P-02 §2.5、P-01 §1、README §四 同步为 637/265/44/190/261,185。
8. **标签** `哲理` / `国产` 是否替换为 `低容错` / `情感`（P-02 §10-4）。
9. **后山秘境** 是否进商店可选图（默认不进前 8，只备选且标「可玩扩展」）。
10. **商店页外链** 是否放网页试玩 / 官网（默认不放，P-22/P-27 同）。

---

## 7. 风险与限制

- **素材未就绪**：文档可直接审，但 8 张截图与 7 个官方尺寸图未出；在 H-02/H-03/H-04 合入并重截前不得宣称商店素材 v1 已完成上传。
- **P-24 授权风险**：现有 AI 图/视频/音频/3D 多数条款未确认（P-24 §0.4）；在结清前不要把对应素材用于商店页或对外称已授权，胶囊优先用 H-03 新 keyart 并补台账。
- **脚本未实跑**：`capture-store-shots.mjs` 仅过语法与清单校验；H-02 合入后需按真实 DOM 补 manifest 选择器，并在截图机装 Playwright/Chromium 后才能产图。
- **P-27/P-02/README 数字不一致**：本卡只写 P-20，未改旧文档；若直接拿 P-27 信任条对照会出现 588/42/188 与 637/44/190 并存，需 lead 同步。
- **单世时长未实测**：长描述与定价建议都不能拿分钟数/时长做卖点；P-05 定价结论需 lead 按新体量重开。
