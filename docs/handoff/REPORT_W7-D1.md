# REPORT_W7-D1 · 试炼斗法 2.0（出招/拆招）

- 日期：2026-12-18（Asia/Shanghai）
- 交付分支：`deliver/W7-D1`（基于 `lingxu/integration@2d1fa4f`，未推 `integration`/`main`，未 force）
- 依据：`docs/handoff/DISPATCH_W7_BRILLIANT.md` D1 完整卡面（main@`b348172`）、`docs/handoff/RULINGS_2026-12-18.md`（含 R-18-08）
- 范围：只做 D1；未碰 D2/D3/D4/D5/D6/D7，未改路由、存档 key、版本号（仍 `0.4.0`）、内容数字口径

> **碰热文件顶部标注段**
> - 碰热文件：`src/life.js`、`src/scenes.js`、`scenes.html`。
> - `src/life.js`：`L105-106` 接入 2.0 状态机；`L1977-1991` `startDuel` 按 `mode:'v2'` 分流；`L2004-2013` `duelActions/duelIntentView/duelStep` 按 `duel.v===2` 分派；`L2272-2294` `duelOfferForAction` 新增 `opts.mode==='v2'`（17–19 岁口径）；`L13035` `resolveAction` 透传 `opts`。
> - `src/scenes.js`：`L1892` 年度行动以 `{mode:'v2'}` 结算；`L1970-2076` 卡牌斗法浮层 2.0 渲染（意图框/拆招标记/二选一）；`L2082-2090` `openCardDuel` 固定 `mode:'v2'`；`L2114-2161` 出招 360ms 反馈与拆招闪动；`L2189-2195` 数字键按当前选项数；`L4632/L4666` 剑冢面板与注释改 2.0 文案。
> - `scenes.html`：`L2632` 注释；`L2698-2704` `.cd-intent-box`；`L2717-2730` `.cd-actions.v2` / `.cd-act.counter` / 拆招闪动（全部只增 `.cd-*`）。
> - **未动**：`src/duel.js`（旧实时人命斗法浮层）与 `.dc-*` 样式；`src/data_duel.js`、`src/duel_cards.js`（旧 5 回合六式状态机）原样保留。

## 1. 改了什么

| 文件 | 改动 |
|---|---|
| 新 `src/duel_v2.js` | 斗法 2.0 纯状态机：`DUEL_V2_ROUNDS=3`；`DUEL_V2_OFFERS` 固定三回合二选一（第 1 回合 攻/守，第 2 回合 攻/术，第 3 回合 守/术）；`DUEL_V2_COUNTERS` 拆招关系（攻克蓄势/汲血，守克出招/重击，术克守势/虚招）；`DUEL_V2_SKILLS` 五行术式（金破护体/木回血/水护体/火灼烧/土厚护体）；`createDuelV2` / `duelV2Actions` / `duelV2IntentView` / `duelV2Choose`。三回合封顶、打空/气血见底提前分胜负，三回合后按气血比 + 势差定胜负。 |
| `src/life.js` | `startDuel` 支持 `mode:'v2'`（默认仍走旧 `createCardDuel`，保证既有 115 条与其它测试路径不变）；`duelActions`/`duelIntentView`/`duelStep` 按 `duel.v===2` 分派；`duelOfferForAction` 增加 `opts.mode==='v2'` 口径：首次节拍 17 岁起、17–19 岁可遇；`resolveAction` 透传 `opts`。胜/负/退、奖励、旧伤、折寿、仇账、命格/福缘/护身符保底全部沿用原 `duelSettleCard`。 |
| `src/scenes.js` | `openCardDuel` 走 2.0；浮层显示「第 X / 3 回合 · 出招拆招」、敌方意图框（意图名/提示/预计伤害/拆招建议）、二选一按钮、克制选项高亮与「拆招」角标；点击后 360ms 反馈再翻结果；数字键 1–2；结算区沿用原胜/负/退与奖励清单。年度行动以 `{mode:'v2'}` 结算，首世 17–19 岁可遇。 |
| `scenes.html` | 只增 `.cd-*` 2.0 样式（意图框、二选一网格、拆招高亮/角标/闪动）；未改 `.dc-*` 与旧浮层样式。 |
| `scripts/test-duel.mjs` | 保留既有 115 条断言原样通过；新增 Ⅶ/Ⅷ 两节 84 条断言（2.0 规则/拆招/五行术/三回合边界/十六对手/40 场随机/胜场奖励/负场不清空/保底/首世 17–19 岁触发/五种子模拟），合计 **199 PASS / 0 FAIL**。 |
| 证据 | `docs/review/w7/D1/`：1440/390 改前改后截图、`feel-data.json`、录屏 `duel-v2-playthrough-1440.mp4`、`logs/test-duel.log`、`logs/gates-summary.log`、`logs/node-check.log`。 |

### 2.0 规则摘要

