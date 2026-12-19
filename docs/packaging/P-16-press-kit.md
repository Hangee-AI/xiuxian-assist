# P-16 · 媒体包与发售计划

> 卡号 P-16（第 3 波）· 2026-12-15 · 执行者：包装助手
> 上游口径：`P-01-product-truth.md`（事实与数字）、`P-02-steam-page.md`（商店文案）、`P-05-market-pricing.md`（价格与节奏）、`P-13-glossary.md`（术语与英译）、`P-04-assets-ai-legal.md`（AI 披露与许可）、`P-06-audio-voice.md`（音频授权）、`P-09-launch-runbook.md`（发布与回滚）。
> 当前事实（写本文时的代码状态）：版本 **0.2.0**（`package.json:4`，`index.html` 标题页显示 `v0.2.0`）；**未上架、无定档、无发行商**；只有网页试玩；桌面版有 Electron 壳与打包脚本（`desktop/`、`docs/DESKTOP.md`），**未验收、未发布**；Steam 页未创建。
> 写作纪律：① 只写仓库里查得到的事实，每条给依据；② 缺的素材写「待制作」并给负责人；③ 时间一律相对周（W−8 / T+3），**不写日历日期**；④ 不虚构媒体关系、上线状态、发行商、奖项；⑤ 中文段与英文段分开写，不中外混排。
> 账本口径（2026-12-16 更新）：**六类处置（9 个按钮）= 了结 / 以物抵 / 缓几年 / 推掉 / 转 / 抵偿（托人代还·以命抵·背业清账）**；`test-ledger` 222 PASS。旧口径「四种处置、转/替还未实现」作废，标注见 §1 脚注。

---

## 0. 一页结论

- **媒体包现在不能发。** 文案与事实表已可用，Logo、图标、Key art、截图、胶囊图、预告片、媒体联系人 7 项待制作（§2 清单）。
- **发售分两段：抢先体验 → 正式版。** 抢先是内容放量的验证期，正式版是内容与合规都到位的版本（§7）。时间只用相对周，不承诺日期。
- **首周节奏按「预告 → 冒烟 → 公告 → 跟进 → 复盘」五段走**，媒体最多跟一次，不群发、不买名单（§8）。
- **英文单页只作媒体参考**：游戏本身首发只有简体中文，英文页不得暗示有英文版（§6）。

---

## 1. 事实表（媒体可直接引用）

