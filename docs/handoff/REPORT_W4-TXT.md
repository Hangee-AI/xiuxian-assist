# REPORT_W4-TXT · 灵墟正文扩容（2.5–3.2 万字）

## 给用户的三行话（请用户转给 lead）
- 交了：在 482 张已有卡正文上共加厚 **26,684 字**（EVENTS 372 / 账本回响 99 / 章节卡 4 / STORY 5 / 立命立愿 2），未新增人物、物品、系统字段，未改任何选项结构、代价收益与 `next/chain/need` 钩子。
- 自检：40 世纯阅读中位 **32.4 → 45.6 分**、含决策/转场 **47.4 → 60.6 分**；`validate-content` ERROR 0 / WARN 2；11 个门禁全部保持（账本 222 / 斗法 115 / 丹道 125 / 后山 125 / 命格 87 / 图鉴 80 / 行动 75 / 首小时 88/0/1 / 结局 41 / 存档 15 / check-chain 0）。
- 想请 lead 定：无阻塞项；两处口径见 §4 说明（40 世用 G-06 的 `sim-pace.mjs`，另附原 `density-report.mjs` 单世结果）。

---

## 1. 改了什么

- 分支：`deliver/W4-TXT`，切自 `deliver/G-06` @ `747852a`（父 `lingxu/integration` @ `b2b94d1`）。
- 方法：只向已有卡片 `body` 末尾（或函数型正文的返回串内）追加 40–60 字的具体细节；原有文字、数值、年份、人物关系、选项 `t/res/fx/cond` 全部原样保留。
- 改动量（与 `747852a` 运行时对比，按正文正文字符计）：

| 类别 | 改动画 | 新增正文 |
|---|---:|---:|
| `EVENTS` 事件卡（含路线/灵根/立愿/账本开头卡） | 372 / 637 | 20,900 |
| `LEDGER_RETURNS` 账本回响（含分岔每一支） | 99 / 99 | 4,652 |
| `CHAPTER_CARDS` 章节卡 ch1–ch4 | 4 / 4 | 553 |
| `STORY` 主线 / 二幕卡（s01/s07/s11/q2_06/q2_08） | 5 / 54 | 432 |
| 立命 `fate_pick` + 立愿 `goal_pick` | 2 / 2 | 147 |
| **合计** | **482 张** | **26,684 字** |

- 选项/钩子未动；逐张比对运行时选项（`t` / 文案 / `fx` / `cond`）：
  - `event opts diffs 0`
  - `return opts diffs 0`
- 文件边界：改动均落在 `src/data_*.js` 的文本字段，以及 `src/life.js` 内嵌的 87 张事件卡正文（只改 `body` 字符串/模板，不碰判定逻辑）；未改 `src/scenes.js`、未跑 build-* / vite / release-check / publish.sh。

---

## 2. 40 世结果：改前 → 改后

脚本：`node scripts/sim-pace.mjs --runs=40`（G-06 交付的 density-report 同口径 + 年拍余事 40 世脚本；同一 seed base `20261216`、同一策略）。

| 指标（40 世） | 改前（`747852a`） | 改后（`deliver/W4-TXT`） |
|---|---:|---:|
| 每世事件卡中位 | 113 | 113 |
| 字数（density 口径）中位 | 14,565 | **20,501** |
| 字数（density 口径）均值 | 15,139.1 | **21,183.7** |
| 纯阅读中位（450 字/分） | **32.4 分** | **45.6 分**（脚本整显示 46） |
| 含决策/转场中位（同 G-06 口径：中位字数/450 + 113×8s/60） | **47.4 分** | **60.6 分**（逐世比值中位 60.2；脚本整显示 60） |
| 每世实读字数中位 | 15,894 | **22,400** |
| 实读口径纯读 / 含决策 | 35.3 / 50.1 分 | **49.8 / 64.5 分** |
| 去重 / 空档 / 决策点 | 99.84% / 0 / 168 | 99.84% / 0 / 168（不变） |

原始脚本摘要（改后）：