- **3 回合 × 每回合 2 选 1**：每回合只给 2 个按钮，全部来自「攻 / 守 / 术」，三回合恰好把三式各覆盖两次。
- **明示敌方意图**：对手意图取自身套路前 3 式，界面写清意图名、提示、预计伤害与「拆招：守/术/攻」。
- **出招拆招**：攻克蓄势（打断）与汲血（截断回血）；守克出招/重击（减伤 65% 并反击）；术克守势（破开护势）与虚招（势不被削）；五行术另有回血/护体/灼烧/破护体差异。
- **3 回合定胜负**：最多 3 回合；打空敌气血判胜、己方气血见底判负；满 3 回合按气血比 + 势差定胜负，必分胜负。
- **保留**：失败不清空（原有进度/资源保留，UI 气血保底 ≥1，旧伤/折寿/仇账照旧）；自动保底（攻/守/术不耗袋中资源，永远两式可选、不会无招可出；命格/福缘/护身符结算照旧）；奖励（胜场灵石/剑意/道行等原表不变）。

## 2. 改前 → 改后

| 项 | 改前（`lingxu/integration@2d1fa4f`） | 改后（`deliver/W7-D1`） |
|---|---|---|
| 斗法规则 | 5 回合封顶 × 6 式（攻/守/借势/用符/服丹/退） | **3 回合 × 每回合 2 选 1（攻/守/术）**，明示意图与拆招 |
| 回合/选项 | `第 1 / 5 回合`，6 按钮（含 0 符/0 丹禁用项） | `第 1 / 3 回合 · 出招拆招`，固定 2 按钮，全部可用 |
| 敌方意图 | 单行「动向 · 出招 / 寻常一击」 | 意图框：意图名 + 预计伤害 + 提示 + **拆招建议** |
| 年度行动首世首场 | 19 岁前不触发、首次节拍 20 岁 | 2.0 口径 **17 岁起可遇**（首世 17–19 岁；旧默认路径仍 19/20） |
| 每场实测时长 | 5 回合（未单测时长） | 模拟真人 5s/回合思考：**中位 17.33s**（17.11–17.41s，5 场）；快速自动点击中位 2.65s |
| `test-duel` | **115 PASS / 0 FAIL** | **199 PASS / 0 FAIL**（原 115 条全保留 + 新增 84 条） |
| `.dc-*` 样式 / `src/duel.js` | 旧浮层与 `.dc-*` | **未改动**（diff 0） |
| 相关门禁 | — | `validate-content` ERROR 0/WARN 2；`check-chain` OK；`release-check` 全部通过；`test-actions` 75/0、`test-first-hour` 88/0/1、`test-endings` 99/0、`test-save` 15/0、`test-shijing` 125/0、`test-fates` 87/0、`test-alchemy` 125/0、`test-breaking` 108/0、`test-way-fallback` 21/0 |
| 1440/390 布局 | 6 按钮，390 无横向溢出 | 2 按钮，1440/390 均无横向溢出、无 pageerror；截图见证据 |

## 3. 复跑命令（真实输出）

```bash
cd /workspace/xiuxian-assist
node --check src/duel_v2.js && node --check src/life.js && node --check src/scenes.js && node --check scripts/test-duel.mjs
node scripts/test-duel.mjs
node scripts/test-actions.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/test-save.mjs
node scripts/test-shijing.mjs
node scripts/test-fates.mjs
node scripts/test-alchemy.mjs
node scripts/test-breaking.mjs
node scripts/test-way-fallback.mjs
node scripts/validate-content.mjs
node scripts/check-chain.mjs
node scripts/release-check.mjs
npm run build:all
```

关键真实输出：

```text
$ node scripts/test-duel.mjs
...
PASS Ⅶ-47 2.0 十六对手三回合内全部收场 · 均 3.0 回合 · {"win":16,"lose":0,"flee":0}
PASS Ⅶ-50 2.0 四十场随机无卡死 / 无 NaN · 均 3.0 回合
PASS Ⅶ-51 2.0 乱打会有输有赢 · {"win":29,"lose":11,"flee":0}
PASS Ⅷ 2.0 首世 seed 9001 17–19 岁遇到斗法 · 年岁 19,25,35,45,51,61,67 · 7 场 · 对手 beast_ape、robber、bounty_hunter
PASS Ⅷ 2.0 首世 seed 9138 17–19 岁遇到斗法 · 年岁 17,27,37,47,57,67,77 · 7 场 · 对手 sect_mate、bounty_hunter
PASS Ⅷ 2.0 首世 seed 9275 17–19 岁遇到斗法 · 年岁 18,30,40,50,57,67 · 6 场 · 对手 bounty_hunter、beast_ape、sect_mate
PASS Ⅷ 2.0 首世 seed 9412 17–19 岁遇到斗法 · 年岁 17,25,35,42,53,64,68,74,84 · 9 场 · 对手 mirror_self、robber、sect_mate、beast_ape、bounty_hunter
PASS Ⅷ 2.0 首世 seed 9549 17–19 岁遇到斗法 · 年岁 17,28,38,48,58,65,75 · 7 场 · 对手 sect_mate、mirror_self、robber、bounty_hunter
===== 199 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node scripts/release-check.mjs
全部通过

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1（既有 Ⅲ-7）

$ npm run build:all
exit 0（dist 构建通过）
```

