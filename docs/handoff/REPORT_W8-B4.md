结论：PASS（5 篇文案已交付，数字与 R-19-01 一致，口号/链接占位/标签/免责声明/AI 披露齐全；发售日、价格、主体与链接均留占位并标注「待用户定」，可直接替换后发布）

# REPORT W8-B4 · 发布公告 / 社媒文案 5 篇

> 2026-12-19 · W8-B4（批 1，B 轨宣发）· 基线 `origin/main@5908541` · 交付分支 `deliver/W8-B4`
> 口径：`docs/handoff/RULINGS_2026-12-19.md` **R-19-01（唯一对外口径）** + **R-19-03（AI 辅助美术披露）**。
> 依据：`docs/handoff/DISPATCH_W8_1_0_RELEASE.md` W8-B4 卡。
> 未改热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署；未 force；未推 `main` / `lingxu/integration`。

## 0. 交付摘要

- `docs/store/copy/` 交付 **5 篇可直接粘贴的 1.0 文案** + 索引/口径表 `README.md`：
  1. `01-bilibili-article.md` — B 站长文（约 2,000 字，含标题/摘要/正文/配图建议/标签/免责声明/发布前操作）
  2. `02-social-short-posts.md` — 短帖（微博版 + 小红书版，含标题候选/正文/标签/占位/免责声明）
  3. `03-group-message.md` — 群消息（正文 + 可选补充问答）
  4. `04-steam-news.md` — Steam 新闻 / 发售公告
  5. `05-english-short.md` — 英文短版（press/social/Steam announcement；注明仅简体中文）
- 统一口号：`你只有一辈子。每一笔，都算数。`
- 数字只用 **R-19-01**：755 事件 / 约 38.6 万字（385,679）/ 68 开篇卡（97.1%）/ 72 回响链 / 44 人物（栏 27 / NPCS 11）/ 图鉴 10 类 244 项去重 190 / 单世 129 卡·纯读 75–80 分·含决策实读 ≈98 分·重复 0.04% / 12 类终局（280 世 12/12、合并最高 11.43%、单 seed 最坏 22.5% 方差披露）。
- AI 按 **R-19-03**：`AI 辅助美术（人工筛选/修整） + 程序化音效 + 原创文本`；可加事实句「游戏运行时不调用任何 AI 模型」。不写不实的纯手工/无 AI 宣称。
- 价格、发售日、运营/发行主体与全部链接均为占位并标注「待用户定」（英文版为 `[TBD — user to set / 待用户定]`）；每篇附免责声明与标签。
- 交付提交：`c68d212de0e971e54ca3eb9bbdc1a7f849d50539`（`feat(W8-B4): 1.0 发布公告/社媒文案 5 篇（R-19-01 口径 + AI 披露 + 占位）`）。

## 1. 文件清单与哈希

| 文件 | 大小 | SHA-256 | 说明 |
|---|---:|---|---|
| `docs/store/copy/README.md` | 5,169 B | `5904b1a5fdaf893150590c27c8768570079a28ccff70968da5259503bc5c8458` | 索引 + R-19-01 口径表 + 统一口号/AI 披露/免责声明/占位符 + 配图建议 |
| `docs/store/copy/01-bilibili-article.md` | 6,227 B | `5349c9a56da0a817f48a9cbd65a0c0fdf2c46571aed808cfcabdc97f57f52d2b` | B 站长文 |
| `docs/store/copy/02-social-short-posts.md` | 3,834 B | `5af123d5452416c3582375f96a47d809c4986f1caa1f387f9f396904282022ce` | 微博版 + 小红书版短帖 |
| `docs/store/copy/03-group-message.md` | 2,539 B | `083c3fd32e337aaf33a172296bc67828fe1abd89405c6dec8405ba3f8467b290` | 群消息 |
| `docs/store/copy/04-steam-news.md` | 4,204 B | `e38d3e5ab8a78b4f58fb29ae1f33ee2c23b870f04f1a4b28f3ef29277ca2e5dd` | Steam 新闻 / 发售公告 |
| `docs/store/copy/05-english-short.md` | 4,087 B | `82d4946eff371fd478a2436a9841e283cba498beef2ed50df09c38480547805d` | 英文短版 |

