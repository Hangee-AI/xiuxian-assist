# REPORT W7-TW · 首小时「文字墙」收敛

> 2026-12-19 · W7-TW · 基线 `lingxu/integration@1933538`（INT25） · 交付分支 `deliver/W7-TW`
> 范围：只改卡面 `body` 文本；不改字段结构、不新增人物/物品、不动选项 `t/res/fx/cond` 与抽卡/排期权重、不改路由与存档 key。
> 热文件：`src/life.js` 仅 1 行（`s01_gate` 的 `body` 字符串，非判定逻辑）；其余 25 个文件均为 `src/data_*.js` 的 `body` 字符串。

## 给用户的三行话

- 交了：按 16–30 岁首小时卡池 **659 张**逐张量了正文；基线 **>200 字 69 张、>300 字 45 张**。69 张全部编辑：正文主体拆到句界、背景与细节移到卡内「细看」折叠（`<details class="bio-fold">`），事实、物件、价钱、选项后果一条未删；改后可见正文 **>200 = 0、>300 = 0**，中位 **98 → 87**，被编辑的 69 张中位 **463 → 71**，总字数 30,222 → 30,360（+138 仅为 69 个「细看」标签）。
- 自检：`validate-content` **ERROR 0 / WARN 2**；`test-first-hour` **88/0/1**；`test-endings` **107/0**（基线实际 107，任务卡写的 99 为旧口径）；`test-ledger` **222/0**；`check-chain` OK；`build:all` exit 0；`release:check` **51 PASS / 1 FAIL**（唯一 FAIL 是基线既有 `W7-E2` 缺 `out`，改前后一致）；`sim-pace --runs=40` 实读中位 **29255 → 31003 字（79 → 83 分钟，未下降，+3.7 分钟；增量来自折叠内保留全文与标签字符按 sim-pace 原始字数口径计入）**；390×844 代表 12 张改前 12/12 卡内滚动、改后 **0/12 卡内滚动**、12/12 一屏内读完、`pageErrors=0`。
- 想请 lead 定：① **口径**：W7-A7 的 4/5/9 是整屏 `innerText`（含标题、选项、chips、键位提示）>200，不是 `body` 字段；本卡按任务「单卡正文」量 `body`（不含选项），改后正文 0 处 >200。若要求整屏 `innerText` 也 ≤200，必须改选项/chips 展示（动字段结构或判定），不在本卡范围；② 19 张带 CG + 多选项的 E1/E5 名场面，正文主体已压到 36–70 字，但 390 上因 CG 200px + 3 选项仍需卡内轻滚，已在 §5 单列；③ `sim-pace` 增加 3.7 分钟是否接受（内容未变薄，只是折叠全文与标签被计入原始字数）。

## 1. 口径与首小时卡池

- **首小时卡池（16–30 岁）**：`EVENTS`（含各 ext）+ `STORY` + `ORIGIN_PICK/GOAL_PICK/WAY_PICK` + 其它导出卡数组，去重、去 `debug`，且 `(ageMin ?? 16) ≤ 30 && (ageMax ?? 999) ≥ 16`。共 **659 张**。
- **正文口径**：
  - `body_visible_chars`：玩家首屏可见正文（`body` 去掉 `<details>…</details>` 折叠内文字、去 HTML 标签与空白后的字数）——本卡验收「>200 字」用这个口径；
  - `body_total_chars`：整段正文（含折叠内文字）；
  - `body_raw_len`：`body` 字符串原始长度（含 HTML 标签，`sim-pace` 口径）。
- **W7-A7 口径对照**：W7-A7 报的 1440×900 4 处 / 390×844 5 处 / 到 24 岁 9 屏，是可见主内容根 `innerText` 去空白后 >200（含选项与提示）。按 `body` 字段量，A7 走到的 9 张卡改前正文为 `s01_gate 203`、`y_moon 154`、`w_pick 150`、`wx_sword_1 133`、`wx_sword_2 129`、`e_flood 128`、`y_borrow 122`、`goal_pick 104`、`o_pick 79`，只有 `s01_gate` >200；本卡仍按任务「首小时 16–30 岁所有卡」把整池 69 张 >200 全部处理，不只修 A7 看到的几张。

## 2. 改前字数分布与 >200 / >300 清单

### 2.1 字数分布（659 张，首屏可见正文）

| 区间 | 改前 | 改后 |
|---|---:|---:|
| 0–50 | 102 | 107 |
| 51–100 | 235 | 299 |
| 101–150 | 207 | 207 |
| 151–200 | 46 | 46 |
| 201–300 | 24 | **0** |
| 301–400 | 5 | **0** |
| 401+ | 40 | **0** |
| **合计** | **659** | **659** |
| 中位 / p90 / max | 98 / 217 / 681 | **87 / 144 / 200** |
| >200 / >300 | **69 / 45** | **0 / 0** |

