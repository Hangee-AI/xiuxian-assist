# REPORT_G-07 · 十二结局收口

**碰热文件**：`src/life.js`、`src/scenes.js`、`scenes.html`（另 `src/craft.js` 一行卡外修复，见 §4）。
- `src/life.js`：`s06_zhao` 加 `noStale`；`s17_well.when` 放宽为 `ok && (realm≥1 || year≥70)`；`endingOf` 后新增 `ENDING_ORDER / ENDING_GUIDE / endingOutlook / endingOptionPreview`；`deathEnding` 增 `departed → 出`；`gateInner` 后新增 `gateReady`。未改 `endingOfBase` 既有优先级与判词。
- `src/scenes.js`：`optChips` 增结局选项 chip；`showEventCard` 增 `endingCardNote`；`panelTribulation` 增「结局预判」与第一问「上过台不再落传」提醒；`loop` 门后改用 `life.gateReady`；`panelCodex` 增十二结局「已见/未见」图鉴块。未改 `drawEvent / nextBeat / 年度行动` 排期。
- `scenes.html`：文件末尾追加 `.ev-ending-note / .end-outlook / .end-cx-*` 样式与 640px 断点。
- 卡外：`src/craft.js` `applyEff` 一行（邪门机缘卡拜师 `xie`，修「魔」实卡不可达）；`scripts/test-endings.mjs` 新增 E/F 组；新增 `scripts/sim-endings.mjs`；新增 `docs/handoff/G-07/raw/*`、`docs/review/G-07/*`。

- 基线：`lingxu/integration` @ `8f0f71f`
- 分支：`deliver/G-07`
- 代码/测试/截图提交：`5c9b78b604e1a647fed82894db22fd7ba6b2ca74`（本报告为其后单独提交）
- 结论：**PASS**（12/12 结局实卡可达；40 世全部落在 12 结局、单一结局最高 17.5%；门禁全绿）

---

## 0. 一句话结论

修通 4 处实卡可达/锁死问题（「魔」邪门 track 被 `learnPath` 覆回 orth；`s06_zhao` 被过期跳过导致「推」无 met.zhao；`s17_well` 对 realm 0 不可见；`departed` 只走 `showDeath` 不走 `settleDeath`），并把「最后一两步」做成可读：`s13_truth / s17 / q2_71 / q2_73 / s18 / s19 / q2_72 / GATE_CARD` 每个选项挂「结局 →「X」」提示，渡劫台显示「结局预判」，百册新增十二结局「已见/未见 + 达成路径」。`test-endings` **99 PASS / 0 FAIL**（新增 12 条实卡可达 + 可读性断言）；40 世模拟 **12 类全见**（max 17.5%）。

---

## 1. 十二结局达成路径（只用既有字段 / 既有卡；不新增系统字段/人物/物品）

优先级仍按 `endingOfBase`：出 → 雷 → 灯 → 井 → 魔 → 还 → 推 → 回 → 账 → 碑 → 无名；`传` 走大限页 `deathEnding`。

| # | key / 名 | 达成路径（既有字段与卡） | 40 世次数 | 占比 |
|---:|---|---|---:|---:|
| 1 | `stele` 碑 | `tribulation.ok` + `s13_truth`「我上去」→ `flags.resolve='up'` + 账净（`ledgerMood.refused/lapsed=0` 且到期 <2） | 7 | 17.5% |
| 2 | `return` 还 | `s07_stele`「拓下来一张」`stele` + `s11_book`「照他写的路走」`book` + `s12_cave`「问他」`cave` → `s13_truth`「地脉能不能不填」`resolve='cut'` + 渡劫成功 | 3 | 7.5% |
| 3 | `push` 推 | `s06_zhao` 任一选项（写 `met.zhao`）→ `s13_truth`「换一个人上去」`resolve='swap'` + 渡劫成功 | 3 | 7.5% |
| 4 | `back` 回 | `s13_truth`「我不去」`resolve='flee'` + 渡劫成功 | 2 | 5.0% |
| 5 | `nameless` 无名 | 渡劫成功但 `resolve` 缺失/`blind`（如渡劫后未答 `s13_truth`） | 2 | 5.0% |
| 6 | `thunder` 雷 | `state.tribulation.ok === false`（重试用尽/余寿不足 20） | 5 | 12.5% |
| 7 | `out` 出 | `realmIndex>=4`（化神）+ `daoOf>=900` + `life.mind.length===0` + 旧册图鉴 `got/all >= gateCodexRatio`（默认 0.4，部分命格 0.25/0.3）→ `gateReady` 成立 → `gateOpen` → `GATE_CARD`「走出去」`flags.departed` | 1 | 2.5% |
| 8 | `bound` 账 | 渡劫成功 + `resolve='up'` + `dirtyOf`（`refused>=1 || lapsed>=1 || due>=2`） | 7 | 17.5% |
| 9 | `well` 井 | 渡劫成功 → `s17_well`（69 岁）或 `q2_71_lastwatch`（71 岁）「守下去」→ `flags.well_guard` | 3 | 7.5% |
| 10 | `lamp` 灯 | 渡劫成功 → `q2_73_lastlight`（74 岁）「送到孤峰下」或 `s18_last`（75 岁）「把最后一盏灯留给守台老人」→ `flags.lamp_keeper`（灯在井前判） | 2 | 5.0% |
| 11 | `demon` 魔 | 邪门丹/符/阵 `craft.paths.*.track==='dark'`（真实 `DARK_CARDS`：`d_dan/d_fu/d_zhen`）+ `l.karma>=6` + `resolve='up'` + 渡劫成功 | 2 | 5.0% |
| 12 | `heir` 传 | 从未登台（无 `state.tribulation` 且无 `life.flags.tribStarted`）+ 寿终 + `heirEnding`（`fates.heirAllowed` 且 `disciple.alive || flags.heir || 情种生死之交`；`s19_heir / q2_72_heir`「写下来」写 `flags.heir`） | 3 | 7.5% |

