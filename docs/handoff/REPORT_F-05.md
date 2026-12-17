# REPORT_F-05 · 首小时引导（灵墟 W5 第 2 批）

> **碰热文件**：`src/scenes.js`、`scenes.html`（未碰 `src/style.css`）
> 结论：**PASS**（分支 `deliver/F-05`，基线 `lingxu/integration` @ `567f690`）
> 边界：未改账本链排期/可见性、未改 `src/life.js` / `src/data_*`、未改 390 命格/资源条（W5-VF2 范围）；只做引导层与文案。

## 0. 一句话结论

首世第一年只留一层非模态引导：先说清「这是一世的账本，点卡做选择」，并给一个不用找的主行动按钮；前三年接上 G-11 第一幕（踏入筑基）与因果账开链提示；首小时六件事（六行动 / 因果账 / 人情送礼 / 破境 / 丹道 / 云游）各一条一次性提示，可关、不挡操作，文案写具体物、动作与价钱。A-16 的 5 个 F-05 遗留项同步收口。

## 1. 改了什么

| 文件 | 行数 | 改动 |
|---|---:|---|
| `src/scenes.js` | +430 / −20 | F-05 首小时引导状态机（`lingxu.hour.v1`）、浮层 `#hour-guide`、面板内 `.hour-tip`、触发/一次性/可关逻辑；A-16 P0/P1 修复（身份页暂停、跳过引导仍保底择路、测灵根后统一下一步、入门面板改「第一段 · 先做这三件」）；`updateLifeGoalBar` 在普通面板打开时收起，避免压住面板与提示 |
| `scenes.html` | +59 / −1 | 引导浮层与面板内提示样式（含 390 窄屏）、推荐行动按钮高亮脉冲、首局身份页「沙漏停着」说明、`#hour-guide` 容器 |
| `docs/review/F-05/*.png` | 24 张 | 1440×900 与 390×844 各 12 张（headless Chrome CDP 实机截图，非真人） |
| `docs/handoff/REPORT_F-05.md` | 本报告 | — |

核心位置：
- `src/scenes.js:670` `HOUR_KEY` / `HOUR_TIPS` / 浮层与面板提示逻辑
- `src/scenes.js:591` `guideWayDue()` 跳过引导仍保底
- `src/scenes.js:8293` `busy` 增加 `body.first-run`（身份页与「第一笔已落」暂停沙漏）
- `src/scenes.js:3358` `gateNextLine()` 测灵根后统一方向
- `src/scenes.js:9635` `panelGuide()` 第一段 / 随缘分组
- `src/scenes.js:1370` `updateLifeGoalBar()` 普通面板打开时收起目标条

## 2. 全部提示一览表（触发条件 / 文案 / 出现位置 / 是否一次性）