### 2.2 >200 卡分类（69 张，完整逐张见 CSV）

| 类别 | 张数 | 改前正文范围 | 改后可见正文范围 |
|---|---:|---:|---:|
| `lg_*` 账本开头 | 22 | 204–679 | 64–97 |
| `a2e15_*` W7-E1 高光 | 19 | 561–624 | 47–67 |
| `w75_*` W7-E5 名场面 | 12 | 567–681 | 36–70 |
| `a2e2_*` 游历 | 8 | 244–353 | 77–89 |
| `e13_*` 场景专供 | 5 | 259–272 | 81–87 |
| `a2e9_*` 中段 | 2 | 292–305 | 81–97 |
| `s01_gate` 主线 | 1 | 203 | 93 |

- 改前 >300 的 45 张全部落在上表前 3 类（`lg_*` 长开头、`a2e15_*`、`w75_*`）；改后均 ≤95 字（可见正文）。
- 完整清单：`docs/review/w7/TW/body-lengths-before.csv`（659 行，含 `over_200_visible` / `over_300_visible` 标记）、`body-lengths-after.csv`、`long-cards-before-after.csv`（69 张逐张对照）、`distribution.csv`。

## 3. 改了什么（编辑而非删减）

对 69 张 >200 字卡，只改 `body` 字符串：

1. **正文主体拆到句界**：按句号/问号/叹号/换行找句界，主体收在 **65 字（带 CG 卡）/ 95 字（无 CG 卡）** 以内；首句过短时在逗号/分号/冒号处补到 45 字以上，并把末尾逗号改成句号，保证首屏是一句完整的话。
2. **背景与细节移到「细看」折叠**：其余原文整段放进 `<details class="bio-fold"><summary style="min-height:0;padding:7px 10px">细看</summary><div class="bf-body">…</div></details>`；折叠使用 `scenes.html` 既有 `.bio-fold` / `.bf-body` 样式，不改 CSS、不改 `scenes.js`。玩家点「细看」可看全文。
3. **信息零删减**：69 张改前正文合计 30,222 字，改后（含折叠）30,360 字，差 **+138 字 = 69 × 「细看」2 字**；原句只做移位与句界/标点整理，没有删事实、物件、价钱、分支后果。
4. **未动选项**：`opts` 的 `t / res / fx / cond / ledger / duel` 全部原样；`validate-content` 的数值/链/引用检查全绿。
5. **去 AI 味**：没有新增总结句、排比句或形容词；保留原稿里的具体物与价钱（如「一罐三块灵石」「三十块灵石」「三枚灵石」「半块碎砖」等）。

## 4. 改前 / 改后核心对比

| 指标 | 改前（1933538） | 改后（W7-TW） | 变化 |
|---|---:|---:|---:|
| 首小时池 659 张可见正文中位 | 98 | **87** | −11 |
| 首小时池 p90 / max | 217 / 681 | **144 / 200** | −73 / −481 |
| 首小时池 >200 / >300 | 69 / 45 | **0 / 0** | −69 / −45 |
| 被编辑 69 张可见正文中位 | 463 | **71** | **−392（−84.7%）** |
| 被编辑 69 张 p90 / max | 592 / 681 | **87 / 95** | −505 / −586 |
| A7 9 张实读卡正文中位 | 129 | **128** | −1（`s01_gate 203→93`） |
| 69 张总字数（含折叠） | 30,222 | **30,360** | +138（仅「细看」标签） |
| `sim-pace --runs=40` 实读中位 | 29,255 字 / 79 分钟 | **31,003 字 / 83 分钟** | +1,748 字 / +3.7 分钟（未下降） |
| 390×844 代表 12 张卡内滚动 | 12/12 | **0/12** | 全部一屏内读完 |

> `sim-pace` 说明：该脚本的「实读口径」按 `body` 字符串原始长度计（含 HTML 标签与折叠内文字），不是首屏可见字数；本卡把全文保留在折叠里，所以实读时长没有下降（79→83 分钟），符合「内容不能因此变薄」；首屏可见正文的中位是下降的（98→87，长卡 463→71）。

### 4.1 390×844 截图对照（证据：`docs/review/w7/TW/{before,after}/390/`）