**40 世合计 40/40 落在十二结局内，单一结局最高 17.5%（≤60%）。** 完整输出见 `docs/handoff/G-07/raw/sim-endings-40.txt` / `.json`。

---

## 2. 可达性修复（原先不可达 / 易锁死的 4 处）

1. **「魔」实卡不可达（P0）**：`data_dark.js` 的 `d_dan / d_fu / d_zhen` 选项 `eff={learn, track:'dark'}` 经 `craft.applyEff` 时先写 `track:'dark'`，随后 `learnPath(state, p, p)` 用 `p` 当师父把 `track` 覆回 `'orth'`（且 `drawPathCard` 还会跳过已学同门），正常流程永远 `darkTrackOf=false`。修：`craft.js` 按 `eff.track==='dark' ? 'xie' : p` 传师父。`test-endings` E10 走真实 `craft.drawPathCard` / `d_dan` 选项断言 `trackOf(s,'dan')==='dark'` 且落「魔」。
2. **「推」易锁死**：`s06_zhao` 原非 `noStale`，闭关/排期一挤过 40 岁整卡过期，`met.zhao` 无来源；`s13_truth` 的 swap 选项（`cond: met.zhao`）永久消失。修：`s06_zhao` 加 `noStale: true`（`goneOk` 已有，赵阈离场也能见）。
3. **「井」对练气流锁死**：`s17_well.when` 原要求 `realm>=1`，渡劫成功但未破境（realm 0）永远见不到井口；按 S-06 B 列放宽为 `ok && (realm>=1 || year>=70)`。
4. **「出」结算不统一**：`settleDeath` 原先不认 `departed`（只有 `showDeath` 特判），模拟器/统一结算会漏「出」。`deathEnding` 增 `departed → endingOf` 分支，`showDeath` 的 `showDeparture` 保持；门后条件抽成 `life.gateReady(state)` 供 `scenes.js` 与测试共用。

> 未新增 state 顶层字段、未新增人物/物品/系统；只用了既有 `l.story.flags / l.flags / craft.paths.*.track / l.karma / l.mind / l.ledger* / codex`。

---

## 3. 结局前可读（最后一两步不黑箱）

- **`endingOutlook(state)`**：给出 `current`（已登台/已化神/传/未竟）与登台前 `pass`（雷散）/`fail`（雷落）的 key+title；渡劫台「还差一点」与「登台」两屏都渲染 `.end-outlook`「结局预判」卡，并写明 69 岁井 / 74–75 岁灯 / 账 / 业 / 邪门道途会怎样改判。
- **`endingOptionPreview(state, card, opt)`**：副本跑选项 fx（固定随机、不碰真档），只对结局抉择卡返回；`optChips` 在按钮上显示 `结局 →「碑/还/推/回/井/灯/传/出」· 条件`（s13_truth、s17_well、q2_71、q2_73、s18_last、s19_heir、q2_72、GATE_CARD）。
- **`endingCardNote(card, l)`**：
  - `s07/s11/s12`：显示「还」三线索 ✓/·（剑碑拓字 / 抄册 / 问洞）；
  - `s13_truth`：三线索清单 + 当前若登台成功/雷落预判 + 「之后 69 守井、74–75 接灯仍可改写」；
  - `s17/q2_71`：选「守下去」→ 井，灯可改；`q2_73/s18`：接灯 → 灯，最后一次；`s19/q2_72`：写下来 → 传；已上过台会明说「不改判」；
  - `GATE_CARD`：走出去 → 出 / 转身回山 → 门不再开；
  - 渡劫第一问屏另加提醒：「答下第一问就算上过台，此后寿终不再落传；未答完三问离开只停未竟」。