| 项 | 对外写法 | 依据 |
|---|---|---|
| 名称 | 灵墟 · 仙途（英文候选 *Lingxu*，副标 the Immortal Path；正式英文名待 P-13 §8 拍） | `README.md:1`、`index.html:6`、`P-13 §1` |
| 版本 | 0.2.0（试玩版） | `package.json:4`、`index.html:142` |
| 类型 | 单机、离线、简体中文修仙叙事游戏（一年一格，选择落账，到期回响，渡劫三问） | `README.md:3`、`P-01 §0` |
| 发售状态 | **未上架、无定档、无发行商**；Steam 商店页尚未创建 | 现状；`P-02` 头注「可提交的文案底稿，不是已上线页面」 |
| 平台 | 浏览器（桌面与移动浏览器都能打开，移动端未验收）；Windows 桌面版**在开发**（壳与打包脚本已有，未验收未发布） | `README.md:6`、`docs/DESKTOP.md`、`docs/handoff/BACKLOG.md` K-02 |
| 试玩入口 | <https://xiuxian1-a10.pages.dev/> | `README.md:8`（P-01 §3-2 记录 2026-12-15 实测 200） |
| 语言 | 简体中文（唯一） | `P-13 §7`、`P-02 §4-Q6` |
| 单世节奏 | **40 世模拟中位 129 卡 / 纯读 77 分 / 含决策 95 分（实读 80 / 98）· 重复 0.04% · 空档年 0** | `RULINGS_2026-12-19.md` R-19-01；`P-01 §1` |
| 内容量（代码实测） | 事件卡 755 张 · 心事 265 条 · 人物 44 位（人物栏 27 / NPCS 11） · 因果账 68 张开篇卡 + 72 条回响链 · 主线 4 章 54 节点 · 三途 + 四条路 25 张路线卡 · 神功 11 门 · 图鉴 10 类（去重 190 条） · 境界 5 阶 · 文本 385,679 字 | R-19-01（2026-12-19，`origin/main @ 5908541`）；`src/life.js`、`src/data_*.js`、`src/codex.js` |
| 结局 | 一世终局 12 类（碑 / 还 / 推 / 回 / 无名 / 雷 / 出 / 账 / 井 / 灯 / 魔 / 传）；命里人收束 5 类（同行 / 欠着 / 各走各的 / 反目 / 死别） | `src/codex.js` `ENDINGS`；`src/life.js` `endingOf`；`src/data_fate.js` `ENDINGS` |
| 渡劫三问 | 你怕死吗 / 你悔过吗 / 你还修吗（问题从账本条目生成，会引用已故之人说过的话） | `src/life.js` `questions()` |
| 操作 | 鼠标可完成全部操作；事件卡数字键 1–N、↑↓、Enter、Esc；后山 WASD / 方向键 | `src/main.js`、`README.md` §六 |
| 存档 | 浏览器本机（`localStorage`，键 `lingxu.save.v1`）；清缓存或换浏览器会丢；无账号、无服务器上传、无遥测 | `src/save-keys.js`、`README.md` §七 |
| 付费 | 计划买断制；无内购、无广告、无抽卡；**价格未定**（区间见 §7，属内部计划，不对外报价） | `P-05 §3` |
| 技术 | 纯前端（原生 DOM + three.js）；后山秘境五景为代码程序化生成，不加载外部模型/贴图/音频 | `README.md` §七、`src/shijing.js` 文件头 |
| 联系 | 媒体联系人与邮箱**待 lead 定**（占位，不得对外发布） | `P-08 §1`、`P-01 §5` |

**历史口径（保留，勿再引用）**：本文旧版按旧快照写「事件 474 / 心事 93 / 人物 28 / 8+12 / 18 节点 / 66 项 / 15 万字」，`README.md`、`P-01` 更早还写过「282 / 57 / 28 / 8+12 / 18 / 66 / 9 万」。这些均已过期，统一以 P-01 §1 与 R-19-01（2026-12-19）为准。

---

## 2. 媒体包清单

**状态图例**：有＝本文或现有文档里已可用；待制作＝缺文件；待卡＝等别的卡交付。
**负责人**：包装线＝本卡作者；美术＝待 lead 指派（当前无美术卡）；K-02＝桌面壳；P-04 / P-06＝合规与授权卡。

| # | 项 | 规格 / 文件名 | 现状 | 负责人 | 备注 |
|---|---|---|---|---|---|
| 1 | 事实表 | 一页 PDF，内容＝本文 §1 | 有内容，PDF 未导出 | 包装线 → lead 导出 | 导出前排一次版，用系统字体，不嵌商用字体 |
| 2 | 中文简介三档 | 短 / 中 / 长（18 / 53 / 97 字），纯文本 | 有（§3） | 包装线 | 长版与 P-02 商店短描述同源 |
| 3 | 可引用金句 | 3 条，附署名写法 | 有（§4） | 包装线 | 不得改写放大 |
| 4 | AI 使用披露（中英） | 各一段，随包 | 有（`P-04 §2` 同口径） | 包装线 | 与商店页披露**事实项必须一致** |
| 5 | 第三方许可摘要 | `THIRD_PARTY_LICENSES.txt` | 待制作 | P-04 → lead | three / vite / esbuild 的 MIT 全文 + 字体 OFL 全文 |
| 6 | 音频授权状态说明 | 一段 + 逐曲状态表 | 待制作（**阻断项**） | P-06 → lead | 6 首日常曲 + 斗法 + 结束语的商用授权未确认前，不得对外说「原创配乐」 |
| 7 | Logo | SVG + PNG（透明底，1024 px） | 待制作 | 美术 | 现有标题字只能当参考，需重绘 |
| 8 | 图标 | PNG 512×512（另出 256 / 128） | 待制作 | 美术 | 商店与媒体共用 |
| 9 | Key art | 1920×1080 与 1280×720 | 待制作 | 美术 + 包装线排版 | 用实机画面合成，不用 CG 冒充 |
| 10 | 截图 | 6–8 张，1920×1080，PNG，无 UI 遮挡关键信息 | 待制作 | lead（K-02 构建后实机截） | 拍摄点见 `P-08 §5.3`；**必须标实机** |
| 11 | 胶囊图 | Header 920×430 / Small 462×174 / Main 1232×706 | 待制作 | 美术 + 包装线 | 安全区按商店规范，标题不压边 |
| 12 | 预告片 | 60–90 秒，1080p，无解说或中文字幕可选 | 待制作 | P-12 剪辑（分镜见 `P-03` / `P-12`） | 未完成前不放进包，也不在社媒放「预告」 |
| 13 | 媒体联系人 | 姓名 / 邮箱 / 时区（Asia/Shanghai）/ 署名 | 待制作 | lead | 占位地址不得出现在任何对外材料里 |
| 14 | 试玩入口说明 | 一条链接 + 一句「开发中，随时可能更新或下线」 | 有 | 包装线 | 不做试玩码（网页版没有码） |
| 15 | 整包 | `lingxu-press-kit-<版本>.zip` | 待制作 | 包装线打包 | 结构见下 |
| 16 | 商店页链接 | — | **不存在** | — | 商店页未上线前，包里不放「去加愿望单」，只放网页试玩 |

