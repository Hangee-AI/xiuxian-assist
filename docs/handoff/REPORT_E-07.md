# REPORT_E-07 · 场景补密（24–36 岁）· 第一版待反馈

- 任务：W3 串内 E-07（最新口径：**24 张场景补密**，`library` / `alchemy` / `sword` / `tribulation` **每景 6 张**，24–36 岁，id 前缀 `a2e5_`）
- 基线：`acc01e5`（origin/main）
- 分支：`deliver/E-07`
- 本版：**24 / 24 张**，四景各 6；仍标第一版待反馈
- commit：见 §7（本文件回填提交紧随内容提交之后）

## 1. 文件清单

| 文件 | 动作 | 说明 |
|---|---|---|
| `src/data_events_ext5.js` | 修改 | 24 张 `EVENTS_EXT5`；删去上版 3 张 forest（不在卡面），补 2 library / 2 alchemy / 2 sword / 6 tribulation；仅数组与文件头注释，未改接线 |
| `docs/handoff/REPORT_E-07.md` | 修改 | 本报告 |

未改其他文件；未碰 `src/life.js` / `src/scenes.js` / 剑狱线 / `dist` / `assets` / `public`。

## 2. 条数与场景分布

- 24 张：`library` 6、`alchemy` 6、`sword` 6、`tribulation` 6。
- 年龄：全部落在 24–36；窗口 24–30 / 24–32 / 24–33 / 24–34 / 25–35 / 26–36 / 27–36。
- 每卡 3 个选项；每卡至少 1 个真实代价（1 年 / 2–4 灵石 / 业力 +1 / 失去署名、剑、机会）。

