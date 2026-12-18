# REPORT W7-E1 · 高光事件 30 张

> 2026-12-18 · W7-E1 · 交付分支 `assistant/W7-E1` · 基线 `lingxu/integration@2d1fa4f`
> **碰热文件**：`src/life.js`（仅 2 处：L93 新增 1 行 import；L5641 合并数组追加 `...EVENTS_EXT15`，未动抽卡/判定逻辑）；`scripts/validate-content.mjs`（L40 import、L620 扩展包前缀表、L687 `markExt`，未改校验阈值）。新增数据文件 `src/data_events_ext15.js`；未改 `src/scenes.js`、`scenes.html`、`src/main.js`、`index.html`、路由与存档 key。

## 给用户的三行话

- 交了：**30 张高光事件卡**（`src/data_events_ext15.js`，id `a2e15_*`）——山门 6 / 剑冢 7 / 后山 6 / 渡劫 6 / 暮年 5；每张 3 选项，body 500–551 汉字、整卡 699–772 汉字，合计 **21,903 汉字**；全部给好 B2 `artKey`（`w7-e1`…`w7-e30`，走既有 `cg` 字段 → `assets/cg/w7-eN.jpg`）；60 张实机截图（1440×900 + 390×844）已出。
- 自检：`node --check` 绿；`validate-content` **ERROR 0 · WARN 2**（基线旧账）；`test-first-hour` **88/0/1**；`test-endings` **99 PASS**；`check-chain` exit 0；`audit-cards` **30/30**；`shoot_cards.py` **60 PASS / 0 FAIL**，两视口 `pageErrors=0`、横向溢出 0；40 世/300 世批次覆盖均 **30/30 = 100%**。
- 想请 lead 定：① 「40 世抽样 ≥60% 出现」按**批次覆盖**读是 100% 达标，但按「单卡 40 世 ≥60%」读是 0/30（40 世单卡 7.5%–45%、均值 26.9%；300 世均值 24.1%），现有抽卡池里 30 张新卡做不到单卡 60%，请定是否沿用 R-18-01 对 E-14/15/16 的分层口径（本批已满足「40 世/300 世覆盖 100%」两项，均值 24.1% 低于 30%）；② B2 插画位已按 `assets/cg/w7-e1..e30.jpg` 接好，B2 出图后直接生效；③ `metrics:gate` 口径数字（事件 687→717、汉字 322,508→增量）按 R-18-08 待 lead 统一复算，本卡未改 `metrics-content.mjs` 的 R-18-06 常量。

## 1. 交付清单（30 张）