- **百册图鉴**：`panelCodex` 新增「结局 · 十二类」`endingCodexSection`，12 张卡分别显示 **已见 / 未见** + 达成路径（已见显示路径，未见显示「线索：…」），数据来自 `codex.unlocked` + `life.ENDING_GUIDE`。

---

## 4. 改了什么（文件级）

| 文件 | 改动 |
|---|---|
| `src/life.js` (+94/−2) | `s06_zhao noStale`；`s17_well.when`；`ENDING_ORDER` / `ENDING_GUIDE`（12 条）；`endingOutlook`；`endingOptionPreview`；`deathEnding departed→出`；`gateReady` |
| `src/scenes.js` (+92/−10) | `ENDING_OPTION_CARDS` + `optChips` 结局 chip；`endingCardNote`；`panelTribulation` 结局预判 ×2 + 第一问提醒；`loop` 门后 `gateReady`；`endingCodexSection` + `panelCodex` 接入 |
| `scenes.html` (+21) | 末尾追加 `.ev-ending-note / .end-outlook / .end-cx-*` + 640 断点 |
| `src/craft.js` (+4/−1) | `applyEff` 邪门卡传 `xie`（魔实卡可达修复；见 §2.1） |
| `scripts/test-endings.mjs` (+258/−2) | E01–E13 十二结局实卡可达 + 十二项图鉴一致；F01–F06 预判/选项提示/图鉴已见未见/源码接线；合计 99 PASS |
| `scripts/sim-endings.mjs`（新） | 40 世可复跑模拟（真实 life/craft/spirit/codex；`--runs --seed --verbose --json`） |
| `docs/handoff/G-07/raw/*`（新） | 各门禁原始输出 + `sim-endings-40.txt/json` |
| `docs/review/G-07/*`（新） | 1440×900 / 390×844 各 10 张实机截图 |

**未碰**：`src/data_*`（含 `data_ledger*`、`data_dark`、`data_events*` 任何内容/排期）；未改 `drawEvent` 顺序、`nextBeat`、年度行动、章节卡、账本链排期；未跑 vite / build-* / release-check / publish.sh；未部署。

---

## 5. 40 世模拟口径与结果

`node scripts/sim-endings.mjs --runs=40 --seed=20261216`

- 每世真实调用 `newLife / rollSpirit / initWorld / drawEvent / drawSideEvent / applyOption / nextBeat（drainStory 同路径）/ mindSceneCall / craft.drawPathCard / craft.craft / resolveAction / breakthrough / seclude / breakthrough / settleDeath`；40 世共用一份 localStorage（百册跨世累计，同真实游戏）。
- 玩家轮廓：碑 8 / 账 3 / 还 3 / 推 3 / 回 3 / 井 3 / 灯 2 / 魔 2 / 传 3 / 无名 2 / 雷 3 / 出 2 / 常 3（共 40；每世由真实选项与真实掷骰决定落点，不硬塞终局 key）。
- **「出」的口径**：门后要求跨世百册 4 成；第 35–36 世按「老档（既有旧册 4 成门槛）」跑（`codex.record` 记既有 `CATS` 条目补门槛），其余 38 世从空档累世；2 世中 1 世成功化神+900+门开 → 出。这符合 G-05 把「出」定义为跨世图鉴终局的设计；非门后结局均为当世真实状态。

| 结局 | 次数 | 占比 |
|---|---:|---:|
| 账 bound | 7 | 17.5% |
| 碑 stele | 7 | 17.5% |
| 雷 thunder | 5 | 12.5% |
| 还 return | 3 | 7.5% |
| 推 push | 3 | 7.5% |
| 井 well | 3 | 7.5% |
| 传 heir | 3 | 7.5% |
| 回 back | 2 | 5.0% |
| 灯 lamp | 2 | 5.0% |
| 魔 demon | 2 | 5.0% |
| 无名 nameless | 2 | 5.0% |
| 出 out | 1 | 2.5% |

原始输出：`docs/handoff/G-07/raw/sim-endings-40.txt`（含 codex totals）与 `.json`。

---

## 6. 验收命令与原始输出摘要