| # | id | 场景 | 年龄 | 场景物 / 事 | 取舍 |
|---|---|---|---|---|---|
| 1 | `a2e5_lib_scribe_name` | library | 24–32 | 抄本末页落名 | 落名担错字 / 不落名领 2 灵石 / 只写年份 |
| 2 | `a2e5_lib_loan_tag` | library | 25–35 | 借书牌被冒名 | 交执事查（1 年）/ 自己找人（1 年）/ 认下赔 2 灵石 |
| 3 | `a2e5_sword_first_pick` | sword | 24–30 | 剑冢三柄剑 | 轻剑省力 / 重剑花 1 年 / 拔无登记剑（业 +1、1 年） |
| 4 | `a2e5_sword_called_out` | sword | 26–36 | 晨课出列 | 照实走 / 走快蒙过去（业 +1）/ 认没练（1 年） |
| 5 | `a2e5_alc_scale` | alchemy | 24–34 | 掌秤称药 | 照秤给 / 秤星回半钱（业 +1）/ 自补 3 灵石 |
| 6 | `a2e5_alc_receipt` | alchemy | 26–36 | 签收少一颗丹 | 照实写不签（1 年）/ 自补一颗（1 年）/ 签字不说（业 +1） |
| 7 | `a2e5_lib_wrong_shelf` | library | 24–33 | 书放错格 | 马上取回 / 装不知道（业 +1）/ 留字条认错 |
| 8 | `a2e5_lib_margin_note` | library | 25–35 | 页边留字 | 擦掉 / 留着看后来人 / 折角被罚 2 灵石 |
| 9 | `a2e5_sword_night_door` | sword | 26–36 | 守夜开不开门 | 不开（守规矩）/ 开门（业 +1、1 年）/ 隔门递剑 |
| 10 | `a2e5_sword_hilt_carve` | sword | 24–34 | 剑柄刻字 | 认了磨掉 / 说买来就有（业 +1）/ 求留着（1 年） |
| 11 | `a2e5_alc_borrow_fire` | alchemy | 24–34 | 邻炉借火 | 让他等 / 开盖分火 / 炉底夹炭（1 年） |
| 12 | `a2e5_alc_label` | alchemy | 26–36 | 药签署名 | 重写 / 照歪的贴 / 请婆婆写（1 年） |
| 13 | `a2e5_lib_overdue_slip` | library | 24–33 | 逾期单子贴柜上 | 罚抄满卷（1 年）/ 赔 4 灵石 / 说替别人借的（业 +1） |
| 14 | `a2e5_lib_copy_lent` | library | 25–35 | 借出的抄本被涂名 | 当面要回（1 年）/ 另抄一本（1 年）/ 涂回他的名（业 +1） |
| 15 | `a2e5_alc_failed_batch` | alchemy | 24–34 | 一炉发乌的凝气丹 | 登记倒掉（1 年）/ 掺进好丹（业 +1）/ 留着试（1 年） |
| 16 | `a2e5_alc_burn_hand` | alchemy | 25–35 | 学徒烫手与收膏同时 | 先收膏（1 年）/ 先送井边（1 年）/ 压火两样保一半（1 年） |
| 17 | `a2e5_sword_spar_cheat` | sword | 26–36 | 比试袖里抖沙 | 当场说破（1 年）/ 认输不说 / 下一场也装沙（业 +1） |
| 18 | `a2e5_sword_lend_name` | sword | 24–34 | 借剑挂名开价 4 灵石 | 借（灵石 +4、业 +1）/ 引荐别人 / 自己上（1 年） |
| 19 | `a2e5_trib_first_watch` | tribulation | 24–32 | 第一次守台听响动 | 举灯去看（1 年）/ 叫醒老人 / 坐着不动（1 年） |
| 20 | `a2e5_trib_three_days` | tribulation | 26–36 | 排期纸条只剩三日 | 写交代（1 年）/ 照常练剑（1 年）/ 撕纸不去（业 +1） |
| 21 | `a2e5_trib_keep_box` | tribulation | 25–35 | 上台前寄放的木匣 | 按说的烧了（1 年）/ 打开看（1 年）/ 送他家里 |
| 22 | `a2e5_trib_who_first` | tribulation | 26–36 | 谁先上台 | 换自己先上（1 年）/ 按排来 / 拉他下去（1 年） |
| 23 | `a2e5_trib_sweep_ash` | tribulation | 24–34 | 扫台扫出半枚铜钱 | 交上去 / 自己收（灵石 +2、业 +1）/ 埋在坑边（1 年） |
| 24 | `a2e5_trib_after_fail` | tribulation | 27–36 | 第一次没成下台 | 养伤等下次（1 年）/ 当天再上（1 年）/ 划掉名字（业 +1） |

## 3. id 唯一与字段

