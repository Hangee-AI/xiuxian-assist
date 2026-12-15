# REPORT_E-07 · 转折事件（24–36 岁）· 第一版待反馈

- 任务：W3 串内 E-07（最新口径：15 张 24–36 岁“转折事件”，library/sword/alchemy/forest，forest 替代 tribulation，id 前缀 `a2e5_`）
- 基线：`acc01e5`（origin/main）
- 分支：`deliver/E-07`
- 本版：**15 / 15 张**（仍标第一版待反馈；样板 8 张首轮核对已通过）
- commit：`e5045da`（15 张全量；报告回填提交紧随其后）

## 1. 文件清单

| 文件 | 动作 | 说明 |
|---|---|---|
| `src/data_events_ext5.js` | 修改 | 写入 15 张 `EVENTS_EXT5` 事件卡；仅数组内容与文件头注释，未改接线 |
| `docs/handoff/REPORT_E-07.md` | 修改 | 本报告 |

未改其他文件；未碰 `src/life.js` / `src/scenes.js` / 剑狱线 / `dist` / `assets` / `public`。

## 2. 条数与场景分布

- 15 张：`library` 4、`sword` 4、`alchemy` 4、`forest` 3。
- 年龄：全部落在 24–36；单卡窗口 24–30、24–32、24–33、24–34、25–35、26–36。
- 每卡 3 个选项；每卡至少有 1 个真实代价（1 年 / 2–3 灵石 / 业力 +1 / 失去署名、现钱或机会）。

| # | id | 场景 | 年龄 | 转折类型 | 取舍 |
|---|---|---|---|---|---|
| 1 | `a2e5_lib_scribe_name` | library | 24–32 | 第一次被看见（抄本末页落名） | 落名担错字 / 不落名领 2 灵石 / 只写年份 |
| 2 | `a2e5_lib_loan_tag` | library | 25–35 | 第一次被冒名（借书牌） | 交执事查（1 年）/ 自己找人（1 年）/ 认下赔 2 灵石 |
| 3 | `a2e5_sword_first_pick` | sword | 24–30 | 第一次选择（剑冢三柄） | 轻剑省力 / 重剑花 1 年 / 拔无登记剑（业 +1、1 年） |
| 4 | `a2e5_sword_called_out` | sword | 26–36 | 第一次被看见（晨课出列） | 照实走 / 走快蒙过去（业 +1）/ 认没练（1 年） |
| 5 | `a2e5_alc_scale` | alchemy | 24–34 | 第一次掌秤（徇私与否） | 照秤给 / 秤星回半钱（业 +1）/ 自补 3 灵石 |
| 6 | `a2e5_alc_receipt` | alchemy | 26–36 | 第一次签收（少一颗丹） | 照实写不签（1 年）/ 自补一颗（1 年）/ 签字不说（业 +1） |
| 7 | `a2e5_forest_herb_plot` | forest | 24–32 | 第一次冒犯（踩倒三株黄芪苗） | 赔 3 灵石 / 说没看见（业 +1）/ 帮补种（1 年） |
| 8 | `a2e5_forest_rain_shed` | forest | 25–35 | 第一次冒犯（猎棚干粮） | 吃一半留 2 灵石 / 饿到雨停（1 年）/ 带走（业 +1） |
| 9 | `a2e5_lib_wrong_shelf` | library | 24–33 | 第一次冒犯（书放错格） | 马上取回 / 装不知道（业 +1）/ 留字条认错 |
| 10 | `a2e5_lib_margin_note` | library | 25–35 | 第一次被看见（页边留字） | 擦掉 / 留着看后来人 / 折角被罚 2 灵石 |
| 11 | `a2e5_sword_night_door` | sword | 26–36 | 第一次选择（守夜开不开门） | 不开（守规矩）/ 开门（业 +1、1 年）/ 隔门递剑 |
| 12 | `a2e5_sword_hilt_carve` | sword | 24–34 | 第一次冒犯（剑柄刻字） | 认了磨掉 / 说买来就有（业 +1）/ 求留着（1 年） |
| 13 | `a2e5_alc_borrow_fire` | alchemy | 24–34 | 第一次选择（邻炉借火） | 让他等 / 开盖分火 / 炉底夹炭（1 年） |
| 14 | `a2e5_alc_label` | alchemy | 26–36 | 第一次被看见（药签署名） | 重写 / 照歪的贴 / 请婆婆写（1 年） |
| 15 | `a2e5_forest_bell` | forest | 24–33 | 第一次选择（林口摇铃） | 摇铃进林 / 不摇（业 +1）/ 摘铃进林（业 +1、1 年） |

## 3. id 唯一与字段

