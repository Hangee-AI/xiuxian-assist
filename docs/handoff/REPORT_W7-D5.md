# REPORT_W7-D5 · 破境试炼演出（可复用演出层）

- **碰热文件：是**（`src/scenes.js`、`scenes.html`、`src/main.js`；均已在文件顶部加 `W7-D5 标注段`；另改 `src/settings.js`、新增 `src/break-cine.js`、`scripts/test-breaking-cine.mjs`、证据目录）
- 日期：2026-12-19（Asia/Shanghai）
- 分支：`deliver/W7-D5`
- 基线：`lingxu/integration` @ `2d1fa4f`
- 依据：`main @ b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` **D5 卡面** + `RULINGS_2026-12-18.md`（含 R-18-08）
- 边界：只做 D5；未依赖/未改 `deliver/W7-D1`、`deliver/W7-D3`；未改 `src/life.js`、破境判定、路由、存档 key、版本号；未推 `main`/`integration`、未 force；未提交 `node_modules/`、`dist/`。

---

## 1. 结论摘要

| 项 | 结果 |
|---|---|
| 三选一（稳破 80% / 以药助 / 强行） | 保留并强化展示：牌面继续明示成功率与失败代价（`test-breaking` 108/0） |
| 破境演出 | 四境四段独立编排：天地异象（云开 / 雷云 / 心魔 / 剑光）+ 人物姿态（盘坐 → 起身 / 指天 / 独立 / 凌空 / 失败跪坐）+ 文案落款（竖排落款 + 印）+ 合成音效与停顿 |
| 演出时长上限 | 硬上限 `5000ms`（`BREAK_CINE_MAX_BLOCK_MS`）；正常 4.0–4.8s，降级 3.0–3.2s；实测最大 **4799.3ms**，跳过实测 **373.5–420.0ms** |
| 不遮挡输入 | 任意时刻点一下 / 空格 / Enter / Esc 立即跳过；自动关闭时先 `pointer-events:none` 再淡出；所有模式 ≤ 5s |
| 可复用演出层 | 新增 `src/break-cine.js`：调用点只传结果与文案；时长/节拍/四境编排/降级全部在演出层，调用点无 `setTimeout`、无写死时长 |
| 闪白可关 | 设置新增「破境闪白」开关（标题页 + 游戏内命簿→设置）；`flash=false` 时不闪白；`reduceMotion` / 低画质也自动跳过闪白 |
| reduceMotion / 低画质 | 等效但克制的静态版本：信息全在（异象 / 标题 / 正文 / 结算 / 落款 / 印 / 人物姿态），无动画、无闪白、时长 3.0–3.2s；截图 + JSON 均证明可辨认 |
| 失败不清空 | 未改 `src/life.js`；失败仍损牌面所写寿元/丹/心魔，不降境界、不清空；演出只展示结果 |
| 门禁 | `test-breaking` **108 PASS / 0 FAIL**；`test-first-hour` **88 PASS / 0 FAIL / 1 WARN**；`validate-content` **ERROR 0 · WARN 2**；`check-chain` **OK**；`test-breaking-cine` **135 PASS / 0 FAIL**；`node --check` 全过 |
| 证据 | `docs/review/w7/D5/`：1440/390 截图 20 张、两视口录屏 2 段、`browser-evidence.json`、可复跑 `capture.py` |

---

## 2. 改动文件与行号

| 文件 | 行号（基线后） | 改动 |
|---|---|---|
| `src/break-cine.js`（新增，422 行） | 15 | `BREAK_CINE_MAX_BLOCK_MS = 5000` 硬上限；`BREAK_CINE_SKIPPABLE = true` |
| | 37–121 | `BREAK_CINE_SEGMENTS` 四境编排表（母题/姿态/异象/落款/印/素材/音效/时长） |
| | 123–257 | `buildBreakCinePlan()`：纯数据计划，合并设置/降级/闪白/节拍；所有 `at` 由总时长与比例算出 |
| | 259–299 | `renderHtml()`：天地异象层、人物 SVG 姿态、落款印、结算、跳过按钮 |
| | 301–422 | `playBreakthroughCine()`：挂载、逐拍、闪白、点击/键跳过、自动关闭、清理、`done` 只调一次 |
| `src/scenes.js`（热文件，顶部标注段 1–11） | 11 | 引入 `playBreakthroughCine` |
| | 9408–9410、9507 | 设置面板新增「破境闪白」行 |
| | 10107–10113 | 闪白开关点击处理（写回 `lingxu.settings.v1` 的 `flash` 字段） |
| | 11455–11459 | `playBreak()` 只清理旧飘字并委托演出层；**不再写死任何时长** |
| | 11655–11662、11680–11717 | 破境调用点补传 `realmBefore / year / mode / modeName / successPct / heartDemon / line / settings`；成功/失败都走同一演出层 |
| `scenes.html`（热文件，顶部标注段 2） | 800–976 | 新破境演出样式：四母题配色、云/雷/心魔/剑光/光柱、人物六姿态 SVG、落款与印、闪白层、跳过按钮、390 窄屏、`.restrained` 克制版 |
| `src/settings.js` | 1–3、27、108–111 | `DEFAULT_SETTINGS.flash = true`；`readSettings()` 归一化 `flash !== false`；沿用原 `SETTINGS_KEY`，不新增/不改 key |
| `src/main.js`（热文件，顶部标注段 1） | 1、419–425 | 标题页设置新增「破境闪白」开关（与游戏内共用同一设置） |
| `scripts/test-breaking-cine.mjs`（新增，127 行） | 全文 | 演出层纯 Node 验收：四境编排、3–5s 上限、降级、闪白、跳过、调用点不写死时长 |
| `docs/review/w7/D5/capture.py`（新增） | 全文 | 真实 Chromium 点击采集截图/录屏/时长度量，输出 `browser-evidence.json` |