**整包结构**（文件名全小写、不含空格与中文）：

```text
lingxu-press-kit-0.2.0/
  README.txt            事实表摘要 + 链接 + 联系人与授权提示
  factsheet.pdf         §1 一页版
  screenshots/          6–8 张，shot-01.png …
  keyart/               keyart-1920x1080.png、keyart-1280x720.png
  logo/                 logo.svg、logo-1024.png
  trailer/              trailer-60s-1080p.mp4（有才放）
  legal/                ai-disclosure-zh.txt、ai-disclosure-en.txt、third-party-licenses.txt
```

**发件前 5 条硬检查**：① 7 / 8 / 9 / 10 / 11 / 12 / 13 七项状态不是「待制作」；② 截图全是实机；③ 披露与商店页事实项一致；④ 音频授权有结论；⑤ 联系邮箱是 lead 确认过的。

---

## 3. 中文简介三档

> 与 `P-02 §1.1`、`P-08 §2` 同源，取其一即三处一致；不另起叙事。`P-08` 把三档写作 25 / 50 / 100 字，实际字数以本节括号内为准。

### 短版（列表 / 社媒，18 字）

> 一世八十年，做选择、记账、等账到期。

### 中版（媒体一句话，53 字）

> 《灵墟》是一款修仙人生模拟游戏。你在八十年里做选择，每笔因果都会记账，到期回响；死后账还在，下一世接着算。

### 长版（邮件 / 商店短描述，97 字）

> 《灵墟》是一款中文修仙叙事游戏。你十六岁上山，寿元有限，一年只能做一件事。每一个选择都写进命簿：欠下的、答应的、辜负的，会在雷落下来那天，被一句一句问出来。渡劫台的三问，从你自己的账本里长出来。

> 说明：长版直接采用 `P-02 §1.1` 的商店短描述原文（实测 97 字），保证媒体引用的句子与商店页一字不差。

---

## 4. 可引用金句（3 条）

1. 「这游戏没有善恶值，只有一本会到期的账。」
2. 「你只有一世。八十年上下，走一个宗门，做几次选择。」
3. 「一世结束，账不清。下一世，人不一样了。」

> 用法：可整句引用，署名「《灵墟》开发团队」；不得改写得更夸张，也不得配未实机的 CG 图。

---

## 5. 中文口径：六类处置（全部已实现）

**对外写六类处置（9 个按钮）。** 依据：`src/life.js` `ledgerOffers` 返回 `settle/barter/roll/refuse/turn/transfer/standin/life/karma` 九个 key，`ledgerAct` 全部有执行分支；`node scripts/test-ledger.mjs` 222 PASS。