手感实测（`docs/review/w7/D1/feel-data.json`，Playwright headless Chromium，1440×900，`sect_mate`）：

```text
模拟真人 5s/回合思考（5 场）：17.41 / 17.33 / 17.34 / 17.11 / 17.15 s
  → 中位 17.33 s（目标 15–25 s），每场 3 回合，全部收场
快速自动点击（5 场）：中位 2.65 s（仅用于对照响应下限）
点击→界面更新：约 0.57–0.71 s（含 360ms 出招反馈）
pageerror：0
```

浏览器实机（1440/390）：

```text
after 1440: 第 1 / 3 回合 · 出招拆招；buttons=["attack","guard"]；counter=["guard"]；intentBox=true；scrollW=1440/innerW=1440
after 1440 r2: 第 2 / 3 回合；buttons=["attack","skill"]；敌方意图·守势；拆招：术
after 390:  第 1 / 3 回合；buttons=["attack","guard"]；scrollW=390/innerW=390；无横向溢出
pageerror：0
```

## 4. 证据路径（`docs/review/w7/D1/`）

- 改前 1440：`before-duel-start-1440.png`、`before-duel-round2-1440.png`
- 改前 390：`before-duel-start-390.png`、`before-duel-round2-390.png`
- 改后 1440：`after-duel-start-1440.png`、`after-duel-round2-1440.png`、`after-duel-result-1440.png`
- 改后 390：`after-duel-start-390.png`、`after-duel-round2-390.png`、`after-duel-result-390.png`
- 录屏：`duel-v2-playthrough-1440.mp4`（20.9s，含开局/三回合出招拆招/结算）
- 手感数据：`feel-data.json`
- 日志：`logs/test-duel.log`（199/0 全文）、`logs/gates-summary.log`、`logs/node-check.log`

## 5. 残留待拍板 / 已知限制

1. **旧引擎去留**：为满足「既有 `test-duel` 115 条不能破坏」，旧 5 回合六式 `src/duel_cards.js` 与 `life.startDuel` 默认路径原样保留；当前 UI 全部显式走 `mode:'v2'`。是否在 1.0 后清理旧引擎、以及是否把其它非 UI 调用方也切到 v2，待 lead 定。
2. **17–19 岁口径作用域**：`duelOfferForAction` 仅在 `opts.mode==='v2'` 时把首次节拍提前到 17 岁（旧默认路径仍 19/20，保护既有断言）；年度行动 UI 已传 `{mode:'v2'}`。若有非 UI 脚本直接调 `duelOfferForAction` 期待 17–19 岁，需同样传 `mode:'v2'`。
3. **符/丹在 2.0 中不消耗**：2.0 卡面为攻/守/术二选一，未把「用符/服丹」做成第三/第四按钮；`duelSettleCard` 的符丹结算与旧引擎仍保留。若 lead 要求 2.0 也要能烧符服丹（或把「自动保底」做成自动服丹），需再定交互。
4. **「自动保底」实现口径**：本次按「失败不清空 + 两式永远可用（攻/守/术不耗资源）+ 三回合必分胜负 + 原有命格/福缘/护身符保底照旧」实现；未新增自动服丹/自动回血类新机制。
5. **P-30 截图脚本**：`docs/packaging/P-30-assets/scripts/capture_p30_shots.py` 的 SC-05 仍按旧「5 回合 / 6 按钮 / data-cd=attack」取景，不在 D1 范围，未改；后续重出商店截图时需同步为 2.0 二选一。
6. **未做**：D3 丹符手感、D5 破境演出、D2/D4/D6/D7 均未碰；未改内容数字口径（仍按 R-18-08）、未改版本号/路由/存档 key、未推 `integration`/`main`。
7. **推送状态**：`deliver/W7-D1` 已推送成功（未 force、未推 `integration`/`main`）。
   - `git push origin refs/heads/deliver/W7-D1:refs/heads/deliver/W7-D1` → `push_rc=0`（`* [new branch] deliver/W7-D1 -> deliver/W7-D1`）
   - `ls-remote` 实测：`deliver/W7-D1` = 首次交付提交 `02f6abd20c06e7dd3bbb8e8feffac99c72efbea2`（本回填文档提交随后快进，最终 tip 以 `ls-remote` 为准）
   - 同步核对：`lingxu/integration` 仍 `2d1fa4fec060c0daf404aae9ff39698c41dabf6d`、`main` 仍 `b3481726310f27e6ca13061634a942356891c92e`（均未动）
   - 未触发 403；token 仅用于临时 `GIT_ASKPASS`，未写入 remote/报告/日志，脚本已清理。