- 24 个 id 全部 `a2e5_` 前缀，互不重复；并入运行时 `EVENTS` 后全局 498 张，id 唯一 498（脚本核对，见 §4）。
- 字段只用既有：`id / once / scenes / kicker / ageMin / ageMax / title / body / opts[{t,res,fx}]`；`fx` 只用 `spend / spendLingshi / gainMerit / addLingshi / ensure().wu / ensure().karma / mark / log`。
- `log` 类型：`deed` 46 次、`evil` 14 次、`omen` 12 次（24×3 = 72 条）。**未用 `grudge`**：`life.KIND` 只有 `deed/bond/evil/omen`；业力 +1 统一记 `evil`。
- 数值上限：功德最高 5、悟最高 1、业力只 +1、灵石支出 2–4、灵石收入 2–4；时间代价最多 1 年。
- 汉字数（body + 3 个选项 t/res，按 CJK 计）：183–223，全部落在 180–280。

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
a2e5_lib_wrong_shelf | library | 24-33 | 汉字 199 | opts 3
a2e5_lib_margin_note | library | 25-35 | 汉字 188 | opts 3
a2e5_sword_night_door | sword | 26-36 | 汉字 194 | opts 3
a2e5_sword_hilt_carve | sword | 24-34 | 汉字 192 | opts 3
a2e5_alc_borrow_fire | alchemy | 24-34 | 汉字 203 | opts 3
a2e5_alc_label | alchemy | 26-36 | 汉字 196 | opts 3
a2e5_lib_overdue_slip | library | 24-33 | 汉字 220 | opts 3
a2e5_lib_copy_lent | library | 25-35 | 汉字 215 | opts 3
a2e5_alc_failed_batch | alchemy | 24-34 | 汉字 211 | opts 3
a2e5_alc_burn_hand | alchemy | 25-35 | 汉字 214 | opts 3
a2e5_sword_spar_cheat | sword | 26-36 | 汉字 202 | opts 3
a2e5_sword_lend_name | sword | 24-34 | 汉字 223 | opts 3
a2e5_trib_first_watch | tribulation | 24-32 | 汉字 195 | opts 3
a2e5_trib_three_days | tribulation | 26-36 | 汉字 194 | opts 3
a2e5_trib_keep_box | tribulation | 25-35 | 汉字 193 | opts 3
a2e5_trib_who_first | tribulation | 26-36 | 汉字 197 | opts 3
a2e5_trib_sweep_ash | tribulation | 24-34 | 汉字 184 | opts 3
a2e5_trib_after_fail | tribulation | 27-36 | 汉字 196 | opts 3
cards 24 bad 0
scenes {"library":6,"sword":6,"alchemy":6,"tribulation":6}
```

### `node scripts/validate-content.mjs`

```text
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 498 · 心事 135 · 账本开头 26 · 回响链 30 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 498 项 · id 唯一 498 / 标题重复 1 · 错误 0 · 提示 1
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
   [PASS] 1531 项 · 扫描 1531 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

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

- 全库标题比对：24 个标题均无重复；`EVENTS` 498 张里标题重复仅基线旧账「丹房起火」。
- 已删上版 3 张不在卡面的 forest 卡（`a2e5_forest_herb_plot` / `a2e5_forest_rain_shed` / `a2e5_forest_bell`），全部内容未挪进 tribulation，改为另写 6 张渡劫台卡。
- 同场景既有卡避开：抄书/残页/旧信/书脊灰/梯子（library），磨石/剑架/剑穗/断剑/挑战帖（sword），代炼/试丹/炉子排队/药渣/三味药（alchemy），`a2e3_` 的排期木牌/划名/看雷的孩子/守台老人的绳/台下的鞋/同辈灰（tribulation）。
- 本批新增 12 张取材为“逾期单子、抄本被涂名、废丹、学徒烫手、比试抖沙、借剑挂名、守台听响、三日排期、寄放木匣、谁先上台、扫台铜钱、第一次没成”，与既有卡无同题。

## 6. 待定 / 风险（请 lead 定）

1. **可达性（待抽卡池修复后复跑）**：`src/life.js:4979` 的 26–52 岁中段优先池只收 `e.id.startsWith('a2_')`，`a2e5_` 等 ext 事件不进这个池；整池 `fresh` 又被主线/章节/命里人占槽。临时脚本跑 300 世（四场景轮转、随机应答）本批 24 张出现 **0/24**。按 lead 指示不改代码，标注“待抽卡池修复后复跑”。
2. **场景覆盖**：卡面要求 tribulation 6，本版照做；上版“forest 替代 tribulation”的口径作废。若仍需 forest，请另开卡或改派，不在本卡内加。
3. **文风/尺度待反馈**：数值刻意压低（功德 ≤5、悟 ≤1、业力只 +1、灵石 2–4），若认为“补密感不够”，可在不改系统字段前提下加强后果文案，不抬数值。
4. 余额不足时 `spendLingshi` 返回 false，但选项仍会扣叙事与功德；这是既有写法（E-06 同款），本批沿用。

## 7. 交付

- 分支：`deliver/E-07`（从 `origin/main` 的 `acc01e5` 切出，本轮在既有 tip 上补 commit）
- 仅推 `deliver/E-07`，不推 `main`，不 force；token 未落盘。
- 内容 commit：见 `git log -1 --format=%h`（本报告回填提交紧随其后）