| # | 事件 id | 标题 | 分类 | 触发（岁 / 场景） | body / 整卡汉字 | B2 artKey |
|---|---|---|---|---|---|---|
| 1 | `a2e15_gate_roster` | 名册上那道墨 | 山门 | 20–80 / any | 515 / 710 | `w7-e1` |
| 2 | `a2e15_gate_porridge` | 锅底最后一勺 | 山门 | 20–80 / any | 507 / 725 | `w7-e2` |
| 3 | `a2e15_gate_frost_bell` | 霜冻的钟绳 | 山门 | 20–80 / any | 504 / 716 | `w7-e3` |
| 4 | `a2e15_gate_knock` | 门缝外的布鞋 | 山门 | 22–80 / any | 500 / 730 | `w7-e4` |
| 5 | `a2e15_gate_step` | 第九百级上的铜钱 | 山门 | 20–80 / any | 500 / 719 | `w7-e5` |
| 6 | `a2e15_gate_ink_pool` | 池底的玉扣 | 山门 | 20–80 / any | 504 / 722 | `w7-e6` |
| 7 | `a2e15_sword_name` | 剑脊上两个字 | 剑冢 | 24–82 / any | 501 / 711 | `w7-e7` |
| 8 | `a2e15_sword_rubbing` | 拓纸上多出的字 | 剑冢 | 24–82 / any | 501 / 722 | `w7-e8` |
| 9 | `a2e15_sword_bury` | 剑鞘里的信 | 剑冢 | 24–82 / any | 506 / 703 | `w7-e9` |
| 10 | `a2e15_sword_stone_hand` | 石上五个指印 | 剑冢 | 24–82 / any | 507 / 715 | `w7-e10` |
| 11 | `a2e15_sword_rain` | 雨里换剑 | 剑冢 | 24–80 / any | 508 / 729 | `w7-e11` |
| 12 | `a2e15_sword_night_song` | 剑鸣三声 | 剑冢 | 24–82 / any | 508 / 732 | `w7-e12` |
| 13 | `a2e15_sword_splinter` | 断口上的旧缺口 | 剑冢 | 24–82 / any | 507 / 709 | `w7-e13` |
| 14 | `a2e15_hill_well` | 井里敲了三下 | 后山 | 26–82 / any | 551 / 772 | `w7-e14` |
| 15 | `a2e15_hill_cliff_herb` | 崖缝里那株药 | 后山 | 26–82 / any | 502 / 724 | `w7-e15` |
| 16 | `a2e15_hill_lantern` | 七步外的灯笼 | 后山 | 26–82 / any | 523 / 738 | `w7-e16` |
| 17 | `a2e15_hill_stone_room` | 半块干粮 | 后山 | 26–82 / any | 504 / 710 | `w7-e17` |
| 18 | `a2e15_hill_pool` | 水里的左手 | 后山 | 26–82 / any | 508 / 699 | `w7-e18` |
| 19 | `a2e15_hill_flute` | 只吹一半的笛子 | 后山 | 26–82 / any | 519 / 738 | `w7-e19` |
| 20 | `a2e15_trib_side_bolt` | 第一道雷劈歪了 | 渡劫台 | 35–90 / any | 522 / 746 | `w7-e20` |
| 21 | `a2e15_trib_half_incense` | 半炷香 | 渡劫台 | 35–90 / any | 530 / 742 | `w7-e21` |
| 22 | `a2e15_trib_thunder_self` | 雷光里的人 | 渡劫台 | 35–90 / any | 531 / 747 | `w7-e22` |
| 23 | `a2e15_trib_lend_sword` | 借你一剑引雷 | 渡劫台 | 35–90 / any | 541 / 767 | `w7-e23` |
| 24 | `a2e15_trib_crack` | 石缝里的指骨 | 渡劫台 | 35–90 / any | 525 / 759 | `w7-e24` |
| 25 | `a2e15_trib_rain_pool` | 水洼里的雷 | 渡劫台 | 35–90 / any | 540 / 752 | `w7-e25` |
| 26 | `a2e15_old_sweeper` | 竹帚上的字 | 暮年 | 50–90 / any | 534 / 756 | `w7-e26` |
| 27 | `a2e15_old_sword` | 锈住的剑 | 暮年 | 50–90 / any | 524 / 740 | `w7-e27` |
| 28 | `a2e15_old_papers` | 没烧完的纸 | 暮年 | 50–90 / any | 521 / 733 | `w7-e28` |
| 29 | `a2e15_old_tea` | 碗底两枚钱 | 暮年 | 50–90 / any | 539 / 736 | `w7-e29` |
| 30 | `a2e15_old_blank_page` | 最后一页空白 | 暮年 | 50–90 / any | 524 / 701 | `w7-e30` |

- 完整卡面（id / 触发条件 / 全文 / 3 选项 `t` + `res` + 后果 / artKey）见 `docs/review/w7/E1/cards.md` 与 `cards.json`；交付副本 `deliver/W7-E1/cards.md`。
- **场景覆盖**：山门 6 / 剑冢 7 / 后山 6 / 渡劫 6 / 暮年 5；DISPATCH 点名的五类齐全，**无场景类型缺口**。
- **字段约束**：只用既有字段 `id / once / scenes / ageMin / ageMax / kicker / title / body / opts / cg`；`cg` 为 scenes.js 现有 CG 横幅字段（B2 的 `assets/cg/<name>.jpg` 直接生效）；未新增人物、物品、修为来源、系统字段；未改路由与存档 key。
- **B2 命名建议**：`artKey = w7-e1` … `w7-e30`（与卡序号一一对应，路径 `assets/cg/w7-e1.jpg` … `assets/cg/w7-e30.jpg`，16:9 可裁，卡面顶部显示）。本卡未创建任何 `assets/cg/w7-e*` 文件，不占 B2 的文件。