| 提示 | 触发条件 | 文案 | 出现位置 | 一次性 |
|---|---|---|---|---|
| 首世第一年 · 账本一句 | 首世、`year === 16`、非首局身份层/开场/面板 | 这是一世的账本，点卡做选择：卡上写「−1 年」就扣一年寿元，寿元走完这一世收场。 | 底部浮层 `#hour-guide`（舆图/场景底部，不挡按钮）；主按钮随场景变：`第一步 · 游历一年`（舆图）/`回舆图 · 开始第一年`/`去广场 · 测灵根` | 一次（`introDone`，关闭、点主按钮或进入下一年后收起） |
| 第一段 · 前三年（目标 + 账本开链） | 首世、`year <= 18`、上一句已收，未关 | 第一幕「踏入筑基」：道行攒到 80，去洞府按「破境」。账本第一笔多从别人开口开始——借药、托事、守夜，点顶部「因果」能看见，到期后宽限 12 年。 | 同一浮层；带「看因果」与「知道了」 | 一次（`earlyClosed`，关闭、点「看因果」或过 18 岁后收起） |
| 六行动 | 初到舆图、灵根已测、首年句已收 | 底栏六种年度行动各花一年：静修、游历、访友、营生、探秘境、休养。点开先看这一年能换来什么，再定。 | 舆图底部浮层 `#hour-guide`；同时底栏推荐行动（`.dock-act.recommend`）金字脉冲高亮 | 是（`done.actions`，× / 知道了 / 14 秒自收） |
| 因果账 | 首笔账入账后回舆图，或 `year >= 18`；或首次打开「因果」面板 | 账上每条都写着哪年到期：点「了结」拿问心，点「缓几年」往后推，点「推掉」业 +1、问心 −2%。到期后还有 12 年宽限。 | 舆图浮层；面板内则嵌在「因果」标题下（`.hour-tip`） | 是（`done.ledger`；面板内点 × 或离开面板记已看） |
| 人情 · 送礼 | `year >= 18` 或见过至少 1 人后回舆图；或首次打开人物页 | 人物页里「赠礼」一年能送 3 回；他喜欢的在送礼区下面写着「喜」，送对亲疏 +6，不收的 −5。「说说话」一年一次，+2。 | 舆图浮层；面板内嵌在人物页顶部 | 是（`done.gift`） |
| 破境 | 道行顶到本境（`atCap`）或 `year >= 20` 回舆图；或首次打开「破境」面板 | 道行到 80 就能冲筑基：先闭关 15 年，再选一张牌。稳破 80%，失败损 1 年；有丹选「以药助」加 15–20%；「强行」加 10%，失败损 3 年、心魔 +1。 | 舆图浮层；面板内嵌在「破境」标题下 | 是（`done.break`） |
| 丹道 | `year >= 17` 或身上有草药后回舆图；或首次打开炼丹房/制符台 | 炼丹房「疗伤丹」要 1 株草药，一炉一年：武火成算 86%，文火再加 8% 但品质降一档，失败损料。凑够 2 株可炼「回气丹」。 | 舆图浮层；面板内嵌在炼丹房标题下 | 是（`done.alchemy`） |
| 云游 | `year >= 17` 回舆图 | 舆图东边「御剑云游」能飞三区，共 6 条见闻：每条带回灵石 +2、道行 +1，落地记一行游历账，不折本世年份。 | 舆图底部浮层 | 是（`done.yujian`） |
| 窄屏下一步入口 | `≤820px`、首年/前三年提示已收、入门未跳过 | `入门 n/7 · 下一步` + 当前步骤名与提示（如「立下这一世的愿 — 十八岁那年…」） | 底部 `#hour-guide` 独立一行，带「带我去 / 看入门」一键入口 | 不适用（随步骤走，做完即换） |
| 身份页计时说明 | 首局身份层 `?first=1` | 名字与来处写进这一世 · 选人这会儿沙漏停着，不折寿元 · 存档只留本机 | 身份卡底部 `.fr-note`；同时 `busy` 真暂停沙漏 | 固定说明（不改） |
| 测灵根结果 · 下一步 | 测完灵根后打开/刷新测灵石面板 | 下一步：十八岁那年立愿（结丹 / 报仇 / 护山 / 寻人）；想先备药，就往南去迷雾森林采药。（已立愿后取 `life.nextStep` 的 label + sub） | 测灵根面板正文 | 固定说明（不改） |

统一约束：
- 同一时间只存在 1 个引导层：面板/事件卡/命格浮层/达成年牌/云游归来/首局层打开时 `#hour-guide` 自动收起；面板内提示只嵌正文、不盖按钮。
- 浮层卡片 `pointer-events: none`，只有按钮可点；点击不会挡住底下的界面操作。
- 每条一次性提示写入 `localStorage['lingxu.hour.v1']` 的 `done[key]`；`introDone` / `earlyClosed` 各只收一次。

## 3. A-16 遗留项（F-05 卡面）收口

| 项 | 改前 | 改后 | 证据 |
|---|---|---|---|
| 身份页计时 | 停在身份层时背景仍翻年 | `busy` 增加 `body.first-run`（覆盖身份层与「第一笔已落」），并写明「选人这会儿沙漏停着」 | 浏览器实测 `?first=1&yearms=200`：等待 1.2s 后 `year 16 → 16`；`1440/390-01-firstrun-identity.png` |
| 跳过引导后的择路保底 | `skipped` 时 `guideWayDue()` 永 false | 去掉 skipped 判断，只按 `!way && year >= 20` 保底补择路卡 | 浏览器注入 `skipped=true`、`year=20`、`way=null`：`__guide.wayDue()` 返回 `true` |
| 窄屏 ≤820 下一步入口 | `#btn-guide-step` 在 ≤820 被 CSS 隐藏，非舆图无底栏 | 保留原 HUD 不动（避免撞 390 资源条），用 `#hour-guide` 独立一行常驻「下一步 + 带我去」 | `390-12-next-entry.png`，实测 `scrollWidth - innerWidth = 0` |
| 测灵根后的方向冲突 | 固定写「往南进迷雾森林」 | `gateNextLine()` 未立愿时只指立愿与可选采药；已立愿读 `life.nextStep` | `1440/390-11-spirit-next.png` |
| 「首十分钟」口径 | 面板写「首十分钟 · n/7」 | 拆为「第一段 · 先做这三件（0/3）」+「这一世 · 随缘的事（0/4）」 | `1440/390-10-guide-first-three.png` |