未改：`src/life.js`、`src/data_*.js`、`src/save-keys.js`、`src/audio.js`、`package.json`、`index.html`、`scripts/test-breaking.mjs`。

---

## 3. 破境演出编排表（每个境界段）

> 四段均复用既有场景素材（`cave-v3` / `tribulation-v3` / `realm-v3` / `keyart-v3-a` / `keyart-v3-c` / `textures/cloud.jpg`），无新增图片/音频文件；音效全部走既有 `src/audio.js` 合成键。
> **可否跳过：四段全部「可」**——任意时刻点一下 / 空格 / Enter / Esc 立即关闭并归还输入；自动关闭时先 `pointer-events:none` 再淡出。

### 3.1 时长与节拍

| 境界段 | 母题（天地异象） | 成功时长 | 失败时长 | 降级时长（reduceMotion/低画质） | 音效编排（正常 / 降级） | 停顿与节拍 |
|---|---|---:|---:|---:|---|---|
| 练气→筑基 | `dawn` 云开见山 | 4000ms | 4400ms | 3000ms | 入场 `fog` → 异象 `ascend` → 落拍 `break_ok`（失败 `break_fail`）→ 题字成功 `ascend` → 落款 `seal`；降级只留 `break_ok`/`break_fail` + `seal` | 节拍比例：异象 5% → 落拍 18% → 题字 30% → 正文 46% → 结算 60% → 落款 74% → 关闭 100%；题字后到正文留 0.16 总时长停顿 |
| 筑基→金丹 | `thunder` 雷云聚顶 | 4300ms | 4700ms | 3100ms | 入场 `fog` → 异象 `trib_thunder` → 落拍 `break_ok`/`break_fail` → 题字 `ascend` → 落款 `seal`；降级同上 | 同上比例，总时长按段缩放 |
| 金丹→元婴 | `demon` 心魔叩关 | 4500ms | 4800ms | 3200ms | 入场 `fog` → 异象 `heart` → 落拍 `trib_thunder`/`break_fail` → 题字 `ascend` → 落款 `seal`；降级同上 | 同上比例，总时长按段缩放 |
| 元婴→化神 | `sword` 剑光裂云 | 4600ms | 4800ms | 3200ms | 入场 `fog` → 异象 `slash` → 落拍 `ascend`/`break_fail` → 题字 `ascend` → 落款 `seal`；降级同上 | 同上比例，总时长按段缩放 |

### 3.2 画面、姿态、字幕与落款