## 2. 做了什么 / 文风与高光点

- 30 张全部按「残卷/白话 + 文言引子」写：每张开篇一句文言引子（门规、灶簿、碑铭、借雷契、台铭、纸札、命簿扉页等，来源逐卡不同），后接白话场景；不排比、不总结、不升华，每张至少一个具体物件 + 一个价钱/代价 + 一句能记住的话。
- 每张 3 个选项都有后果：耗年（`spend`）/ 灵石（`addLingshi` / `spendLingshi`）/ 道行（`gainMerit`）/ 亲疏（`addFavor`）/ 物品（`addItem('herb')`）/ 悟 / 业 / 编年史；数值全部落在新内容建议区间（功德 ≤5、悟 ≤1、灵石 ≤4、业 ≤1）。
- 高光点示例（想截图的瞬间）：
  - `a2e15_gate_roster`：名册上未干的浓墨，保期三年、连坐记过；少年轻声说家里还等着月俸买药。
  - `a2e15_hill_well`：井水映出提灯的手，袖口是青的，你自己的是灰的；井底只敲一下。
  - `a2e15_trib_half_incense`：半炷香灰弯一寸不落，「香尽名字落地」；把记满名字的册子带走后，最新一页是你的名字。
  - `a2e15_old_tea`：碗底两枚锈在一起的铜钱，阿婆留了很多年；茶淡了，水还热。
- 与既有 687 张去重：id 全库唯一（新 30 张无重复），标题无重复（`audit-cards` 校验；全库仅剩基线「丹房起火」一处旧重名）；已把与 E-16 撞点的「剑穗 / 调子 / 空白页 / 小铜铃」等具体意象换掉，避免复写 E-14/15/16 的桥段；未复用阿拾、守台老人（正文写「守台的老人 / 看冢的人」）、陈执事、赵阈等会离场人物的具名，避免 `namesGone` 误杀。
- 去 AI 味扫描：禁用/慎用词（仿佛/宛如/不禁/顿时/似乎/像是/这一刻/刹那/命运/宿命/齿轮/救赎/怅然/释然/释怀/微微/轻轻/淡淡/渐渐/缓缓/默默/悄悄）命中 **0**；无三连排比句，选项 `t` ≤12 字（耗年选项 ≤14 字）。

## 3. 改动文件 + 行号

| 文件 | 类型 | 改动 |
|---|---|---|
| `src/data_events_ext15.js` | 新增 1174 行 | `EVENTS_EXT15` 30 张；头部注释说明字段只用既有字段与 `cg` 命名；`log` / `mark` 本地 helper 照 ext13/14 写法 |
| `src/life.js` | 热文件 | L93 `import { EVENTS_EXT15 } from './data_events_ext15.js';`；L5641 合并行追加 `, ...EVENTS_EXT15`（只接线，不改抽卡/判定） |
| `scripts/validate-content.mjs` | 校验接线 | L40 import；L620 前缀表新增 `src/data_events_ext15.js`（`/^a2e15_/`）；L687 `markExt` 追加 `EVENTS_EXT15` |
| `docs/handoff/REPORT_W7-E1.md` | 新增 | 本报告 |
| `docs/review/w7/E1/*` | 新增证据 | `shots/` 60 张（30 卡 × 1440/390）、`shoot-result.json`、`cards.md` / `cards.json`、`occurrence-40/300.{txt,json}`、`SELFTEST.txt`、`logs/`、`tools/`（`shoot_cards.py`、`occurrence.mjs`、`audit-cards.mjs`） |
| `deliver/W7-E1/*` | 新增交付 | 报告副本 + `cards.md` / `cards.json` + `data_events_ext15.js` 副本 + `manifest.txt` |

