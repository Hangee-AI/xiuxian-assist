# REPORT_P-23 · 预告片 / 短视频终版（实机录屏分镜）

- 卡：P-23 ｜ 轨：P（包装） ｜ 提交：`deliver/P-23`（基于 `origin/main` **`121f633`**，比派单基线 `6260ed4` 新，按派单 §0「以最新为准」记录）
- 交付文件（仅此 2 个，均为文档）：
  - [docs/packaging/P-23-trailer-final.md](../packaging/P-23-trailer-final.md)（终版分镜 + 拍摄状态表）
  - [docs/handoff/REPORT_P-23.md](REPORT_P-23.md)（本文件）
- 性质：**只写文档**。未改 `src/` 与任何热文件，未跑 `build-*` / `vite` / `release-check` / `publish.sh`，未部署、未 push。
- 当前状态：**文件定稿；全部实机录屏 PENDING（仓库内 0 个视频文件）**，没有把未拍的镜头写成已拍。

---

## 1. 完成内容（逐条对卡面）

| 卡面要求 | 交付位置 | 状态 |
|---|---|---|
| 60–90s 预告片分镜（镜头/时长/画面/字幕） | P-23 §2 主剪 **78 秒 / 12 镜**，含时间码、时长、画面、字幕、实机来源、拍摄状态；时长合计 78s | 已定稿 |
| 标清每个镜头的实机来源与拍摄状态 | P-23 §2 逐镜「实机来源（页面 / 入口 / 存档条件）」+「拍摄状态」；§3 状态汇总与存档 S1–S5；§6 补拍清单 | 已定稿；**12/12 PENDING** |
| **只用实机录屏，不用 AI 渲染冒充** | P-23 §1 明确实机/禁止清单：只用 `/`、`/scenes`、`/panorama?pano=gate&nointro=1`；禁用 AI 开场视频、AI 渲染、UE5/3DGS/风回原、`?cg=`/`?npc=` 验收页 | 已写入剪辑单 |
| 现在拿不到的标 PENDING，不许写成已拍 | 主剪 12/12 镜、短视频 19/19 镜状态格全部 `**PENDING**`；既有 7 张实机截图只标「参考静帧（非录屏）」 | 已核对 |
| 短视频 3 条（15s / 30s / 60s）选题 | P-23 §4：15s《你只有一辈子》（竖屏钩子）、30s《一包炭，十二年后回来》（`ch1_coal`→`coal` 实机单链）、60s《一世的账本》（横屏完整循环）；分镜求和 15/30/60s | 已定稿；**19 镜全 PENDING** |
| AI 披露与 P-02 一致 | P-23 §5.3 逐字引用 [P-02 Q7](../packaging/P-02-steam-page.md)；P-04 §2 分条写法同事实项；已脚本比对通过 | 通过 |
| 不写不成立的话 | 片尾角标固定 `简体中文 · 单人 · 离线`；不写日期/价格/平台/发行商；不宣称 G-01 等尚未合入的新系统；不用「开放世界/联机/多语言」作正面宣称 | 通过 |
| 不碰源码与热文件 | 提交后 `git diff --stat origin/main..deliver/P-23` 仅 2 个 docs 文件 | 通过 |

### 1.1 主剪 12 镜概要（详表见 P-23 §2）

| # | 时间 | 内容 | 实机来源 | 状态 |
|---:|---|---|---|---|
| 1 | 0:00–0:04 | 标题主菜单（跳过 AI 开场视频） | `/` | PENDING |
| 2 | 0:04–0:10 | 山门全景环视 | `/panorama?pano=gate&nointro=1` | PENDING |
| 3 | 0:10–0:16 | 宗门舆图 13 处去处 | `/scenes?scene=map` | PENDING |
| 4 | 0:16–0:24 | 事件卡 + 代价 chip + 选择 | `/scenes`（首局/带代价卡） | PENDING |
| 5 | 0:24–0:31 | 因果账落账（有账目） | `/scenes?panel=ledger`（有账存档） | PENDING |
| 6 | 0:31–0:38 | 到期回响卡（例：一包炭） | `/scenes` 到期卡（31 岁存档） | PENDING |
| 7 | 0:38–0:46 | 丹/剑/符三连实机操作 | `?scene=alchemy/sword/fu` | PENDING |
| 8 | 0:46–0:55 | 渡劫三问（三屏） | `/scenes?panel=tribulation` | PENDING |
| 9 | 0:55–1:01 | 引雷 → 大限/雷散判词 | 同上 → 大限页 | PENDING |
| 10 | 1:01–1:07 | 图鉴·结局 12 格 | `/scenes?panel=codex` | PENDING |
| 11 | 1:07–1:15 | 再开一世 / 命簿尚白 / 启航 | `/` → `/scenes?first=1` | PENDING |
| 12 | 1:15–1:18 | 标题页实机定格 + 片名叠字 | `/` | PENDING |

---

## 2. 改前 → 改后（P-03 / P-12 前稿 → P-23 终版）

