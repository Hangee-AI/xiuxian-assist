# REPORT_E-06 · 首小时 / 前三岁事件卡（+20 张，16–24 岁）

> 分支 `deliver/E-06` · 基线 `acc01e5`（origin/main）· 状态：**完成（20 张）；前 10 张曾单独作为「第一版待反馈」样板提交**

## 0. 三行话

- 交了：`src/data_events_ext4.js` 20 张 16–24 岁卡（gate 7 / map 7 / plaza 6），全部 `once: true, early: true`；「第一次测灵根 / 第一次因果 / 第一件心事」共 5 张。
- 自检：`node --check` 通过；`node scripts/validate-content.mjs` → ERROR 0 / WARN 2（均为既有内容，非本批）；`node scripts/sim-events.mjs 40` 不崩不报错；自写 600 世可达性脚本 → 20/20 张都露过面。
- 请 lead 定：① 是否接受 20 张都带 `early: true` 进早年版池；② 180–280 字按「body + 选项 + res」计是否合口径（既有 ext3 同口径平均 142 字）；③ 每世 early 卡上限约 2 张（`life.js` 机制），要提可见率需 K 轨调额度。

## 1. 文件清单

| 文件 | 改动 |
|---|---|
| `src/data_events_ext4.js` | 空数组 → 20 张卡 |
| `docs/handoff/REPORT_E-06.md` | 本报告（新建） |

未改其他任何文件；未新增 `src/` 文件；未动 `life.js` / `scenes.js` / 构建 / 发布脚本；未碰剑狱线与 `dist/` / `assets/` / `public/`。

## 2. 条数统计

| 项 | 值 |
|---|---|
| 卡数 | 20 |
| id 唯一 | 20 / 20 |
| 前缀 | 全部 `a2e4_` |
| 场景 | gate 7 · map 7 · plaza 6 |
| 年龄 | ageMin 16/17/18 → ageMax 全部 24（16–24 每一年都有 2 张以上可抽） |
| 每卡汉字数（body+选项+res） | 180–218，平均 197 |
| 选项数 | 每张 3 个 |
| 数值 | 功德 1–5 · 悟 1 · 业力 +1 · 灵石 −2/−3/+2 · 寿元 −1 |
| log kind | deed / omen / bond（`grudge` 不在 `life.KIND`，见 §6） |

| id | 年龄 | 场景 | 标题 | 汉字 |
|---|---|---|---|---|
| a2e4_root_trace | 16–24 | gate | 石台上那块浅的 | 186 |
| a2e4_gate_roster | 16–24 | gate | 牌背面的替字 | 195 |
| a2e4_plaza_rice_bucket | 16–24 | plaza | 桶底半勺 | 182 |
| a2e4_map_first_debt | 16–24 | map | 差一块灵石 | 207 |
| a2e4_gate_beggar | 16–24 | gate | 隔一道门槛 | 181 |
| a2e4_map_first_secret | 17–24 | map | 没粘口的信 | 194 |
| a2e4_map_mule_load | 17–24 | map | 绕半天路 | 180 |
| a2e4_plaza_root_read | 17–24 | plaza | 念到你的那一栏 | 192 |
| a2e4_plaza_first_grudge | 18–24 | plaza | 他等了两年 | 196 |
| a2e4_gate_night_tracks | 18–24 | gate | 一行泥脚印 | 183 |
| a2e4_gate_lost_tag | 18–24 | gate | 石缝里的腰牌 | 206 |
| a2e4_gate_late_knock | 18–24 | gate | 落了闩 | 207 |
| a2e4_gate_new_disciple | 18–24 | gate | 他喊你师兄 | 215 |
| a2e4_map_milestone | 18–24 | map | 倒了的界石 | 212 |
| a2e4_map_broken_cart | 17–24 | map | 替他看一会儿 | 218 |
| a2e4_map_shortcut | 18–24 | map | 三根断香 | 193 |
| a2e4_map_road_guide | 18–24 | map | 洇开的关防印 | 200 |
| a2e4_plaza_errand_board | 17–24 | plaza | 两行字糊了 | 200 |
| a2e4_plaza_talisman | 18–24 | plaza | 石板缝里的符 | 195 |
| a2e4_plaza_seat | 17–24 | plaza | 石上那件外袍 | 188 |

## 3. 「第一次」五张

| 主题 | 卡 | 写法 |
|---|---|---|
| 第一次测灵根（余波） | `a2e4_root_trace` | 石台上按出的浅坑与裂纹；不重写测灵根仪式 |
| 第一次测灵根（被人念出来） | `a2e4_plaza_root_read` | 名册当众念灵根一栏；不出声或出声都要付代价 |
| 第一次因果（垫出去的一笔） | `a2e4_map_first_debt` | 替差一块灵石的孩子垫册费，人没来还 |
| 第一次因果（被人记上） | `a2e4_plaza_first_grudge` | 争一个差事名额，对方在你名字后添一笔 |
| 第一件心事 | `a2e4_map_first_secret` | 捡到没粘口的信，藏起后每回晒被子先摸那个角 |