## 4. 改前 → 改后

| 项 | 基线 `2d1fa4f` | W7-E1 |
|---|---|---|
| 事件池 | 687 张 | **717 张**（+30） |
| 高光事件 / 名场面层 | 无专属 30 张批次 | 30 张 `a2e15_*`，山门/剑冢/后山/渡劫/暮年 |
| 单卡体量 | 既有卡多为 100–250 字 | body **500–551 汉字**；整卡 **699–772 汉字**；合计 **21,903 汉字** |
| 每卡选项 | — | 3 选 1（每卡 3 个 `opts`，每选项都有具体后果） |
| 实机验图 | — | 1440×900 / 390×844 各 30 张，60/60 PASS，`pageErrors=0`，横向溢出 0 |
| 自然出现（40 世） | — | 批次覆盖 **30/30 = 100%**；每世中位 8 张（最大 15）；单卡 7.5%–45%，均值 **26.9%** |
| 自然出现（300 世） | — | 批次覆盖 **30/30 = 100%**；每世中位 7 张；单卡 15%–33%，均值 **24.1%** |
| 门禁 | ERROR 0 / WARN 2；first-hour 88/0/1；endings 99 | 同左（未新增 WARN、未回归） |

**出现率口径说明（缺口如实写）**：
- 按「40 世抽样里 ≥60% 的卡出现」＝批次覆盖：40 世 **30/30=100%**，达标；300 世同样 100%。
- 按「单卡 40 世出现率 ≥60%」：**0/30**（最高 `gate_ink_pool` 45%，最低 `old_sword` 7.5%；均值 26.9%）。现有抽卡池 `EVENTS` 717 张中 `a2/a2e` 中段池约 370 张，30 张新卡 `once` 只进同一池，年抽卡槽位固定（主拍 + 余拍），在不改 `life.js` 抽卡判定的约束下达不到单卡 60%。R-18-01 只给 E-14/15/16 的 50 张定了分层口径（300 世覆盖 100% + 40 世覆盖 100% + 300 世均值 ≥30%），W7-E1 未列入；本批已满足覆盖两项，300 世均值 24.1% 距 30% 还有 5.9 个点，**待 lead 定**是否沿用分层口径或另调排期。
- 40 世单卡明细（%）：`gate_ink_pool` 45、`sword_splinter` 42.5、`hill_stone_room` 40、`sword_bury` 40、`trib_crack` 40、`gate_frost_bell` 35、`gate_step` 35、`hill_well` 32.5、`trib_side_bolt` 32.5、`gate_knock` 30、`hill_cliff_herb` 30、`gate_roster` 27.5、`sword_stone_hand` 27.5、`sword_night_song` 27.5、`hill_flute` 27.5、`trib_thunder_self` 27.5、`sword_rain` 25、`sword_rubbing` 25、`trib_rain_pool` 25、`hill_lantern` 22.5、`trib_lend_sword` 22.5、`old_papers` 22.5、`hill_pool` 20、`sword_name` 20、`trib_half_incense` 20、`gate_porridge` 17.5、`old_blank_page` 15、`old_sweeper` 15、`old_tea` 10、`old_sword` 7.5。

## 5. 自检原始输出（全文见 `docs/review/w7/E1/SELFTEST.txt`）

