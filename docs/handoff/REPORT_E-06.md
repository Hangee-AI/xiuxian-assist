# REPORT_E-06 · 首小时 / 前三岁事件卡（+20 张，16–24 岁）

> 分支 `deliver/E-06` · 基线 `acc01e5`（origin/main）· 状态：**第一版待反馈（样板 10 张）**

## 0. 三行话

- 交了：`src/data_events_ext4.js` 前 10 张 16–24 岁样板卡（gate 4 / map 3 / plaza 3），每张 180–207 汉字，全部 `once: true, early: true`。
- 自检：`node --check` 通过；`node scripts/validate-content.mjs` → ERROR 0 / WARN 2（均为既有内容，非本批）；`node scripts/sim-events.mjs 40` 不崩不报错。
- 请 lead 定：① 是否接受给 20 张都加 `early: true`（进入 16–24 岁早年版池）；② 每张 180–280 字的口径是否按「body + 选项 + res」计（既有 ext3 平均 142 字，本批更长）；③ 早年版实际每世只稳定出约 2 张，需 K 轨调额度，内容侧只能做到「每年都有卡可抽」。

## 1. 文件清单

| 文件 | 改动 |
|---|---|
| `src/data_events_ext4.js` | 空数组 → 10 张卡（本版样板） |
| `docs/handoff/REPORT_E-06.md` | 本报告（新建） |

未改其他任何文件；未新增 `src/` 文件、未动 `life.js` / `scenes.js` / 构建 / 发布脚本。

## 2. 条数统计（本版）

| 项 | 值 |
|---|---|
| 卡数 | 10 |
| id 唯一 | 10 / 10 |
| 前缀 | 全部 `a2e4_` |
| 场景 | gate 4 · map 3 · plaza 3 |
| 年龄覆盖 | ageMin 16/17/18 → ageMax 全部 24（覆盖 16–24 每一年） |
| 每卡汉字数（body+选项+res） | 180–207，全部落在 180–280 |
| 选项数 | 每张 3 个 |
| 数值 | 功德 1–5 · 悟 0–1 · 业力 0–1 · 灵石 −2/−3/+2 · 寿元 −1 |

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

## 3. 「第一次」五张（本版含 5 类各 1 张）

| 主题 | 卡 | 写法 |
|---|---|---|
| 第一次测灵根（余波） | `a2e4_root_trace` | 石台上按出的浅坑与裂纹；不重写测灵根仪式 |
| 第一次测灵根（被人念出来） | `a2e4_plaza_root_read` | 名册当众念灵根一栏；主角不出声或出声都要付代价 |
| 第一次因果（垫出去的一笔） | `a2e4_map_first_debt` | 替差一块灵石的孩子垫册费，人没来还 |
| 第一次因果（被人记上） | `a2e4_plaza_first_grudge` | 争一个差事名额，对方在你名字后添一笔 |
| 第一件心事 | `a2e4_map_first_secret` | 捡到没粘口的信，藏起来后每回晒被子先摸那个角 |

均已 `grep` 既有事件/心事/链，避开：`y_ledger` 抄错名字、`y_borrow` 借药、`a2e_borrow_name` 名字在后头、`sp_*` 灵根私事（金木水火土各卡）、`a2e3_strike_name` 名册划名、`a2e2_letter_write` 代笔。灵根卡不写具体品阶，避免与玩家实际灵根冲突。

## 4. 自检原始输出

```text
$ node --check src/data_events_ext4.js
（无输出，退出码 0）

$ node scripts/validate-content.mjs
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 484 · 心事 135 · 账本开头 26 · 回响链 30 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 484 项 · id 唯一 484 / 标题重复 1 · 错误 0 · 提示 1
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
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 64，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

两条 WARN 均非本批：
- `标题重复 2 次：「丹房起火」`（既有卡，别的文件）
- `LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔`（既有链）

> 说明：`sim-events.mjs` 每年只抽不答，抽卡位被 `o_pick` / `goal_pick` 等必答卡占满（D-1 已记录），因此它的作用是「不崩不报错」，不能证明本批卡可见。可达性见 §5。

## 5. 可达性（临时脚本，未入库）

自写 200 世模拟：每年 `drawEvent` 后在候选选项里随机作答（不跑必答卡会永远卡在 `o_pick`），统计 16–24 岁实际出现的本批卡：

```text
runs 200
a2e4 命中次数合计 34 种类 10 /10
5 a2e4_plaza_rice_bucket
5 a2e4_map_first_secret
4 a2e4_root_trace
4 a2e4_gate_beggar
4 a2e4_map_first_debt
3 a2e4_gate_roster
3 a2e4_plaza_first_grudge
2 a2e4_plaza_root_read
2 a2e4_gate_night_tracks
2 a2e4_map_mule_load
```

**窗口为什么要拉到 24**：先按 16–17 / 17–19 / 18–21 的窄窗跑同一脚本，200 世只有 2/10 张露过面（8 次）——16–21 岁被出身、立愿、择路、命里人、故人、章节卡占满，早年版真正抽到多在 22–24 岁，窄窗卡已经过期。改成 `ageMin 16/17/18 → ageMax 24` 后 10/10 可达。这也说明「每 1–2 年必有卡」在内容侧只能保证「每年都有可抽的卡」，实际每年出不出仍是机制决定。

结论：内容侧只能保证「16–24 岁每一年都有 2 张以上可抽的卡」；每世稳定只出约 2 张 early 卡（`life.js` 0.03 段 `earlySeenN < 2` 与 0.8 段抽签门），本批单卡约 1–2.5%/世。这是 D-3「卡池可达性」的机制问题，需 K 轨/lead 调节早年版额度；若要求本批每世见到 3–4 张，内容侧改不了上限。

## 6. 依赖 / 待定

1. **`early: true`**：本批唯一非必需字段，沿用 `data_early.js` 既有写法，不新增系统字段。作用是进入 16–24 岁早年版池；若 lead 不要，可整批去掉，但可见率会更低（60 世模拟 0 次命中）。
2. **log kind**：卡面要求「deed/omen/bond/grudge」，但 `life.KIND` 只有 `deed/bond/evil/omen`，`grudge` 不存在（校验器会报 ERROR）。本批用 `deed/omen/bond`，业力用 `ensure(s).karma += 1`。
3. **字数口径**：按「body + 3 个选项文案 + 3 个 res」的汉字数计 180–280；既有 `a2e3_*` 同口径平均 142，本批明显更长。若要与既有卡对齐，需 lead 明确，我再压。
4. **不写具体灵根品阶**：灵根两张卡只用「浅坑 / 名册那一栏」写余波，避免与玩家实际抽到的灵根文本冲突。
5. **样板后 10 张**：已按同结构续写（gate 7 / map 7 / plaza 6，覆盖 16–24 每一年），等本版方向确认后一起交；若本版需要改，我会同批改齐。

## 7. commit / 分支

- 分支：`deliver/E-06`
- 基线：`acc01e5`（origin/main）
- 本版 commit：见本分支 `git log`（样板提交，随后同一分支补第二批，不 force push）