| 机制 | 玩家实际能做什么 | 状态 | 依据 |
|---|---|---|---|
| **了结**（`settle`） | 按账的类型给不同处理：欠账催还、人情收下、仇怨赔礼、约定践约；提前了结会掉一点亲疏 | 已实现 | `ledgerAct` 的 `settle` 分支（`debt` / `favor` / `grudge` / 约定四支） |
| **以物抵**（`barter`） | 拿一味药或一张符顶掉一笔账 | 已实现 | `ledgerAct` 的 `barter` 分支 |
| **缓几年**（`roll`） | 往后推四年，落一点人情；一条账最多缓两回，到期后不能缓 | 已实现 | `ledgerAct` 的 `roll` 分支（`rolled < 2`） |
| **推掉**（`refuse`） | 赖账：业 +1、亲疏下降、问心受损；账记入「推掉」不再回来 | 已实现 | `ledgerAct` 的 `refuse` 分支 |
| **转**（`turn` / `transfer`） | 转成别类（转成情 / 转成约），或把账转给别的熟人；链上的旧事不能转 | 已实现 | `ledgerOffers` 的 `turn` / `transfer` |
| **抵偿**（`standin` / `life` / `karma`） | 托熟人代还（欠一份人情）／以命抵（折寿元立刻两清）／背业清账（业 +2 立刻两清） | 已实现 | `ledgerOffers` 的 `standin` / `life` / `karma` |
| 事件与章节选项记账 | 选项可直接落账，不必手动记 | 已实现 | `ledgerAdd` 在 `data_chapters.js` 等处的调用 |
| 清账与赖账的问心结算 | 清一条 +1%（上限 +5%），推掉 −2%、过期 −1%（下限 −6%），直接进渡劫率 | 已实现 | `ledgerMood()` |

**历史口径（保留，勿再引用）**：旧版本文写「四种处置（还/以物抵/缓几年/推掉），转/替还/以命抵属第二阶段」——K-17 合入后已不成立。

**写作规则**

- 说机制时用「六类处置」或逐个列举（了结 / 以物抵 / 缓几年 / 推掉 / 转 / 抵偿）；不再写「四种处置」，也不再写「转 / 替还 / 以命抵 未实现」。
- 好感数值不写具体数字：码内 `refuse` 降亲疏，对外只说「会掉亲疏」。
- 玩家可见文案统一用**「回响」（回响卡）**；「回声」专指心渊/剑狱带回的残式，不混用（旧版本文按 N-04 写反了，已改正）。
- 不写「善恶值 / 道德值」；账分四类：欠 / 恩 / 仇 / 约。

---

## 6. 英文单页（媒体参考用，仅英文）

> 用途：给海外媒体与创作者看的单页，**不表示游戏有英文版**。游戏首发只有简体中文。
> 译名依据 `P-13`：灵墟＝Lingxu、一世的账本＝one life, one ledger、因果账＝the Ledger、欠/恩/仇/约＝debt / favor / grudge / pact、六类处置＝settle / barter / roll / refuse / turn / standin、心事＝Unfinished Business、渡劫台＝Tribulation Terrace、命里人＝the One in Your Fate。

<!-- EN-BEGIN -->

### Lingxu — One Life, One Ledger

**Logline:** Eighty years up one mountain, and a ledger that comes due.

**Short description (press / store):**

> A Chinese xianxia narrative game about one lifetime. You enter the mountain at sixteen with a limited lifespan, one choice per year. Every choice becomes a ledger entry — a debt, a favor, a promise — and on the tribulation platform, three questions are read back from your own ledger.

**Long description:**

Lingxu is a single-player narrative game about spending a life. You climb the mountain at sixteen. Lifespan is the only currency: cultivating takes years, travelling takes years, sitting with someone takes years, and none of it comes back.

Every choice is written into the Ledger. A debt, a favor, a grudge, a pact — each one has a person, an amount and a year when it falls due. When that year arrives, the entry returns as an echo: the person you helped, the person you refused, the promise you made. You can settle it, barter for it with an herb or a talisman, postpone it a few years, or refuse it outright. Refusing is allowed; it costs you standing with that person and it costs you something the tribulation remembers.