```text
node --check src/life.js src/scenes.js src/craft.js scripts/test-endings.mjs scripts/sim-endings.mjs   → OK
node scripts/test-endings.mjs      → ===== 99 PASS / 0 FAIL =====
node scripts/validate-content.mjs  → ERROR 0 · WARN 2（WARN 与改前同）
node scripts/test-ledger.mjs       → ===== 222 PASS / 0 FAIL =====
node scripts/test-first-hour.mjs   → PASS 88 · FAIL 0 · WARN 1（既有 Ⅲ-7）
node scripts/test-save.mjs         → ===== 15 PASS / 0 FAIL =====
node scripts/check-chain.mjs       → OK（退出码 0）
node scripts/sim-endings.mjs --runs=40 --seed=20261216 → 12 类全见，max 17.5%
node scripts/test-fates.mjs        → 87 PASS / 0 FAIL（附带回归）
node scripts/test-codex.mjs        → 80 PASS / 0 FAIL
node scripts/test-alchemy.mjs      → PASS
node scripts/test-actions.mjs      → 75 PASS / 0 FAIL
```

原始文件：`docs/handoff/G-07/raw/test-endings.txt`、`validate-content.txt`、`test-ledger.txt`、`test-first-hour.txt`、`test-save.txt`、`check-chain.txt`、`sim-endings-40.txt`。

---

## 7. 截图（1440×900 / 390×844 各 10 张）

`docs/review/G-07/`：
- 结局页 7 张 ×2：`stele`（碑/飞升族）、`return`（还/归隐族）、`bound`（账/飞升族）、`well`（井/寿尽族）、`thunder`（雷/陨落族）、`heir`（传/寿尽族）、`out`（出/离山页）`-1440.png` / `-390.png`；
- 图鉴：`codex-1440.png` / `codex-390.png`（百册 · 结局十二类，已见 5/12 + 未见 7/12 + 达成路径/线索）；
- 结局预判：`trib-1440.png` / `trib-390.png`（渡劫台 · 登台「结局预判」：若雷散「碑」/若雷落「雷」）；
- 结局线索与选项提示：`s13-1440.png` / `s13-390.png`（`s13_truth` 三线索 ✓ + 四选项各自「结局 → 碑/回/推/还」）。
- 采集：本地静态服务（`scenes.html` / `src` 映射）+ Chromium headless；控制台 `pageerror` 0；素材缺省走既有兜底（部分背景 404 不影响面板/排版）。

---

## 8. 未做 / 限制 / 待 lead

1. **「出」仍是跨世终局**：单世空档（图鉴 0）走不到门后，需要既有百册 4 成门槛（G-05 设计）；40 世模拟中 2 世按老档百册 4 成跑，1 世落「出」。若 lead 要「首世也能出」，需另调 `gateRatio`/`GATE_DAO` 数值，本卡未擅自放宽。
2. **`传` 的「上过台」界定沿 F-02**：答下第一问即算上过台，未答完离开落「未竟」；本次只把这一点在 Q1 屏写明，未改判定（`test-endings` D3c 仍断言 unfinished）。
3. **`s13_truth` 方向一选定终身**：`resolve` 仍只写一次；本次以选项「结局 →「X」」+ 线索清单消除黑箱，未新增「反悔」卡或字段（避免碰事件排期/G-11 边界）。
4. **未改 `src/codex.js` / `src/data_*`**；图鉴十二结局块在 `scenes.js` 内以 `codex.unlocked + life.ENDING_GUIDE` 渲染，旧册 10 类结构不动。
5. **未跑** `vite / build-* / release-check / publish.sh`（按角色约定）；未部署、未 push main。
6. **推送**：见 §9；若 403 按约定停手交 bundle，不重试。

---

## 9. 委托 / 远端证据

- 本地实现提交：`5c9b78b604e1a647fed82894db22fd7ba6b2ca74`（`feat(G-07): 十二结局收口…`）
- 报告提交：紧随其后的 `docs(G-07): REPORT_G-07` 提交（本文件）
- 远端分支：`deliver/G-07`；推送成功（无 403）。
- `git ls-remote` 原始输出（回填时远端 = 报告提交 `932ac8b`）：

```text
932ac8b03d5827b23221e524725fff599a68fb97	refs/heads/deliver/G-07
```

- 本地 `git rev-parse HEAD` 原始输出（回填时）：

```text
932ac8b03d5827b23221e524725fff599a68fb97
```

- 说明：上述 `932ac8b` 为代码 + 本报告首次推送的提交；随后仅追加本条 ls-remote 回填（docs-only）再推一次，代码/测试/截图未变。原始记录见 `docs/handoff/G-07/raw/git-info.txt`。
- 交付：`deliver/G-07` 已推远端（`https://github.com/Hangee-AI/xiuxian-assist/tree/deliver/G-07`）。