- 15 个 id 全部 `a2e5_` 前缀，互不重复；并入运行时 `EVENTS` 后全局 489 张，无重 id（脚本核对，见 §4）。
- 字段只用既有：`id / once / scenes / kicker / ageMin / ageMax / title / body / opts[{t,res,fx}]`；`fx` 只用 `spend / spendLingshi / gainMerit / addLingshi / ensure().wu / ensure().karma / mark / log`。
- `log` 类型：`deed` 29 次、`evil` 9 次、`omen` 7 次。**未用 `grudge`**：`life.KIND` 只有 `deed/bond/evil/omen`，`scripts/validate-content.mjs` 也按这四类校验（见 VALIDATE.md）；业力 +1 的卡统一记 `evil`。
- 汉字数（body + 3 个选项 t/res，按 CJK 字符计）：200 / 198 / 200 / 187 / 183 / 190 / 196 / 185 / 199 / 188 / 194 / 192 / 203 / 196 / 193，均在 180–280。
- 数值上限：功德最高 5、悟最高 1、业力只 +1、灵石支出 2–3、灵石收入 2；时间代价最多 1 年。

## 4. 自检原始输出

### `node --check src/data_events_ext5.js`

```text
（无输出，退出码 0）
```

### 条数 / 长度 / id 唯一（自写临时脚本，未入库）

```text
a2e5_lib_scribe_name | library | 24-32 | 汉字 200 | opts 3
a2e5_lib_loan_tag | library | 25-35 | 汉字 198 | opts 3
a2e5_sword_first_pick | sword | 24-30 | 汉字 200 | opts 3
a2e5_sword_called_out | sword | 26-36 | 汉字 187 | opts 3
a2e5_alc_scale | alchemy | 24-34 | 汉字 183 | opts 3
a2e5_alc_receipt | alchemy | 26-36 | 汉字 190 | opts 3
a2e5_forest_herb_plot | forest | 24-32 | 汉字 196 | opts 3
a2e5_forest_rain_shed | forest | 25-35 | 汉字 185 | opts 3
a2e5_lib_wrong_shelf | library | 24-33 | 汉字 199 | opts 3
a2e5_lib_margin_note | library | 25-35 | 汉字 188 | opts 3
a2e5_sword_night_door | sword | 26-36 | 汉字 194 | opts 3
a2e5_sword_hilt_carve | sword | 24-34 | 汉字 192 | opts 3
a2e5_alc_borrow_fire | alchemy | 24-34 | 汉字 203 | opts 3
a2e5_alc_label | alchemy | 26-36 | 汉字 196 | opts 3
a2e5_forest_bell | forest | 24-33 | 汉字 193 | opts 3
cards 15 bad 0 EVENTS 489
```

### `node scripts/validate-content.mjs`

```text
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 489 · 心事 135 · 账本开头 26 · 回响链 30 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 489 项 · id 唯一 489 / 标题重复 1 · 错误 0 · 提示 1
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
   [PASS] 1504 项 · 扫描 1504 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

（WARN 2 为基线旧账，未修，符合交付口径。）

### `node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

退出码 0，不崩、不报错。

## 5. 撞车检查（先 grep）

- E-06 分支 `deliver/E-06` 已 fetch 比对：其 20 张 `a2e4_` 全在 `gate/plaza/map`，本批 15 张在 `library/sword/alchemy/forest`，无场景/标题/桥段重合。
- 标题全库比对：15 个标题均无重复（`EVENTS` 489 张，标题重复仅基线旧账「丹房起火」）。
- 既有同场景卡比对后避开：抄书/残页/旧信/书脊灰/梯子/草籽（library），磨石/剑架/剑穗/断剑/挑战帖（sword），代炼/试丹/炉子排队/药渣/三味药（alchemy），捕兽夹/药圃自长/雾灯/猎人/迷路商队（forest）。
- 本批后半 7 张取材为“归架放错格、页边留字、守夜开门、剑柄刻字、邻炉借火、药签署名、林口摇铃”，与 E-06 及既有事件无同题。

## 6. 待定 / 风险（请 lead 定）

1. **可达性（待抽卡池修复后复跑）**：`src/life.js:4979` 的 26–52 岁中段优先池只收 `e.id.startsWith('a2_')`，`a2e4_/a2e5_` 等 ext 事件不进这个池；后面整池 `fresh` 又被主线/章节/命里人/山门年景年年占槽。临时脚本跑 300 世（四场景轮转、随机应答）本批 15 张出现 **0/15**。已按 lead 指示不改代码，标注“待抽卡池修复后复跑”。
2. **文风/尺度待反馈**：本版刻意压低数值（功德最高 5、悟最高 1、业力只 +1、灵石只 2–3），若 lead 认为“转折感不够”，下一版可在不改系统字段的前提下加强后果文案，不抬数值。
3. 余额不足时 `spendLingshi` 返回 false，但选项仍会扣“认赔/自补”的叙事与功德；这是既有写法（E-06 同款），本批沿用。若需“钱不够则选项不可选”，属系统层改动，未做。

## 7. 交付

- 分支：`deliver/E-07`（从 `origin/main` 的 `acc01e5` 切出）
- 仅推 `deliver/E-07`，不推 `main`，不 force；token 未落盘。
- commit：`e5045da`（15 张全量）；报告回填提交见 `git log -1 --format=%h`