## 2. 验收逐条对照

| 卡面要求 | 实现 | 证据 | 结果 |
|---|---|---|---|
| `docs/store/copy/`：B 站长文、短帖（微博/小红书）、群消息、Steam 新闻、英文短版 共 5 篇 | 5 个独立文件 + 索引 README；短帖文件内含微博版与小红书版 | `ls docs/store/copy/`；§1 | ✅ |
| 5 篇可直接粘贴 | 每篇正文独立成段，占位符用 `【…：待用户定】` / `[TBD — user to set / 待用户定]` 明确标出；发布前操作单独放在文末「不粘贴」段 | 各文件；README §2 | ✅ |
| 含口号 | 5 篇均含口号「你只有一辈子。每一笔，都算数。」（英文版含中英口号） | 各文件头部/正文；grep 见 §3 | ✅ |
| 含链接占位 | Steam 页 / 预告片 / B 站视频 / 官方群反馈 / 媒体邮箱 / 正式版链接均留占位并标「待用户定」 | 各文件；§3 占位统计 | ✅ |
| 含标签 | 中文各篇含 `#灵墟` 等社媒标签；Steam 新闻含 12 个商店/社区标签；英文版含英文标签 | 各文件「标签」段 | ✅ |
| 含免责声明 | 5 篇均有免责声明/Disclaimer（口径、占位待替换、AI 披露、仅简体中文等） | 各文件文末；§3 计数 | ✅ |
| 数字与 R-19-01 一致 | 755 事件 / 约 38.6 万字 385,679 / 68 开篇 97.1% / 72 回响链 / 44 人物 / 244→190 图鉴 / 129 卡·纯读 75–80·含决策实读 ≈98·重复 0.04% / 12 类终局 + 280 世 12/12、11.43%、22.5% 披露；旧数字在 5 篇正文中 0 命中 | §3 grep 输出 | ✅ |
| 语气与游戏一致（不浮夸、不虚假） | 克制、具体、少形容词；无感叹号堆砌、无「必玩/史诗/神作/销量承诺/发行商关系」；未写未实现功能 | 人工通读；§3 禁用词检查 | ✅ |
| 不写「全手绘」「零 AI」；AI 按 R-19-03 表述 | 统一写 `AI 辅助美术（人工筛选/修整） + 程序化音效 + 原创文本`（英文 `AI-assisted art with human selection and retouching; procedural audio; original text`），并写「运行时不调用 AI 模型」；无纯手工/无 AI 宣称 | §3 grep | ✅ |
| 价格/发售日/主体一律留占位并标注「待用户定」 | 5 篇均有【发售日：待用户定】【价格：待用户定】【运营/发行主体：待用户定】（英文版 `[TBD — user to set / 待用户定]`） | §3 占位统计 | ✅ |

## 3. 自检输出

### 3.1 占位 / AI / 标签 / 免责声明逐文件计数

```text
== 01-bilibili-article.md
待用户定 count: 5 | AI wording: 2 | tags: 8 | disclaimer: 1
== 02-social-short-posts.md
待用户定 count: 9 | AI wording: 2 | tags: 8 | disclaimer: 2
== 03-group-message.md
待用户定 count: 9 | AI wording: 1 | tags: 3 | disclaimer: 1
== 04-steam-news.md
待用户定 count: 10 | AI wording: 2 | tags: 6 | disclaimer: 1
== 05-english-short.md
待用户定 count: 8 | AI wording: 2 | tags: 8 | disclaimer: 1
```

### 3.2 旧数字检查

```text
$ grep -RnE '(^|[^0-9])(687|717|322,508|324,488|42 张|46 条|118 卡|0\.13%|11/12)([^0-9]|$)' docs/store/copy/0*.md
（5 篇正文无命中；仅在 README 的“旧数字禁用说明”里作为反例列出）
```

### 3.3 禁用措辞检查（5 篇公开文案）