| 境界段 | 画面（背景 + 异象层） | 人物姿态（起始 → 落拍） | 字幕 / 正文 / 结算 | 文案落款 + 印 |
|---|---|---|---|---|
| 练气→筑基 | `cave-v3` 洞府底 + `keyart-v3-a` 云海晨光；晨光光柱、薄云、缓推 | `sit` 盘坐 → `rise` 起身（成功）/ `kneel` 跪坐（失败） | 异象字幕「天地异象 · 云开见山，晨光落阶」；kicker「出 关」/「出 关 · 未 成」；大字「筑基」/「未成」；结果正文；结算行（境界 / 寿元 / 破法 / 丹）；小字（破法 · 成算 · 第 N 年 · 心魔） | 竖排「灵墟 · 岁在{年} · 筑基初成」+ 印「筑基」；失败「此关未开」+ 印「未成」 |
| 筑基→金丹 | `tribulation-v3` 渡劫台 + `keyart-v3-c` 孤峰雷云；雷云层、双闪电、冷白天光 | `sit` → `point` 指天（成功）/ `kneel`（失败） | 异象字幕「天地异象 · 雷云聚顶，丹光冲霄」；大字「金丹」/「未成」；同结构正文/结算/小字 | 竖排「灵墟 · 岁在{年} · 金丹初结」+ 印「金丹」；失败「此关未开」+ 印「未成」 |
| 金丹→元婴 | `realm-v3` 后山井口 + `keyart-v3-c` 雷云；心魔暗红影 + 眼缝、雷云、红移天光 | `sit` → `stand` 负手独立（成功）/ `kneel`（失败）；`force` 模式额外强化心魔影 | 异象字幕「天地异象 · 心魔叩关，婴火照夜」；大字「元婴」/「未成」；同结构正文/结算/小字 | 竖排「灵墟 · 岁在{年} · 元婴出窍」+ 印「元婴」；失败「此关未开」+ 印「未成」 |
| 元婴→化神 | `keyart-v3-a` 山外云海 + `keyart-v3-c` 雷云；斜向剑光柱、剑意光带、云层 | `sit` → `ascend` 凌空御剑（成功）/ `kneel`（失败） | 异象字幕「天地异象 · 剑光裂云，神与道合」；大字「化神」/「未成」；同结构正文/结算/小字 | 竖排「灵墟 · 岁在{年} · 化神合道」+ 印「化神」；失败「此关未开」+ 印「未成」 |

> 失败段仍显示目标境界的异象/落款母题，但换冷色/红移配色、失败字幕（如「心魔未退，婴未出」）、`kneel` 姿态与「未成」印；失败结算明确写「境界 · 未动 / 寿元 −N 年 / 心魔 +1」等，不清空。

### 3.3 调用点不再写死时长

- `src/scenes.js:11455-11459` 的 `playBreak()` 仅 `clearTimeout(lifeFxTimer); lifeFxTotal = 0; return playBreakthroughCine(opts, done);`，无 `setTimeout`、无秒数常量。
- 所有时长集中在 `src/break-cine.js:37-121` 的 `BREAK_CINE_SEGMENTS[].durations` 与 `:20-35` 的节拍比例；`buildBreakCinePlan()` 统一计算 `totalMs / blockingMs / beats`，并强制 `Math.min(BREAK_CINE_MAX_BLOCK_MS, rawMs)`。
- `scripts/test-breaking-cine.mjs` 的 Ⅴ 组专门断言：调用点无 `setTimeout` / 写死时长，且委托演出层。

---

## 4. 降级路径（reduceMotion / 低画质 / 闪白关）

| 模式 | 触发 | 行为 | 证据 |
|---|---|---|---|
| 正常 | 默认 | 四层动效 + 逐拍字幕 + 闪白 + 分拍音效；4.0–4.8s | `shots/1440-1..4-*.png`、`shots/390-1..4-*.png` |
| `reduceMotion` | 设置「减少动效」开（或系统 `prefers-reduced-motion`） | 自动加 `.restrained`：背景/云/雷/心魔/剑光/人物全部静止；**信息一次给全**（异象/标题/正文/结算/落款/印/姿态全可见）；无闪白；仅 2 次轻音（落拍 + 落款）；3.0–3.2s | `shots/1440-reduced-zhuji.png`、`shots/390-reduced-zhuji.png`；JSON `reduced-zhuji` |
| 低画质 | 设置「画质 · 低」 | 与 `reduceMotion` 同一套 `.restrained` 克制版；无闪白；3.0–3.2s | `shots/1440-low-zhuji.png`、`shots/390-low-zhuji.png`；JSON `low-zhuji` |
| 闪白关 | 设置「破境闪白 · 关」（标题页/游戏内均可） | 正常动效保留，仅 `.bc-flash` `display:none`，不闪白；时长不变 | `shots/1440-flashoff-zhuji.png`、`shots/390-flashoff-zhuji.png`、`shots/*-settings-flash.png`；JSON `flashoff-zhuji` + `settingsFlashToggle` |

**降级后仍可辨认的证据（JSON 实测，两视口一致）**：
- `reduced-zhuji` / `low-zhuji`：`cls` 含 `restrained`，`data-flash="off"`，`flashEl.display="none"`；
- `title.animation="none"`、`line.animation="none"`（正常为 `bcRank` / `bcFade`）；
- `title.opacity=1`、`inscription.opacity=1`、`figure.opacity=0.72`（信息未被动画藏掉）；
- 文本完整：`title=筑基`、`omen=天地异象 · 云开见山，晨光落阶`、`line=破入筑基…`、`gains=境界练气 → 筑基 寿元80 → 140 年 破法稳破`、`inscription=灵墟 · 岁在30 · 筑基初成`、`seal=筑基`、`pose=rise`；
- 时长 2996.3–2998.4ms（≤ 5000ms），无横向溢出（`scrollW <= innerW`）。