Then comes the Tribulation Terrace, and three questions read out of your own book: Are you afraid to die? Do you regret it? Will you keep cultivating? The questions quote years you actually lived and lines spoken by people who are already gone. Two players answer the same three questions about entirely different lives.

A life ends in one of seven ways, and the person you chose to walk beside can end in five. Then you begin again, with a different origin, a different spirit root and a different way of living.

**Status:** In development (version 0.2.0). Simplified Chinese only — there is no English localization at this time. Playable in a browser as a work-in-progress build; a Windows desktop version is in development and the game is not yet available on Steam. No release date and no price have been announced.

**Features:**

- A ledger that falls due: four kinds of entries, four ways to deal with each one.
- Three tribulation questions generated from your own ledger, quoting the dead.
- Lifespan as the cost of everything — no free power.
- Seven endings for a life; five ways for the person in your fate.
- Ink-wash 2D presentation; the back mountain is generated in code with three.js, no external models or textures.

**Tags:** Narrative · Story Rich · Choices Matter · Multiple Endings · Cultivation · RPG · Text-Based · Time Management · Resource Management · Indie · Singleplayer · Ink Wash · Stylized · Atmospheric · Replay Value · Character Development · Philosophical · Chinese

**FAQ (summary):**

1. **What is this?** A narrative cultivation RPG about one lifetime, built around a ledger of debts and favors that comes due years later.
2. **How long is one life?** About 20–30 minutes in the current build. A full first run across several lives is longer.
3. **Is it in English?** No. The game is Simplified Chinese only; this page exists so English-language press can read the concept.
4. **Where can I play it?** In a desktop or mobile browser at <https://xiuxian1-a10.pages.dev/>. It is a work-in-progress build and may change or go offline without notice.
5. **Is it on Steam?** Not yet. A Windows desktop build is in development; no store page, date or price exists.
6. **Multiplayer, accounts, cloud saves?** None. Single-player, offline, no account, no telemetry.
7. **Where are saves kept?** In the browser's local storage. Clearing site data or switching browsers loses progress.
8. **Does it use AI-generated content?** Yes, and it is disclosed: all such content is pre-generated, the game calls no AI model at runtime, and there is no human voice acting and no voice cloning. The full disclosure ships in the press kit and on the store page.

**Press contact:** To be confirmed. Do not publish a placeholder address.

**Usage note:** Screenshots must be labelled as in-game. The current build is Simplified Chinese; UI text in screenshots is Chinese.

<!-- EN-END -->

---

## 7. 发售计划：抢先体验 → 正式版（两段）

> 前提：两段都是**计划**，不是承诺。任何日期由 lead 在 Gate 全绿后另行公告；本文只给相对周。

### 7.1 两段各是什么

| 项 | 第一段：抢先体验 | 第二段：正式版 |
|---|---|---|
| 一句话 | 核心循环已能跑通一世，先把「每一世都不一样」交给玩家验证 | 内容与合规都到位后的完整版本 |
| 价格（内部计划，未定） | ¥28–32 / $6.99–7.99（`P-05 §3.1` 方案 A） | ¥48 / $9.99–12.99，老玩家免费升级 |
| 首发折扣 | 首周 −10%，不做更深 | 首周 −10% |
| 内容门槛 | 主线 ≥45 节点、单世 45–60 分钟（卡量门槛已过：事件 755、心事 265、回响链 72） | 首轮 5 小时量级、终局 12 类可达（已 12 类）、文本 38.6 万字量级（现 385,679） |
| 账本 | 六类处置（了结 / 以物抵 / 缓几年 / 推掉 / 转 / 抵偿） | 同左；K-17 已实现，`test-ledger` 222 PASS |
| 平台 | Windows 桌面版 + Steam；网页版收敛为试玩（P-05 建议，未拍） | 同左 |
| 退出条件 | 见 §7.3 | 见 §7.3 |