| 项 | 前稿（P-03 / P-12） | P-23 终版 |
|---|---|---|
| 主片长度 | P-03 78s（含需制作字卡/CG 混用）/ P-12 75s | **78s**（60–90s 内），12 镜 |
| 画面来源 | 含 AI 过场视频（`intro-a/b.mp4`）、现有 CG 单帧、立绘静帧、需制作字卡 | **全部实机录屏**；片尾仅实机标题页 + 后期字幕叠层；山门显式 `&nointro=1` 跳 AI 开场视频 |
| 拍摄状态 | 未逐镜标状态 | 每镜标「实机来源 + 拍摄状态」；**12/12 PENDING**，7 张旧截图仅作参考静帧 |
| 旁白 | P-12 75s 旁白稿 + TTS 建议 | 默认**无旁白**（字幕 + 实机合成 SFX）；旁白/TTS 待 lead 定（P-04 R3） |
| 音频 | 未区分 BGM 授权 | 明确游戏 BGM 在 P-04 R1 未结前静音/剪除，仅留 WebAudio SFX；配乐 PENDING |
| 短视频 | 无（P-12 有 30s/15s 简表） | 3 条完整分镜：**15s / 30s / 60s**，共 19 镜，全 PENDING |
| AI 披露 | P-03/P-12 提「按 P-02」但未落文 | 逐字引用 P-02 Q7；标注 P-04 §2 同事实项；脚本比对 0 差异 |
| 事实基线 | P-03 0.1.0/0.2.0 画面 | 0.2.1 实机；不宣称未合入的 G/H/I 轨新系统 |
| 文档相对链接 | — | 32 处相对链接，**0 缺失**；7 张引用静帧均存在 |

指标：主剪 12 镜 / 78s；短视频 3 条 / 19 镜 / 15+30+60s；PENDING 状态格 12/12 + 19/19；视频文件 0；引用静帧 7/7 存在；相对链接 32/0 缺失；AI 披露比对通过。

---

## 3. 自检原始输出

### 3.1 文档完整性 / 口径（`node /tmp/check-p23.mjs`）

```text
== P-23 self-check ==
main rows: 12 | main sum(s): 78 | columns OK: true
main PENDING status cells: 12 / 12
short rows: 19 | sums 15/30/60: 15 / 30 / 60
short PENDING status cells: 19 / 19
subtitle >14 chars: 0
relative links: 32 | unique images: 7 | missing: 0
online links: 0
AI disclosure matches P-02 Q7 (normalized): true | P-04 §2 fact clauses present: true
P-23 AI quote len: 286 | P-02: 286 | P-04 missing facts: none
video files in repo: 0
forbidden positive-claim lines: 0
```

- `main rows: 12 | main sum(s): 78`：主剪 12 镜，`时长` 列求和 78s；表头 7 列齐全（`columns OK: true`）。
- `short rows: 19 | sums 15/30/60: 15 / 30 / 60`：3 条短视频 5+6+8=19 镜，各自求和 15/30/60s。
- `main PENDING status cells: 12 / 12`、`short PENDING status cells: 19 / 19`：无任何镜头状态写成已拍。
- `relative links: 32 ... missing: 0`：P-23 内 32 处相对链接全部解析到存在文件；7 张唯一图片均存在（见 §4）。
- `AI disclosure matches P-02 Q7 (normalized): true`：去 `**` 后与 P-02 Q7 逐字一致（286 字符）；P-04 §2 的 10 个事实子句均能找到（P-04 为分条写法）。
- `video files in repo: 0`：全仓库检索 `.mp4/.webm/.mov/.gif` 为 0 → 全部录屏 PENDING 的依据。
- `forbidden positive-claim lines: 0`：开放世界/联机/多语言/发行商/发售日期等词只出现在“禁止/不写”语境；无正面宣称。
- `node --check`：**不适用**（本卡只改 Markdown，无 JS 改动），跳过。
- 线上可达性（2026-12-16 实测，供拍摄参考）：`/`、`/scenes`、`/panorama`、`/shijing`、`/backhill`、`/dungeon`、`/abyss` 均 HTTP 200。

### 3.2 复跑命令

```bash
# 改动范围（应只有 2 个 md）
git -C /workspace/repo diff --stat origin/main..deliver/P-23
# 查看文件
git -C /workspace/repo show deliver/P-23:docs/packaging/P-23-trailer-final.md | sed -n '1,120p'
```

自检脚本为临时文件（未入库，避免增加卡外文件）；关键逻辑与结果见 §3.1。可按下面最小命令复核核心口径：

```bash
# 1) 主剪/短视频时长与 PENDING 状态（表格行）
grep -nE '^\| [0-9]+ \| [0-9]+:[0-9]+–' docs/packaging/P-23-trailer-final.md | wc -l
# 2) 视频文件数（应为 0）
find . -path ./.git -prune -o -type f \( -iname '*.mp4' -o -iname '*.webm' -o -iname '*.mov' -o -iname '*.gif' \) -print | wc -l
# 3) 相对链接存在性可用任意 Markdown link checker 复跑；本次为 32/32 存在
```