---

## 5. 验收命令与原始结果

环境：Linux / Node v22.23.4 / npm 10.9.9；真实 Chromium（`/opt/google/chrome/chrome`）经 Python Playwright 驱动。

```text
$ node --check src/break-cine.js && node --check src/scenes.js && node --check src/settings.js && node --check src/main.js && node --check scripts/test-breaking-cine.mjs
ALL_CHECK_OK（退出码 0）

$ node scripts/test-breaking.mjs
===== 108 PASS / 0 FAIL =====
（40 世：尝试 231 · 成功 128 · 失败 103 · 终境 0/1/6/17/16；终年 197–441）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠（既有 WARN，未改）
首小时脚本化验收通过（退出码 0）

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）（退出码 0）

$ node scripts/test-breaking-cine.mjs
===== 135 PASS / 0 FAIL =====
（四境编排 / 3–5s 上限 / 降级 / 闪白 / 跳过 / 调用点不写死时长）
```

### 5.1 浏览器实测（`docs/review/w7/D5/browser-evidence.json`）

- 场景数：**18**（1440 / 390 各 9 个：四境成功、强行失败、reduceMotion、低画质、闪白关、跳过）+ 2 个设置开关采集 + 2 段录屏；
- `assertions` 全为 `true`：`allWithinCap`、`allNoPageErrors`、`allNoHorizontalOverflow`、`reducedRestrained`、`lowRestrained`、`flashOffNoFlash`、`flashToggleWorks`；
- 实测遮挡时长：最大 **4799.3ms**（390 强行失败，卡面 4800ms），正常成功 3997.9–4604.6ms，降级 2996.3–2998.4ms，跳过 **373.5–420.0ms**；全部 ≤ 5000ms；
- 设置开关：1440/390 均为 `按钮 开 → 关` 时 `localStorage.flash=false`，再点回 `true`；`pageErrors=[]`；
- 无横向滚动：所有场景 `scrollW == innerW`（1440 与 390）。

### 5.2 录屏

| 文件 | 视口 | 时长 | 内容 |
|---|---|---:|---|
| `docs/review/w7/D5/videos/1440-breaking.mp4` | 1440×900 | 38.28s（≤60s） | 破境三选一面板 → 四境成功（练气→筑基 / 筑基→金丹 / 金丹→元婴 / 元婴→化神）→ 金丹→元婴强行失败 |
| `docs/review/w7/D5/videos/390-breaking.mp4` | 390×844 | 26.52s（≤60s） | 破境三选一面板 → 练气→筑基 / 元婴→化神 → 强行失败 → 跳过 |

> 录屏由 Playwright `record_video` 生成（headless 静音，无音轨）；音效编排以 `src/break-cine.js` 音效键 + `test-breaking-cine` 断言为准。原始 `.webm` 已删，保留 H.264 `.mp4`。

---

## 6. 证据清单（`docs/review/w7/D5/`）

- `browser-evidence.json`：18 场景实测时长/类名/姿态/文案/闪白/降级/开关/错误/录屏清单。
- `capture.py`：可复跑采集脚本（需先构建 `dist/scenes.html` + `dist/scenes.js` + `dist/assets`）。
- `shots/`（20 张）：
  - 1440：`break-panel`、`1-zhuji-success`、`2-jindan-success`、`3-yuanying-success`、`4-huashen-success`、`fail-force-yuanying`、`reduced-zhuji`、`low-zhuji`、`flashoff-zhuji`、`settings-flash`；
  - 390：同名 10 张。
- `videos/`：`1440-breaking.mp4`、`390-breaking.mp4`。

---

## 7. 已知限制 / 待 lead

1. 录屏为 headless 静音，音轨无法直接听验；音效使用既有 `src/audio.js` 合成键，已通过计划断言与浏览器 DOM/时长度量验证，未新增音频文件、未改 L-02 台账。
2. 既有轻量镜像缺素材导致页面加载时有无关 404（`assets/hero/hero_face.png`、`shijing.html`、`abyss.html`、`petal2d.html`、`bgm-1.mp3` 等）；本卡未处理，`pageErrors=[]`，破境演出所需素材（`cave-v3` / `tribulation-v3` / `realm-v3` / `keyart-v3-a` / `keyart-v3-c` / `cloud.jpg`）均 200。
3. 未改 `src/life.js` / 破境判定 / 路由 / 存档 key；`flash` 为 `lingxu.settings.v1` 的新增字段（只增不改）。
4. 未推 `integration`/`main`、未 force；分支 `deliver/W7-D5` 推送结果与 bundle 路径见交付目录 `deliver/W7-D5/HANDOFF.txt`。