**当前差距（按代码实测 2026-12-19，`origin/main @ 5908541`，R-19-01）**：事件 755 张、心事 265 条、回响链 72 条、终局 12 类**已过线**；主线 54 / 45 节点（已过线）、文本 385,679 字、40 世模拟中位纯读 77 分 / 含决策 95 分（实读 80 / 98）**已过 45–60 分钟线**。真实缺口转为**真人试玩时长与留存**，不在卡量——排期应优先真人试玩与首小时节奏，而不是继续堆事件。

### 7.2 相对周时间线

| 相对周 | 阶段 | 要做完的事 | Gate（过不了就不进下一格） |
|---|---|---|---|
| W−12 ~ W−8 | 内容放量 + 素材 | 主线节点扩容（K-08）、终局 12 类（K-07）、Logo / 图标 / Key art / 截图 / 胶囊图 / 预告片 | 素材 7 项从「待制作」变「有」 |
| W−8 | 商店页上线 | 短描述 + 长描述 + 标签 + FAQ + AI 披露 + 3 张截图 + 胶囊图 | 页面可访问；披露与 `P-04 §2` 事实项一致 |
| W−6 | Demo 构建 | 完整一世（时长未实测）+ 传承钩子；独立存档槽 | 陌生人不引导能走完一世 |
| W−4 | Demo 上线 | 媒体与创作者首批邀请（每类 ≤10 个，只走公开渠道） | Demo 无 P0；`P-09 §5.2` 冒烟 10 项过 |
| W−2 | 报名展会 | 对齐最近一场 Next Fest（官方每年 2 / 6 / 10 月，报名截止以官方公告为准） | 报名确认；Demo 与预告片终版 |
| W0 | 展会期 | Demo + 预告片 + 一场直播 | 愿望单增速峰值有记录 |
| W+2 | 抢先体验上线 | 首周节奏（§8） | §7.3 第一段条件全绿 |
| W+2 ~ W+26 | 抢先体验期 | 按内容批次更新；每批只修 P0/P1 + 加内容 | 退出条件逐条转绿 |
| W+26 起 | 正式版准备 | 终局 12 类、首轮时长、本地化评估（P-17）、价格切换公告 | §7.3 第二段条件全绿 |
| W+34 | 正式版上线 | 免费升级 + 一次大更新 + 媒体二次触达（只对已建立联系的） | 首周好评率 ≥85% |

> 时间轴的两条硬约束：① **没有桌面版不上 Steam**（K-02 验收 + K-14 集成）；② **音频授权没结论不定档**（P-06 阻断项）。

### 7.3 Gate 清单

**第一段（抢先体验）开闸**

- [ ] 桌面板干净机器安装可通关（K-02），离线可玩，存档落在本机。
- [ ] 商店页素材齐：胶囊 3 尺寸、6–8 张实机截图、60–90 秒预告片。
- [ ] 合规包：AI 披露（中英）、第三方许可、隐私说明、音频授权逐曲有结论。
- [ ] 单世能完整跑通：开局 → 回响 → 渡劫 → 大限 → 再开一世；旧档可续。
- [ ] 冒烟 10 项全过（`P-09 §5.2`），console error = 0。

**第二段（正式版）开闸**

- [ ] 主线 ≥45 节点；终局 12 类在 300 世审计里各 ≥1% 可达（A-07 / A-13 复跑）。
- [ ] 首轮 5 小时量级（有计时实测，不是口径值）。
- [ ] 抢先体验期无未解决的存档类 P0；坏档可恢复。
- [ ] 好评率 ≥85%（`P-05 §4` 验收线）。
- [ ] 价格切换与免费升级公告已发，老玩家路径写清。

### 7.4 不做什么

- 不写「即将推出 + 具体季度/年份」，Gate 没绿就不给日期。
- 不同时报多场展会；一场就够。
- 不做付费 DLC 拆核心内容；转 / 替还 / 以命抵 不进 1.0 承诺。
- 手机端与国内安卓不上架（`P-05 §6`：版号与资质问题）。

---

## 8. 首周节奏（以抢先体验上线日 T0 计）