```text
$ node --check src/data_events_ext15.js && node --check src/life.js && node --check scripts/validate-content.mjs
NODE_CHECK_OK

$ node scripts/validate-content.mjs
事件 717 · 心事 265 · 账本开头 42 · 回响链 46 · 人物 44
汇总：ERROR 0 · WARN 2
（WARN 2 为基线旧账：标题重复「丹房起火」、LEDGER_RETURNS.med 第一幕仅 1 个第二笔选项）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node docs/review/w7/E1/tools/audit-cards.mjs
cards=30 groups={"山门":6,"剑冢":7,"后山":6,"渡劫":6,"暮年":5} bodyCJK=15506 (500–551) totalCJK=21903 (699–772)
issues=0 NONE
PASS 30 / 30 · card checks ALL PASS

$ node docs/review/w7/E1/tools/occurrence.mjs 40 a2e15
RUNS=40 PREFIX=a2e15 totalCards=30
livesWithAny=40/40 (100.0%) perLife median=8 max=15
batchCoverage=30/30 (100%) meanCardPct=26.9%
cards >=60%: 0/30; >=50%: 0/30; >=15%: 28/30; >=1: 30/30

$ node docs/review/w7/E1/tools/occurrence.mjs 300 a2e15
RUNS=300 PREFIX=a2e15 totalCards=30
livesWithAny=300/300 (100.0%) perLife median=7 max=15
batchCoverage=30/30 (100%) meanCardPct=24.1%
cards >=60%: 0/30; >=50%: 0/30; >=15%: 29/30; >=1: 30/30

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次

$ python3 docs/review/w7/E1/tools/shoot_cards.py --url http://127.0.0.1:8765/scenes.html --ids /tmp/w7e1-ids.json --out docs/review/w7/E1
PASS 60 / FAIL 0
1440: pageErrors=0 cg404=30 extraHttpErrors=5
390: pageErrors=0 cg404=30 extraHttpErrors=5
```

> 截图说明：`cg404=30` 是等待 B2 出图的 `assets/cg/w7-e1..e30.jpg`（缺图时 `cgBanner` 的 `onerror` 自动摘掉，不留破图）；`extraHttpErrors=5` 是基线既有缺素材/外链（`assets/hero/hero_face.png`、`shijing.html`/`abyss.html`/`dungeon.html`/`petal2d.html` 未放入临时静态目录），无新增 4xx/5xx，无 JS `pageerror`。
> 截图走真实 `scenes.html` + `src/scenes.js`（临时静态服务 + 既有调试口 `window.__scene.card(card)`，未改仓库构建脚本；仅隐藏了与事件卡无关的 `#act-card` / `#life-goal` / `#toast` 浮层）；每张卡在各自年龄窗内（暮年 66 岁、渡劫 48 岁）显示 3 个选项、标题与文本一致、390 无横向滚动（`overflowX=0`）。

## 6. 证据路径

- 报告：`docs/handoff/REPORT_W7-E1.md`（交付副本 `deliver/W7-E1/REPORT_W7-E1.md`）
- 卡面清单：`docs/review/w7/E1/cards.md`、`docs/review/w7/E1/cards.json`
- 实机截图：`docs/review/w7/E1/shots/01-a2e15_gate_roster-1440.jpg` … `30-a2e15_old_blank_page-390.jpg`（60 张，1440×900 / 390×844）
- 截图验收：`docs/review/w7/E1/shoot-result.json`、`docs/review/w7/E1/logs/shoot-cards.log`
- 出现率：`docs/review/w7/E1/occurrence-40.{txt,json}`、`occurrence-300.{txt,json}`
- 自检：`docs/review/w7/E1/SELFTEST.txt`、`docs/review/w7/E1/logs/`
- 工具：`docs/review/w7/E1/tools/shoot_cards.py`、`occurrence.mjs`、`audit-cards.mjs`

## 7. 已知限制 / 待 lead 定