| 项 | 改前 | 改后 |
|---|---:|---:|
| 代表卡 12 张 | `s01_gate` / `w75_zhao` / `a2e15_gate_roster` / `a2e15_hill_well` / `lg_yaopu_open` / `lg_chatan_open` / `lg_roomkey_open` / `a2e2_road_inn` / `a2e9_page_37` / `e13_lib_paste` / `lg_oldblade_open` / `a2e15_hill_flute` | 同左 |
| 卡内滚动 | **12/12 需要滚动** | **0/12 需要滚动** |
| 首屏可见正文中位 | 483 字 | **76 字** |
| 面板在视口内 | 12/12 | 12/12 |
| 选项可见 | 全可见 | 全可见 |
| `pageErrors` | 0 | 0 |
| 细看折叠 | 无 | 12/12 有；`expand-check.json` 验证展开后 `a2e15_gate_roster` 583 字、`lg_yaopu_open` 681 字，`pageErrors=0` |

代表图：`before/390/a2e15_gate_roster.png`（正文截断需滚）vs `after/390/a2e15_gate_roster.png`（正文 57 字 + 细看 + 3 选项全在一屏）；`before/390/lg_yaopu_open.png` vs `after/390/lg_yaopu_open.png`；`before/390/s01_gate.png` vs `after/390/s01_gate.png`。

## 5. 单独列出：按内容性质保留「名场面」体量的 19 张

以下 19 张是 E1 高光 / E5 名场面（带 200px CG 横幅 + 2–3 选项），正文主体已压到 36–70 字，但 390×844 上 CG + 选项占掉大部分面板，`ev-body` 仍有 13–110px 的卡内轻滚（主要是「细看」摘要或最后一项选项）。**未删任何内容，正文主体 >200 已为 0**，故不强行把正文压成一句话：

`w75_shen`、`w75_zongzhu`、`w75_peiqi`、`w75_swordmaid`、`w75_zhouyan`、`w75_jiangheng`、`w75_libclerk`、`w75_qingwu`、`w75_jiangyi`、`w75_baitang`、`a2e15_sword_rubbing`、`a2e15_gate_frost_bell`、`a2e15_hill_stone_room`、`a2e15_sword_bury`、`a2e15_gate_ink_pool`、`a2e15_sword_rain`、`a2e15_sword_stone_hand`、`a2e15_gate_knock`、`a2e15_sword_name`。

- 全 69 张改后实测：**50/69 无卡内滚动**，19/69 为上述名场面/高光；全 69 张可见正文中位 73、max 97。
- 理由：这 19 张是 W7-E1/W7-E5 明确以 500+ 字名场面交付的内容，且带 B2 CG；本卡保留其 CG 与完整原文在折叠内，只把首屏主体收短。

## 6. 自检原始输出（节选；全文见 `docs/review/w7/TW/SELFTEST.txt`）

```text
[改前 1933538]
node scripts/validate-content.mjs        → 汇总：ERROR 0 · WARN 2
node scripts/test-first-hour.mjs         → PASS 88 · FAIL 0 · WARN 1
node scripts/test-endings.mjs            → ===== 107 PASS / 0 FAIL =====
node scripts/test-ledger.mjs             → ===== 222 PASS / 0 FAIL =====
node scripts/check-chain.mjs             → OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
npm run build:all                        → exit 0
npm run release:check                    → 51 PASS / 1 FAIL（FAIL 12 结局 · 280 世 11/12 · 缺 out（W7-E2））
node scripts/sim-pace.mjs --runs=40      → 实读中位 29255 字 → 纯阅读 65 分 · 含决策 79 分

[改后]
node --check（26 个改动文件）             → NODE_CHECK_OK
node scripts/validate-content.mjs        → 汇总：ERROR 0 · WARN 2
node scripts/test-first-hour.mjs         → PASS 88 · FAIL 0 · WARN 1
node scripts/test-endings.mjs            → ===== 107 PASS / 0 FAIL =====
node scripts/test-ledger.mjs             → ===== 222 PASS / 0 FAIL =====
node scripts/check-chain.mjs             → OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
npm run build:all                        → exit 0
npm run release:check                    → 51 PASS / 1 FAIL（唯一 FAIL 与基线相同：W7-E2 缺 out）
node scripts/sim-pace.mjs --runs=40      → 实读中位 31003 字 → 纯阅读 69 分 · 含决策 83 分
```

> 注：`test-endings` 实际基线为 **107 PASS**，任务卡写的「99」与当前基线不一致；本卡未改结局文件，改前后一致。`release:check` 的唯一 FAIL 是基线既有 W7-E2（`缺 out`），`REPORT_W7-G2` 已记录；本卡未碰 E2 文件。

## 7. 证据与交付路径