## 4. 截图（1440×900 与 390×844 各 12 张）

目录：`docs/review/F-05/`；由 headless Chromium CDP 加载本地打包后的 `scenes.html` + `src/scenes.js` 生成（状态用 localStorage/调试口注入，**自动走查，非真人**）。24 张均实测 `document.documentElement.scrollWidth - innerWidth === 0`，运行期 console error 0。

| 状态 | 1440 | 390 |
|---|---|---|
| 首局身份页（沙漏停着） | `1440-01-firstrun-identity.png` | `390-01-firstrun-identity.png` |
| 第一年账本一句 + 主行动按钮 | `1440-02-year1-intro.png` | `390-02-year1-intro.png` |
| 前三年目标 + 因果开链提示 | `1440-03-early3-goal-ledger.png` | `390-03-early3-goal-ledger.png` |
| 六行动一次性提示 | `1440-04-tip-actions.png` | `390-04-tip-actions.png` |
| 云游一次性提示 | `1440-05-tip-yujian.png` | `390-05-tip-yujian.png` |
| 人物页 · 人情/送礼提示 | `1440-06-panel-gift.png` | `390-06-panel-gift.png` |
| 炼丹房 · 丹道提示 | `1440-07-panel-alchemy.png` | `390-07-panel-alchemy.png` |
| 破境 · 破境提示 | `1440-08-panel-break.png` | `390-08-panel-break.png` |
| 因果 · 因果账提示 | `1440-09-panel-ledger.png` | `390-09-panel-ledger.png` |
| 入门面板「第一段 · 先做这三件」 | `1440-10-guide-first-three.png` | `390-10-guide-first-three.png` |
| 测灵根结果 · 统一下一步 | `1440-11-spirit-next.png` | `390-11-spirit-next.png` |
| 桌面补一条因果浮层 / 窄屏下一步入口 | `1440-12-tip-ledger.png` | `390-12-next-entry.png` |

## 5. 验收命令与原始输出摘要

```text
$ node --check src/scenes.js
（退出码 0）

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
... OK 剑狱账只多一行、runs 只 +1（退出码 0）

$ node scripts/test-goals.mjs
PASS 41 · FAIL 0
五幕目标验收通过。

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====
```

浏览器断言（headless Chromium CDP，独立于真人试玩）：
- 首局身份页 `yearms=200` 等 1.2s：`year 16 → 16`（沙漏暂停）。
- `lingxu.guide.v2 skipped=true` + `year=20` + `way=null`：`__guide.wayDue() === true`。
- 六行动提示关闭后 `done={"actions":1}`，刷新 `syncHud` 不再出现；下一条因果账提示按同一层排队出现。
- 新手指引 6 条分别在各面板/舆图只出现一次；人物页关闭后重开不再出现。

## 6. 未做 / 限制

- 未改账本链排期与前三岁可见性（W5-VF2 范围）；本卡只在引导文案里提示「点顶部因果能看见，到期后宽限 12 年」。
- 未改 390 命格/资源条（W5-VF2 范围）；`updateLifeGoalBar` 仅在普通面板打开时收起目标条，避免与面板内提示/操作区叠层，事件卡仍保留 G-11 常驻条。
- 未改 `src/life.js`、`src/data_*`、`src/style.css`；`test-first-hour` 的 88/0/1 与 `validate-content` 的 ERROR 0 / WARN 2 保持改前口径。
- 截图是状态注入的自动走查，不是真人试玩或留存数据。

## 7. 交付与远端证据

- 分支：`deliver/F-05`（基线 `lingxu/integration` @ `567f690`）
- 交付文件：`src/scenes.js`、`scenes.html`、`docs/review/F-05/*.png`、`docs/handoff/REPORT_F-05.md`
- 代码/截图提交：`f784c1bec4a90e9646293d3ade5f3cc170374dea`
- 推送结果：`deliver/F-05` 新建并快进成功（未遇 403）；本报告为紧随其后的回填提交，远端分支 HEAD 以最终 `git ls-remote` 为准。

```text
$ git rev-parse HEAD
f784c1bec4a90e9646293d3ade5f3cc170374dea

$ git ls-remote origin refs/heads/deliver/F-05
f784c1bec4a90e9646293d3ade5f3cc170374dea	refs/heads/deliver/F-05
```