```text
每世事件卡：中位 113 · p10 102 · p90 121 · min 95 · max 127 · mean 112.8
字数（density 口径）：中位 20501 · 均值 21183.7 · 合计 847347 字
时长（450 字/分）：纯阅读中位 46 分钟（p10 38.4 / p90 57.8）· 含决策转场(+8s/卡)中位 60 分钟（p10 52.3 / p90 74.3）
字数（实读口径，函数正文代入）：中位 22400 字 → 纯阅读 50 分钟 · 含决策 64 分钟
```

另附原脚本 `node scripts/density-report.mjs`（默认单世 seed=7，不是 40 世）：
- 改前：卡 38 · 正文 3,781 · 合计 6,420 字 · 中档 **19.3 分钟**
- 改后：卡 38 · 正文 5,652 · 合计 8,407 字 · 中档 **23.7 分钟**

---

## 3. Pass-2（随机 20 张从头读完）

随机种子 `20261217`，从改过的卡里抽 20 张，连选项与结算一起通读：

`e_rival`、`m_guest_back`、`m_stone`、`c_laozu_ash`、`w_body_2`、`y_moon`、`a2e6_map_lamp_final`、`lg_huaben_open`、`a2e8_boar_patch`、`c_named_slip`、`lg_lend_open`、`rv_meet`、`a2e2_thunder_wood`、`c_dog_grass`、`e_charm`、`e_lib_letter_2`、`e_fire`、`a2e2_rain_shelter`、`sp_earth_1`、`e_bt1`。

通读发现并重写 5 张 + 2 处（都属于「加厚句和前文重复 / 连接词有 AI 腔」）：

1. `lg_lend_open`：连续两次「广场边」+ 反复「蹭」，压成一次动作。
2. `rv_meet`：前文已有「让开半尺」，加厚句又写「留出半尺空处」，改掉重复。
3. `e_bt1`：前文「也不起身」，加厚句又写「没起身」，改成把剑挪开。
4. `w_body_2`：加厚句插在原句中间、且「呼吸拉成白气」偏套话，改为背起后的动作与汗。
5. `sp_earth_1`：加厚句和原句都写「走上去听见/不听见响」，改为蹲下摸阶面。
6. `a2_ext_library_dust`：删掉「像是常被人抽出来」这类填充，改「页角翻得发软」，并避免与「案上的茶」重复。
7. `a2_ext_library_dust` / `lg_lend_open` 末轮再各收一处重复词。

### 改前 / 改后 原文对照（3 组）

**组 1 · `lg_lend_open`**
- 改前：
  > 沈三在广场边等你，鞋上全是泥。他张了几次嘴，才说：山下家里出了事，想借六块灵石。他说三年，最多六年，一定还。沈三的手指在衣角上蹭着，鞋帮裂了口，里面塞着干草。广场边有人收摊，木轮碾过石板，他往旁边让了半步，又站住。他把手缩回袖里，鞋尖在石板上蹭了两下。广场边的人声慢慢散了。
- 改后：
  > 沈三在广场边等你，鞋上全是泥。他张了几次嘴，才说：山下家里出了事，想借六块灵石。他说三年，最多六年，一定还。沈三鞋帮裂了口，里面塞着干草，手指在衣角上蹭了半天。道旁有人收摊，木轮碾过石板，他往旁边让了半步，又把右手缩回袖里，一直没抬头。

**组 2 · `rv_meet`**
- 改前：
  > 山道边站着个和你差不多大的，手里一柄没出鞘的剑。他看见你，把脚边让开半尺，算是打过招呼。后来你知道他叫周砚，和你同一年进山。他剑鞘上缠着旧布，鞋边沾着新泥，山道边的草叶还挂着露水。风吹过山道，他往旁边挪了挪，石阶上留出半尺空处。他把剑换到左手，右手在衣摆上擦了擦。山下的云慢慢挪过去。
- 改后：
  > 山道边站着个和你差不多大的，手里一柄没出鞘的剑。他看见你，把脚边让开半尺，算是打过招呼。后来你知道他叫周砚，和你同一年进山。他剑鞘上缠着旧布，鞋边沾着新泥，脚边草叶还挂着露水。他把剑换到左手，右手在衣摆上擦了擦，眼睛一直看着山下。云从谷底慢慢压上来，他没再说话。