- 报告：`docs/handoff/REPORT_W7-TW.md`（副本 `deliver/W7-TW/REPORT_W7-TW.md`）
- 字数证据（`docs/review/w7/TW/`）：
  - `body-lengths-before.csv`（659 行，含 >200/>300 标记）
  - `body-lengths-after.csv`（659 行，含可见/折叠/总字数）
  - `long-cards-before-after.csv`（69 张逐张对照 + 首屏正文）
  - `distribution.csv`（区间分布）
  - `body-lengths-before.summary.json` / `body-lengths-after.summary.json`
- 390×844 截图：`docs/review/w7/TW/before/390/*.png`、`docs/review/w7/TW/after/390/*.png`（各 12 张，同名对照）；`before/390/capture.json`、`after/390/capture.json`、`after/390/all69-capture.json`、`after/390/expand-check.json`、`after/390/expanded-a2e15_gate_roster.png`
- 自检日志：`docs/review/w7/TW/SELFTEST.txt`
- 复跑工具：`docs/review/w7/TW/tools/measure-lengths.mjs`（字数测量）、`docs/review/w7/TW/tools/capture.py`（390 截图/单屏度量）
- 交付目录：`deliver/W7-TW/`

## 8. 待 lead 定 / 风险

1. **正文 vs 整屏口径**：本卡按任务「单卡正文」量 `body`，改后 0 处 >200；W7-A7 的 4/5/9 是整屏 `innerText`（含选项/chips/提示）。若 lead 要整屏 `innerText` 也 ≤200，需要改选项文案或 chips 展示（会动字段结构/判定），请另开卡或书面确认口径。
2. **19 张名场面/高光**：正文主体已 ≤70 字，但 CG 200px + 多选项在 390 上仍需卡内轻滚；若要求全部 69 张都零滚动，需另调 CG 高度或卡面布局（`scenes.js`/`scenes.html` 热文件，不在本卡范围）。
3. **`sim-pace` +3.7 分钟**：实读时长未下降（79→83 分钟），增量来自折叠内保留全文与 HTML 标签按原始字数计入；若要求与基线差 ≤3 分钟，可再缩折叠标签或另调 sim-pace 口径（本卡未改脚本）。
4. **`release:check` 1 FAIL**：基线既有 W7-E2 缺 `out`，改前后一致；本卡未处理。

## 9. 改动文件清单

- 数据文本（25 个 `src/data_*.js`）：`data_events_ext11.js`（5）、`data_events_ext15.js`（19）、`data_events_ext16.js`（12）、`data_events_ext2.js`（8）、`data_events_ext9.js`（2）、`data_ledger_ext.js`（1）、`data_ledger_ext2.js`（1）、`data_ledger_ext3.js`（2）、`data_ledger_ext4.js`（2）、`data_ledger_ext5.js`（1）、`data_ledger_ext10.js`（1）、`data_ledger_ext11.js`（1）、`data_ledger_ext12.js`（1）、`data_ledger_ext14.js`（1）、`data_ledger_ext15.js`（1）、`data_ledger_ext16.js`（1）、`data_ledger_ext17.js`（1）、`data_ledger_ext18.js`（1）、`data_ledger_ext19.js`（1）、`data_ledger_ext20.js`（1）、`data_ledger_ext21.js`（1）、`data_ledger_ext22.js`（1）、`data_ledger_ext23.js`（1）、`data_ledger_ext24.js`（1）、`data_ledger_ext25.js`（1）。
- 热文件：`src/life.js`（仅 `s01_gate` 的 `body` 字符串 1 行；未动判定逻辑）。
- 证据/工具/报告：`docs/review/w7/TW/**`、`docs/handoff/REPORT_W7-TW.md`、`deliver/W7-TW/**`。
- 未改：`src/scenes.js`、`src/scenes.html`、`src/main.js`、`index.html`、`src/data_ledger.js`、抽卡/排期权重、路由、存档 key、版本号。

## 10. 边界与推送

- 分支：`deliver/W7-TW`；基线 `19335383fdb61366472671c855639a2c9023ece4`；代码/证据提交 `925286b`（本报告回填提交紧随其后，不 force）。
- 已 `git push origin refs/heads/deliver/W7-TW:refs/heads/deliver/W7-TW` 成功（`push_rc=0`，无 403）；远端分支 `deliver/W7-TW` 的最终 HEAD 以 `git ls-remote origin refs/heads/deliver/W7-TW` 为准（本报告回填提交紧随其后，不 force）；未 push `lingxu/integration` / `main`，未 force。
- token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token），未落盘、未入库；已清 `credential.helper`，用后即删。