---

## 4. 引用素材存在 / PENDING 清单

### 4.1 已存在（仅参考静帧，不等于录屏）

| 文件（相对仓库根） | 状态 |
|---|---|
| `docs/handoff/artifacts/K-04/1280x800-01-title.jpg` | 存在（旧版标题页参考） |
| `docs/handoff/artifacts/K-04/1280x800-03-first-card.jpg` | 存在（旧版首局卡参考） |
| `docs/handoff/artifacts/K-10/K10-1024x768-1-map.png` | 存在（舆图参考） |
| `docs/review/ui2/k17-ledger.png` | 存在（因果面板参考） |
| `docs/review/F-02/ending-1440x900.png` | 存在（大限页参考） |
| `docs/handoff/artifacts/K-07/endings-1280x800.png` | 存在（图鉴结局 12 格参考） |
| `docs/handoff/artifacts/K-09/archive-prev-1280x800.png` | 存在（命簿/存档页参考） |

### 4.2 PENDING（仓库内不存在，需实机录制）

| PENDING 项 | 对应镜头 | 说明 |
|---|---|---|
| 标题主菜单录屏 | 主 1/12；短 15-1/5、30-1/6、60-1/8 | 跳过 AI 开场视频，只录主菜单 |
| 山门全景环视录屏 | 主 2；短 60-2 | `/panorama?pano=gate&nointro=1` |
| 舆图录屏 | 主 3；短 60-2 | `/scenes?scene=map` |
| 事件卡（带代价 chip）录屏 | 主 4；短 15-2、30-2、60-3 | 首局或带代价选项卡 |
| 因果账（有账目）录屏 | 主 5；短 30-3、60-3 | 需 S2 存档 |
| 到期回响卡录屏 | 主 6；短 15-3、30-4/5、60-4 | 例：19 岁炭→31 岁「一包炭」 |
| 炼丹/拔剑/画符操作录屏 | 主 7 | 需药/骨材料 |
| 渡劫三问三屏录屏 | 主 8；短 60-5 | 需 S3（4 处 + 道行 ≥150） |
| 引雷 → 大限/雷散页录屏 | 主 9；短 15-4、60-6 | 实际掷骰结果，不伪造 |
| 图鉴·结局 12 格录屏 | 主 10；短 60-7 | 真实解锁进度（不伪造 12/12） |
| 标题页「此簿尚白/启航」/命簿录屏 | 主 11；短 60-7 | 需 S1 或已有世存档 |
| 五条成片与字幕文件（78s + 15/30/60s + .srt/.txt） | 全部 | **未剪辑、未配音、未配乐，全部 PENDING** |

---

## 5. 与谁有依赖 / 待 lead 定事项

| 依赖 / 待定 | 需要谁 | 说明 |
|---|---|---|
| 录屏执行与 S2–S4 存档 | lead / 录制人 | 仓库内 0 视频；需线上 0.2.1 或指定构建 + 演示存档（或正常游玩推进） |
| 主剪长度 78s / 是否 60s 或 90s | lead | 本文件按 78s 终版；60s/90s 裁法见 P-23 §9 |
| BGM 授权（P-04 R1）与成片配乐 | lead | 默认静音游戏 BGM、只留 WebAudio SFX；是否用免版税轨待定 |
| 旁白（真人 / 已商用 TTS，P-04 R3） | lead | 默认无旁白；TTS 未确认商用前不默认用 |
| 短视频平台/画幅（15/30 竖屏、60 横屏） | lead | 若主投 B 站可全改 16:9 |
| 图鉴 12/12 解锁档 | lead / 录制人 | 没有就按真实解锁状态拍，不伪造 |
| 若录制时 0.2.1 已被 0.4.0 新 UI/新玩法覆盖 | lead | 需按新界面重核对重录，不混剪两版 UI；不在本片偷跑 G-01 等未合入内容 |

---

## 6. 未做的事 / 已知残留

- **未录屏、未剪辑、未生成成片/字幕文件**：全部 PENDING（卡面只要求文档；且本沙箱无录制/素材）。
- **未使用任何 AI 渲染素材**：这是主动遵守；同时已在 §5.3 保留 P-02 Q7 的完整 AI 披露口径，未因“实机录屏”删改披露。
- **未改源码 / 热文件**；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署、未 push。
- **P-03/P-12 未被删除**：保留为历史前稿；本文件声明替代其镜头表，lead 合入时可按需在 P-03/P-12 头部加指针（不在本卡范围）。
- 参考静帧里标题页/首卡为旧版（v0.1.0 画面），已明确标「须按 0.2.1 重录」；未把它当 0.2.1 成片素材。

---

## 7. 交付与 bundle

- 分支：`deliver/P-23`（基于 `origin/main` `121f633`）
- 文件：`docs/packaging/P-23-trailer-final.md`、`docs/handoff/REPORT_P-23.md`
- 共享盘 bundle 路径 / head SHA / sha256 见同目录 `BUNDLE.txt`（由交付流程写入）：
  `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-23/`