**组 3 · `e_bt1`**
- 改前：
  > 剑冢石阶上坐着个白衣的剑修，剑横在膝上，鞘口磨得发亮。她看见你，也不起身：「来来，接我三剑。输了不赔。」石阶边落着几片竹叶，她靴尖上沾着露水，剑穗垂在阶沿，被风轻轻拨动。她抬眼看你时，拇指在剑柄上摩了两下，没起身。
- 改后：
  > 剑冢石阶上坐着个白衣的剑修，剑横在膝上，鞘口磨得发亮。她看见你，也不起身：「来来，接我三剑。输了不赔。」石阶边落着几片竹叶，她靴尖沾着露水，剑穗垂在阶沿。她抬眼看你，拇指在剑柄上摩了两下，把膝上的剑往旁边挪了挪，等你回话。

---

## 4. 自检原始输出

（完整输出另见交付包 `tests-final.txt`；以下为各门禁末行原文）

```text
=== test-ledger ===
===== 222 PASS / 0 FAIL =====
=== test-duel ===
===== 115 PASS / 0 FAIL =====
=== test-alchemy ===
===== 125 PASS / 0 FAIL =====
=== test-shijing ===
===== 125 PASS / 0 FAIL =====
=== test-fates ===
===== 87 PASS / 0 FAIL =====
命格验收通过。
=== test-codex ===
===== 80 PASS / 0 FAIL =====
=== test-actions ===
===== 75 PASS / 0 FAIL =====
年度行动验收通过。
=== test-first-hour ===
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
=== test-endings ===
===== 41 PASS / 0 FAIL =====
=== test-save ===
===== 15 PASS / 0 FAIL =====
=== validate-content ===
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
=== check-chain ===
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）  # 退出码 0
```

语法检查：`node --check src/life.js` 与全部 47 个改动文件通过。

---

## 5. 文件与残留

- 改动文件：`src/data_act2.js`、`src/data_chapters.js`、`src/data_chain.js`、`src/data_chain2.js`、`src/data_dao.js`、`src/data_early.js`、`src/data_events_ext*.js`（ext2/3/4/6/8/9/10/11）、`src/data_fate.js`、`src/data_goals.js`、`src/data_ledger.js`、`src/data_ledger_ext*.js`（全部 1–25 中涉及回响/开头卡的文件）、`src/data_origin.js`、`src/data_spirit.js`、`src/data_way.js`、`src/life.js`（仅事件卡正文 87 处）；新增 `docs/handoff/REPORT_W4-TXT.md`。
- 未碰：`src/scenes.js`、选项结构/收益/代价、跨世字段、事件池数量、任何 `next/chain/need` 钩子；未新增人物/物品/系统字段。
- **待 lead 定**：无阻塞项。40 世口径沿用 G-06 的 `scripts/sim-pace.mjs`；如需用别的脚本/别的 seed 复核，报告口径可直接复跑。

---

## 6. 交付物

- 分支：`deliver/W4-TXT`（父 `deliver/G-06` @ `747852a`）
- 共享目录：`/trae/shared/agv2_e15135d0fa62c74c826e680ef039b5451927c42d/W4-TXT/`
  - `deliver-W4-TXT.bundle`（含 `lingxu/integration`、`deliver/G-06`、`deliver/W4-TXT`）
  - `W4-TXT.patch`、`SHA256SUMS.txt`
  - `REPORT_W4-TXT.md`、`pace-40-before.tsv`、`pace-40-after.tsv`、`pace-40-before.txt`、`pace-40-after.txt`、`tests-final.txt`
- push：已按约定尝试一次（HTTPS，token 仅通过进程环境传给 credential helper），返回 **403** `remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.`，已按约定停手未重试；token 未写入任何文件 / 报告 / `.git/config` / 日志。分支、commit 与 bundle 就绪，待 lead 补授予该仓库 Contents: Read and write 后 `git push` 即可。