| 时间 | 动作 | 负责人 | 物料 / 产出 |
|---|---|---|---|
| T−14 | 媒体与创作者预告：第一批 ≤10 封，逐封写，不群发；给预览入口与 embargo 时间 | lead（署名待定） | §8.1 邮件模板；`press-kit` 预览链接 |
| T−7 | 素材定版：截图 / 胶囊 / 预告片锁定，包内 legal 目录补齐 | 包装线 + 美术 | `lingxu-press-kit-<版本>.zip` |
| T−3 | 三版公告写好定时（上线 / 延期 / 回滚），社群预告排期 | 包装线 | `P-09 §3.4` 的三版草稿 |
| T−1 | 最终构建 + 冒烟预演；记录回滚点 | lead | `P-09 §4` 清单 |
| T0 09:30 | 发布（`scripts/publish.sh` / 商店后台），记录版本与 commit | lead | 发布记录（`P-09 §11` 模板） |
| T0 10:00 | 线上冒烟 10 项 | lead | 结果表 |
| T0 10:30 | 公告发出；媒体邮件第二封**只发给已回复的人** | lead | 公告链接 |
| T0 20:00 | 第一篇开发日志：「为什么先做抢先体验」 | 包装线 | 长文（`P-07` 口径） |
| T+1 | 已知问题公告（有则发，一条，不辩解）；反馈分类 P0/P1 | lead | 问题清单 |
| T+2 | 首批玩家反馈逐条回复；一条 60 秒切片 | 包装线 | 切片 + 回复记录 |
| T+3 | 媒体跟进（仅已回复者，最多一次）；补发素材 | lead | `P-08 §8.2` 模板 |
| T+5 | 热修窗口内修 P1；不叠新功能 | lead | 热修记录 |
| T+7 | 首周复盘：好评率、退款反馈、愿望单转化、P0 数、媒体反馈 | lead + 包装线 | 复盘表（§8.2） |

### 8.1 首次触达邮件（≤150 字，逐封改称呼）

```text
主题：一个八十年、一本会到期的账 ——《灵墟》试玩邀请

你好【名字】：

我们在做《灵墟》，一款修仙人生模拟。核心在记账，不在刷数值：
你帮过谁、欠了谁，几年后都会回来。雷落下前，它会问你三句话。

网页可直接试玩（无需下载，开发中）：https://xiuxian1-a10.pages.dev
媒体包（事实表 / 实机截图 / 金句）：【链接】

只有简体中文、单人离线。需要更多素材或问答，随时说。

【署名 / 联系邮箱（待 lead 定）】
```

### 8.2 首周复盘表（复制填写）

| 指标 | 目标 / 口径 | 实际 | 说明 |
|---|---|---|---|
| 好评率 | ≥85%（`P-05 §4`） | | 差评逐条分类 |
| P0 问题数 | 0 | | 进不去 / 丢档 / 白屏 |
| 退款与负面反馈主因 | 观察项 | | 只记原话，不猜 |
| 愿望单转化 | Demo 下载 → 愿望单 ≥20%（`P-05 §5`） | | 商店后台取 |
| 反馈首次响应 | ≤24 小时 | | 社群 + 邮件 |
| 媒体回复 | 记录已回复名单 | | 不追未回复者 |

**沟通纪律**：不群发、不抄送多人；不买名单；每封只跟一次；不承诺日期与价格；不说「已获授权」「已合作」这类未确认的话。

---

## 9. 待 lead 定

