# REPORT_C-22 · 抄书人 lib_scribe 三幕链（抄书 / 代笔 / 偷书）

- 卡：C-22 ｜ 轨：C（账本链） ｜ 分支：`deliver/C-22`（commit SHA 见分支 HEAD）
- 交付文件：`src/data_ledger_ext22.js`（1 条链 = 开头 1 张 + 回响 2 张；开头 3 选项、回响各 3 选项）
- 报告：`docs/handoff/REPORT_C-22.md`（本文件）

## 1. 字数与口径

- **口径**：正文 `body` ＋ 选项文案 `t` ＋ `res` 里的**纯汉字**，去标点、去空白；不含标题、账 `note`、人物名与代码。与 C-16 报告（1,639）、C-17 报告（1,515）同一口径。
- **本链：1,653 汉字**（正文 1,087 ＋ 选项 116 ＋ res 450）。
- 三幕正文分别 368 / 339 / 380 汉字；9 条 `res` 为 46–54 汉字（C-17 为 43–53，同一算法）。
- 若只算正文（不含选项与 `res`）为 1,087；把非空白字符也算上为 1,903。本报告以 1,653 为准，不另立口径。

## 2. 完成内容（逐条对卡面）

- 写 `src/data_ledger_ext22.js`，链名 `libscribe`，`who:'lib_scribe'`、`name:'抄书人'`，场景 `library` 为主、`map` 兜底，年龄窗口 20–46。
- 开头卡 `lg_libscribe_open`：`once:true / sig:true`，3 选项。
  - 「在领书单上添一句『领时已缺』（−1 年）」：记账，`kind:'pact'`、`due +6`；真实代价是往后一年阁里领书都要你画押。
  - 「陪她去执事房，把缺页先报上去」：记账，`kind:'favor'`、`due +6`；不按她「别声张」的期待来，她被扣三个月月钱，你陪她走这一趟。
  - 「说这是阁里的规矩，你插不了手」：拒绝，好感 −6、`log omen`，链不开；她自己赔钱，桌子挪到窗下。
- 第一幕回响「代笔」：3 选项，2 个 `ledgerSettle + next(stage:1)`（认错赔钱／只推给煎法），1 个「把字条退回去」只把 `due +5`、`shown=-99`，账继续挂着。
- 第二幕回响「偷书」：3 选项全部 `ledgerSettle`，都不 `next`：
  - 替她把底本带出阁换页：好感 +12、业力 +1。
  - 把布包放回桌上让她自己还：好感 −6、功德 +4，第二天清架把缺页和错字一起圈出来。
  - 把底本抱去执事房连今晚的事一起说（−1 年）：好感 +8、功德 +10。
- 数值均在卡面区间：好感 +8~12 / −6；功德 +4~10；业力 +1；耗时 −1 年；`log` 只用 `deed / bond / omen / evil`；每条记账都带 `who`、`amount:1`、`note`。
- 业力说明：代笔第二支用 `log('evil')`，按既有实现附带业力 +1；「偷书」第一支手写 `karma += 1`。两条分属不同选择路径，单条路径最多 +1。
- 剧情物：抄一页两文、三十页六十文、月钱四十文、缺页赔一页五十文、药钱二百文、抄本盖「抄讫」印、领书单、蓝布包、借书签、浆糊碗。没有新增系统字段、人物词条或背包物品；「老执事」「值夜的」只作背景称谓，未挂好感或账。

### 链一览

| chain | 人物 | 开头卡 id | 场景/年龄 | 账 kind/due | 两幕回响 | 选项数 |
|---|---|---|---|---|---|---|
| libscribe | 抄书人 `lib_scribe` | `lg_libscribe_open` | `library,map` / 20–46 | `pact` / +6（报缺页支为 `favor`） | 代笔 → 偷书 | 3 / 3 / 3 |

### 与既有内容的错开（读过的文件 / grep）