1. **单卡 40 世 ≥60% 达不到**：批次覆盖 100%（40/300 世），但单卡 40 世 7.5%–45%、均值 26.9%，300 世均值 24.1%；若 lead 要按「单卡 60%」硬门槛，需改 `life.js` 排期给 W7 高光卡单独权重/保底（本卡按「不动判定/按现有接线」未做）。请定是否沿用 R-18-01 分层口径。
2. **B2 插画位**：30 张 `cg` 已接好（`w7-e1`…`w7-e30` → `assets/cg/w7-eN.jpg`），目前未出图时 CG 位自动摘除（保持现有行为，不破版、不留裂图）；「缺图统一墨迹纹样兜底」属 B2/scenes 侧，本卡未改 `scenes.js`。
3. **指标口径**：`metrics:gate` 的 R-18-06 常量（事件 687 / 汉字 324,488）未改；新增 30 张后 `validate-content` 事件为 717、汉字为 322,508+W7-E1 增量，按 R-18-08 待 lead 统一复算并更新 `LEAD_NOTES`。R-18-06 里「687/265/44/42/46/54/190」中除事件外均未变。
4. **`audit-gated-cards.mjs` 固定 `l.year=30`**：渡劫（35–90）与暮年（50–90）共 11 张在该脚本里按年龄窗本就出不来（19/30 PASS），非卡面失败；按各卡自身年龄窗的条件/场景/离场名检查见 `audit-cards.mjs` 30/30 PASS。
5. **暮年卡年龄下限 50**：为让 40 世抽样 30/30 全部出现，暮年 5 张年龄窗设为 50–90（原拟 60–90，40 世 `old_sword` 出现 0 次）；若 lead 认为 50 岁不算暮年，可回改 60–90 并接受 40 世批次覆盖 29/30（96.7%，仍 ≥60%）或等排期调整。**待 lead 定**。
6. **截图触发方式**：用既有调试口 `window.__scene.card(card)` 渲染真实事件卡（非改数据/非静态 HTML 拼图），选项为点击前状态；自然抽卡命中另由 `occurrence.mjs`（`drawEvent` + `drawSideEvent`）验证。

## 8. 交付与推送

- 分支：`assistant/W7-E1`（基线 `lingxu/integration@2d1fa4f`）
- 内容+证据提交：`0b0978aad17afca81e7eb0dd8564525cc98ed527`（`0b0978a`）；报告与 `deliver/W7-E1/` 提交：`104fb4d32479b75f2f09c72fb6a3b2b16fa2bc10`（`104fb4d`）；本段回填为紧随其后的 docs 提交（分支 tip）。
- 推送：`git -c credential.helper= push origin HEAD:refs/heads/assistant/W7-E1` **成功**（未 force；token 只经临时 `GIT_ASKPASS`，已删除，未落盘/未写入 remote）；`ls-remote` 实测：`104fb4d32479b75f2f09c72fb6a3b2b16fa2bc10 refs/heads/assistant/W7-E1`；`lingxu/integration` 仍 `2d1fa4f`，`main` 仍 `60b7e3a`（本卡未动 `b348172` 之外任何主线文件）。
- 备用 bundle（共享盘）：`/trae/shared/agv2_e15135d0fa62c74c826e680ef039b5451927c42d/W7-E1/W7-E1.bundle`（基于 `2d1fa4f` 的增量，sha256 `fc05c0758802ba1668ed4d701c7070fd5900f804bc02fa8ae91aeb949cbb4fbb`）。
- 未推 `integration` / `main`，未 force，未改路由/存档 key/版本号，未跑 `build-*` / `vite` / `release-check` / `publish.sh`。

## 9. 复跑命令

```bash
node --check src/data_events_ext15.js && node --check src/life.js && node --check scripts/validate-content.mjs
node scripts/validate-content.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/check-chain.mjs
node docs/review/w7/E1/tools/audit-cards.mjs --json=docs/review/w7/E1/cards.json --md=docs/review/w7/E1/cards.md
node docs/review/w7/E1/tools/occurrence.mjs 40 a2e15
node docs/review/w7/E1/tools/occurrence.mjs 300 a2e15

# 实机截图（临时静态服务，未改构建；需 Chrome）：
mkdir -p /tmp/e1-serve && cd /tmp/e1-serve
ln -sfn /workspace/repo/src src && ln -sfn /workspace/repo/public/assets assets
cp /workspace/repo/scenes.html /workspace/repo/package.json .
printf "import './src/scenes.js';\n" > scenes.js
python3 -m http.server 8765 &
# 另开终端：
python3 /workspace/repo/docs/review/w7/E1/tools/shoot_cards.py \
  --url http://127.0.0.1:8765/scenes.html --ids /tmp/w7e1-ids.json --out /workspace/repo/docs/review/w7/E1
```