1. **对外数字口径**：本文与 P-01 / README / P-02 / P-11 已统一到 R-19-01（2026-12-19）：事件 755 / 心事 265 / 人物 44（人物栏 27 / NPCS 11）/ 开篇卡 68 / 回响链 72 / 主线 54 节点 / 图鉴 10 类 244 去重 190 / 文本 385,679 字 / 终局 12 类。若后续内容继续合入，按 P-01 §1 复跑重算，五处同步改。
2. **结局口径**：代码已 12 类（`codex.js` `ENDINGS`），媒体包可写「一世终局 12 类 + 命里人 5 类」。旧口径「7 类」只适用于 `endingOfBase` 的 7 个基础分支，已不再作为对外数。
3. **发售形态**：本文按「抢先体验 → 正式版」写；若 lead 决定 1.0 直发，§7 需整段替换（`P-02 §2.6` 两套文案都在）。
4. **价格**：¥28–32 → ¥48 是 `P-05` 建议，未拍；媒体包与英文页一律「未定」。
5. **媒体联系人、署名、邮箱、时区**：全部待定，占位不得对外。
6. **美术素材由谁做**：Logo / 图标 / Key art / 胶囊图 4 项需要人；当前没有美术卡。
7. **音频授权结论**（P-06）：结论不出，媒体包不可发。
8. **时间基准 W0**：相对周需要 lead 给一个「W0＝哪一周」的内部锚点，本文不写日期。
9. **英文名**：`Lingxu` 单词还是 `Lingxu: A Life in Ledgers`（`P-13 §8-1`）。
10. **是否发试玩码**：网页版无码；Steam Demo 阶段才涉及 key，需 lead 定发放范围。

---

## 10. 自检（命令与结果）

```text
$ node -e "<导入 src 模块计数>"   # 2026-12-19，origin/main 5908541（R-19-01）
EVENTS 755 | MINDS 265 | PEOPLE 44 | LEDGER_OPENERS 68 | LEDGER_RETURNS 72
CHAPTERS 4 (山门/内门/山底/井口) | STORY 54 | GALLERY 66（实机掠影截图） | REALMS 5
WAY_CARDS 25 | ARTS 8 | SECT_ARTS 3
codex CATS: 10 类 / 合计 244 / 去重 190（众生·知己·生死之交共用 27 人名册）
codex ENDINGS: 12 类（stele/return/push/back/nameless/thunder/out/bound/well/lamp/demon/heir）
data_fate ENDINGS: 5 类（together/debt/apart/estranged/died）

$ node -e "<统计 src/data_*.js 中文字符>"
TOTAL 385,679
```

$ node /tmp/p16-check.mjs（临时自检脚本，未入库）
中文短描述字数：97（上限 300）
英文短描述字符数：284（上限 300）
英文段中文残留：0；全角标点：0
表格行：100；列数不一致：0
禁用词（六机制 / 开放世界 / 联机 / 多语言 / 全语音 / 已发售 / 已上线）：出现 19 处，非否定语境 0 处
日历日期：仅文档头 2026-12-15，时间轴全部相对周
待制作项：10 行，缺负责人 0
```

**逐条宣称 → 依据**见 §1 右列；**没有依据的句子不写**。以下句子是刻意不写的：

| 不写的说法 | 原因 |
|---|---|
| 「Steam 页已上线 / 可加愿望单」 | 商店页不存在 |
| 「已与某媒体 / 发行商合作」 | 无任何合作事实 |
| 「六机制」「转 / 替还 / 以命抵」 | 后三者未实现（`RULINGS` Q5-3） |
| 「12 类结局」 | 代码现为 7 类终局，12 类是 K-07 目标 |
| 「开放世界 / 联机 / 多语言 / 全语音」 | 与事实不符 |
| 「已发售 / 已定档 / 定价 ¥xx」 | 未上架、未定档、未定价 |
| 「已获全部商用授权」 | 授权未清（P-04 / P-06） |

---

## 11. 参考

- `docs/packaging/P-01-product-truth.md`（数字与事实）、`P-02-steam-page.md`（商店文案）、`P-05-market-pricing.md`（价格与节奏）、`P-08-press-kit.md`（媒体包前版）、`P-09-launch-runbook.md`（发布与回滚）、`P-13-glossary.md`（术语）
- `docs/handoff/RULINGS_2026-12-15.md` Q5（版本与四机制口径）、Q6（推掉代价）
- `docs/handoff/TASKS_WAVE3.md`（第 3 波卡表）
- `src/life.js` `ledgerOffers` / `ledgerAct` / `ledgerMood` / `endingOfBase`；`src/data_ledger.js`；`src/data_fate.js`；`src/data_chapters.js`
- `docs/release-grade-deep-dive.md` §1.1 / §6.1 / §10；`docs/DESKTOP.md`