避让（先 `grep` 再写）：`y_ledger` 抄错名字、`y_borrow` 借药、`a2e_borrowed_name` 名字在后头、`sp_*` 五行灵根私事、`a2e3_strike_name` 名册划名、`a2e2_letter_write` 代笔、`a2e2_river_cross` 船家涨价、`a2e2_rain_shelter` 借宿、`a2_ext_third_watch` 替人抓药、`a2e_borrow_name`、`a2e2_road_inn` 驿站同住。灵根两张不写具体品阶，避免与玩家实际灵根冲突。

## 4. 自检原始输出

```text
$ node --check src/data_events_ext4.js
（无输出，退出码 0）

$ node scripts/validate-content.mjs
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 494 · 心事 135 · 账本开头 26 · 回响链 30 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 494 项 · id 唯一 494 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 135 项 · id 唯一 135 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 28 项 · PEOPLE_ORDER 11 人 / NPCS 11 人 · 错误 0 · 提示 0
-- 4. 因果链 · 结构 --
   [PASS] 30 项 · 开头 26 张 / 回响 30 链 · three-act 23 · legacy-single 4 · branched 3 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 26 项 · 模拟 26 条 / 44 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 36 项 · ext 开头 18 / ext 链 18 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 1489 项 · 扫描 1489 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
...
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

两条 WARN 均非本批：
- `标题重复 2 次：「丹房起火」`（既有卡，别的文件）
- `LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔`（既有链）

自写结构审计（临时脚本，未入库）：

```text
count 20 unique ids 20
prefix ok true
数值范围 merit 1..5（43 处） | wu 1..1（17 处） | karma 1..1（12 处） | addLingshi 2..2（5 处） | spendLingshi 2..3（3 处）
AI 味词命中 无
问题 无
```

`sim-events.mjs` 每年只抽不答，抽卡位被 `o_pick` / `goal_pick` 等必答卡占满（D-1 已记录），它只证明「不崩不报错」，不能证明本批可见。可达性见 §5。

## 5. 可达性（临时脚本，未入库）

模拟方式：每年 `drawEvent` 后在候选选项里随机作答（不答必答卡会永远卡在 `o_pick`），跑 600 世，统计 16–24 岁实际出现的本批卡：

```text
runs 600
a2e4 命中次数合计 132 种类 20 /20
12 a2e4_gate_late_knock
12 a2e4_gate_lost_tag
11 a2e4_plaza_first_grudge
10 a2e4_map_mule_load
10 a2e4_gate_roster
9 a2e4_plaza_rice_bucket
9 a2e4_gate_night_tracks
8 a2e4_gate_new_disciple
7 a2e4_root_trace
6 a2e4_plaza_errand_board
6 a2e4_plaza_talisman
5 a2e4_map_first_debt
5 a2e4_map_broken_cart
5 a2e4_map_milestone
4 a2e4_plaza_root_read
4 a2e4_gate_beggar
3 a2e4_map_shortcut
3 a2e4_map_first_secret
2 a2e4_map_road_guide
1 a2e4_plaza_seat
```

**窗口为什么全部拉到 24**：先按 16–17 / 17–19 / 18–21 的窄窗跑同一脚本，200 世只有 2/10 张露过面（8 次）——16–21 岁被出身、立愿、择路、命里人、故人、章节卡占满，早年版真正抽到多在 22–24 岁，窄窗卡已经过期。改成 `ageMax: 24` 后 20/20 可达。

**结论**：内容侧能保证「16–24 每一年都有卡可抽」（16 岁 5 张、17 岁 11 张、18–24 每年 20 张）；但每世 early 卡总量约 2 张（`life.js` 0.03 段 `earlySeenN < 2` 与 0.8 段抽签门），本批单卡约 0.3–2%/世。要提「首小时每 1–2 年必见」的实际体感，需 K 轨/lead 调 early 额度（D-3）；内容侧改不了上限。

## 6. 依赖 / 待定

1. **`early: true`**：本批唯一非必需字段，沿用 `data_early.js` 既有写法，不新增系统字段。作用是进 16–24 早年版池；去掉后 60 世模拟 0 次命中（这张卡的核心就是首小时，建议保留）。
2. **log kind**：卡面要求「deed/omen/bond/grudge」，但 `life.KIND` 只有 `deed/bond/evil/omen`，`grudge` 不存在（写了会 ERROR）。本批用 `deed/omen/bond`，业力走 `ensure(s).karma += 1`。
3. **字数口径**：按「body + 3 个选项文案 + 3 个 res」的汉字数计 180–280；既有 `a2e3_*` 同口径平均 142，本批平均 197。若 lead 要与既有卡对齐，我再压到 150 上下。
4. **不写具体灵根品阶**：两张灵根卡只写「浅坑 / 名册那一栏」的余波，避免与玩家实际抽到的灵根文本冲突。
5. **不新增系统字段 / 人物 / 物品**：`bond` 只落在既有 `w_01`（小师弟）；未调用 `ledgerAdd`，不新开因果链、不碰既有 8 条链。
6. **E-07 未开工**：按要求等通知。

## 7. commit / 分支

- 分支：`deliver/E-06`（只推这一条）
- 基线：`acc01e5`（origin/main）
- 样板第一版：`9d0d211` `content(E-06): 首小时事件样板 10 张（16–24 岁，gate/map/plaza）`
- 完成版：`f4e2f97` `content(E-06): 首小时事件 20 张补齐（16–24 岁，gate/map/plaza）`（同分支追加，不 force push；未推 main）