- 读过 `src/data_people_ext2.js` 的 `lib_scribe` 词条（`name:'抄书人'`、`role:'抄书弟子'`、`scene:'library'`、`art:'lib_young_scholar.png'`），以及 `src/data_events_ext5.js` 的 `a2e5_lib_scribe_name`、`a2e5_lib_margin_note` 和 `src/data_events_ext.js` 的 `a2e_book_return`。
- 本链不写抄本末页署名（`a2e5_lib_scribe_name`），不写书页边上的字（`a2e5_lib_margin_note`），不写借书牌/还书手续（`a2e5_lib_loan_tag` / `a2e_book_return`），也不写 C-19 `lib_clerk` 的「抄经/借书/还书」。
- 全链没有让抄书人离开藏经阁做事；「偷书」是她清架前夜把底本包进蓝布、想换掉抄错的一页，不是把书盗卖。
- grep `libscribe` / `lg_libscribe`：baseline 无同名链或 id。

## 3. 自检输出（原始输出尾部）

- `node --check src/data_ledger_ext22.js`：

```text
（无输出）
check_exit=0
```

- `node scripts/validate-content.mjs`：

```text
事件 551 · 心事 183 · 账本开头 35 · 回响链 39 · 人物 40
   [PASS] 39 项 · 开头 35 张 / 回响 39 链 · three-act 30 · legacy-single 4 · branched 5 · 错误 0 · 提示 1
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
   libscribe  新格式  回响 2 张
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
```

两条 WARN 均为 baseline 既有（`丹房起火` 重名、`med` 第一幕挂账选项不足），本链没有新增 WARN；`libscribe` 在因果链一览里是「新格式 · 回响 2 张」，运行时闭合模拟通过。

- `node scripts/test-ledger.mjs`：

```text
PASS L15b 转手不算清账 · got=0 want=0

===== 222 PASS / 0 FAIL =====
ledger_exit=0
```

- `node scripts/sim-events.mjs 40`：

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 75，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
sim_exit=0
```

（事件种类数每次随机，75–81 之间浮动；前两行稳定。）

## 4. 与谁有依赖 / 待 lead 定事项

- **称谓**：卡面写「抄书少年」，`PEOPLE` 正式词条是 N-07 的「抄书人」，词条注明立绘为十八岁女性、代词用「她」。本链按词条写「抄书人 / 她」，账 `name` 也用「抄书人」。是否回改卡面「少年」二字，待 lead 定。
- **链名**：`scripts/validate-content.mjs:662` 的开头卡 id 正则只允许 `lg_[a-z0-9]+_open`（chain 段不含下划线），所以用 `libscribe`，没有采用 S-18 建议的 `lib_scribe_book`。若要改成带下划线的键，需要同时放宽 validator，待 lead 定。
- 账 id `lg_libscribe_lib_scribe` / `lg_libscribe_lib_scribe_2` 是稳定内部键，不随人物称谓变。
- 正文里的「老执事」按 `lib_clerk` 的背景使用，未点名、未加好感、未写进 C-19 的抄经/借书线；若 lead 认为会与 C-19 撞人，可改成「管阁的」或另一位执事，待 lead 定。
- 与主线 `q2_06_ledger` / `q2_27_name` 只有语义呼应（阁里的账与名册），未接任何 flag；是否回收这本《百草方》，待 lead 定。

## 5. 已知不足 / 下一步

- 回响卡未加 `scene` 字段，沿用开头账的 `scene:'library'`，到期在藏经阁弹出；若 lead 希望第一幕可在 `map` 触发，需要把 `ledgerAdd` 的 `scene` 改为 `any`。
- 「附子一枚，先煎 / 同煎」是剧情用的具体物，未做医理校验；只作为抄书人抄错的字，不构成用药建议。
- 本卡只改 `src/data_ledger_ext22.js` 与本报告；未跑 build/vite/release-check/publish，未推 `main`，未 force push。