```text
$ grep -RnE '全手绘|零 AI|零AI|zero AI|fully hand-drawn|开放世界|多语言|open world|multipl' docs/store/copy/0*.md
（无命中）
```

> 说明：README 口径表保留“无账号、无联机、无内购、无广告、无遥测”等事实性否定表述；5 篇公开文案中未把开放世界/联机/多语言等未实现内容写成卖点，也未出现「全手绘」「零 AI」等字面表述。

### 3.4 占位符清单（发布前统一替换）

- `【发售日：待用户定】` / `【价格：待用户定】` / `【运营/发行主体：待用户定】`
- `【Steam 商店页链接：待用户定】` / `【预告片链接：待用户定】` / `【B站视频链接：待用户定】`
- `【正式版链接：待用户定】` / `【官方群/反馈链接：待用户定】` / `【媒体联系邮箱：待用户定】`
- 英文版：`[TBD — user to set / 待用户定]`（Release date / Price / Steam store page / Trailer / Operator / Feedback / Press contact）

## 4. 口径与事实依据

- 数字来源：`docs/handoff/RULINGS_2026-12-19.md` R-19-01（2026-12-19 最终版，唯一口径）；旧口径（事件 687 / 中文 322,508·324,488 / 开篇 42 / 回响链 46 / 118 卡 / 0.13% / 11/12）全部不再使用。
- 玩法与内容依据：`docs/packaging/P-01-product-truth.md`、`src/life.js`（`LEDGER_*` / `questions` / `endingOf`）、`src/codex.js`、`src/data_*.js`、`docs/packaging/P-27-store-page-2.0.md`、各 W7 报告（E1/E2/C1/C2/C3/B1/B2/B3/B4/F4）。
- AI 披露依据：`docs/handoff/RULINGS_2026-12-19.md` R-19-03；`src/legal-config.js`（运行时无 AI 调用）；不写「全手绘」「零 AI」。
- 不写内容：开放世界、联机、多语言（首发仅简体中文）、动作战斗、发行商关系、销量/愿望单/回报承诺、已定档/已定价。
- 试玩入口：仅引用现行 `https://xiuxian1-a10.pages.dev/` 并标注「1.0-rc 期间入口，可能更新或下线」；正式版链接留占位。

## 5. 遗留 / 待用户定

1. **用户待填（R-19-06）**：发售日、定价、运营/发行主体、Steam 商店页链接、正式版链接、预告片/B 站视频链接、官方群/反馈链接、媒体邮箱；全部已在文案中以占位标出，未编造。
2. **发布顺序建议**：先确认 Steam 商店页审核与正式发售日/价格，再替换占位发布 Steam 新闻与 B 站长文；社媒短帖/群消息可同步或稍后发。
3. **配图/视频**：可直接使用 W8-B1 的封面与预告片、W7-F2 / W7-SS 实机图与 W7-gallery 高光图；W7 AI 辅助美术按 R-19-03 仍为 `BLOCKED`，上架前由 W8-D1/D2 与用户完成 Steamworks AI 披露回执与平台条款闭环。
4. **英文版定位**：英文短版仅作为 press/social 摘要；游戏首发仅简体中文，不暗示英文界面/配音。

## 6. 分支与推送

- 分支：`deliver/W8-B4`，从 `origin/main@5908541` 拉出；未改 `main` / `lingxu/integration`，未 force。
- 交付提交：`c68d212de0e971e54ca3eb9bbdc1a7f849d50539`。
- 送达分支：`origin/deliver/W8-B4`（新建分支，fast-forward，无 force；未触发 403）。
- 推送回执（2026-12-19）：
  ```text
  $ git push -u origin deliver/W8-B4:deliver/W8-B4
  * [new branch]      deliver/W8-B4 -> deliver/W8-B4
  $ git ls-remote origin refs/heads/deliver/W8-B4
  8e83d4c6f5de660c6d94e4d38802668cec4ba1da	refs/heads/deliver/W8-B4
  ```
  说明：`8e83d4c6…` 为首次推送时 tip（含交付与报告）；回执回填提交在其后，最终 tip 以远端 `deliver/W8-B4` 为准。
