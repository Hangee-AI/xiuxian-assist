# REPORT_C-11 · C-11 账本链（陈执事 chen 第二链 · 一条四幕链）

> **状态：第一版待反馈**（按 W3 要求先交样板：1 条完整四幕链；等 lead 反馈后再动 C-12）
> 文件：`src/data_ledger_ext11.js`（只改这一个）+ 本报告。`data_ledger.js`、`life.js`、`scenes.js` 均未动。
> 分支：`deliver/C-11`；commit：见文末 §9。

## 给用户的三行话（请转给 lead）
- 交了：陈执事 `chen` 的一条四幕链 **yazhang（炉册上那两格 → 铜秤 → 你自己去说 → 最后一页）**，主题照最新派单「替你压过一次 → 压不住了 → 你自己去说 → 最后一次」；只写叙事，不新增系统字段、人物、物品。
- 自检：`node --check` 通过；`validate-content` **ERROR 0**（WARN 2 为既有 `丹房起火` 重名与 `med` 第一幕，与本链无关）；`sim-events 40` 不崩；临时枚举脚本 12/12 通过（四幕全通、翻脸/认账两条收束、cond 两个边界）。
- 请 lead 定：① 链名 `yazhang`；② 四幕用了 `branch: 'ya'`（`validate-content` 的 three-act 检查只收 2 张回响，3 张必须走「分岔」分类，详见 §7.1）；③ 认账 `cond` 不满足时只隐藏「认账」，仍保留「让陈执事自己进来说 / 再拖」两条缓和路，是否要改成强制翻脸。

## 1. 条数与链清单
| 项 | 值 |
|---|---|
| 新增链 | 1 条（**4 卡**：开头 + 三幕回响） |
| chain | `yazhang` |
| 开头卡 id | `lg_yazhang_open`（场景 `alchemy / map / gate`，18–28 岁） |
| 账 id | `lg_yazhang_chen` → `lg_yazhang_chen_2` → `lg_yazhang_chen_3` |
| 账 kind | 开头 `pact` → 第一幕 `favor` → 第二幕 `favor`（认账/让执事说）或 `grudge`（翻脸）或 `pact`（让执事说那一支） |
| due | 开链 +3 年 → +3 年 → +2 年（18–28 岁开链，最晚 36 岁收束，早于陈执事 41 岁调去后山） |
| 选项数 | 开头 3 / 第一幕 3 / 第二幕 4 / 第三幕 3 |
| 正文规模 | 约 1,635 汉字（正文 + 选项结果） |
| branch | 四张卡统一 `branch: 'ya'` |

**与任务表的关系**：`TASKS_WAVE3.md` 的 C-11 原写「3 卡链 ×1：陈执事第二链（药钱/旧方/炉边第三人）」；本次按最新派单改题、改 4 卡，主题为「替压 → 压不住 → 你自己去说 → 最后一次」，且不再碰欠药/还药。若 lead 要回退到任务表原题，本链可整条撤下，只动本文件。

## 2. 四幕结构

| 幕 | 卡 | 内容一句话 |
|---|---|---|
| 一 · 替你压过一次 | 开头「炉册上那两格」 | 你守夜炉睡着，一炉养气丹成了黑渣；又把药柜第三格两味公药拿去给了山下卖炭的，没画押。陈执事在月账上把废炉写成「炉耗」、落自己名字，把少的两味写成「鼠耗」，盖住你那一横。他说：这一炉算我的。下不为例。 |
| 二 · 压不住了 | 回响「铜秤」 | 三个月后丹峰来人核月账。同一笔名连着三个月「炉耗」，「鼠耗」底下还露着你那一横。来人把药柜抽屉整屉抽出来，一味一味点数。陈执事添柴的手停在半路。 |
| 三 · 你自己去说 | 回响「你自己去说」 | 炉册送到堂上。陈执事站在廊下不进来——他是丹房执事，不能替你开口。堂上的人问你两味药是谁拿的，笔尖悬在纸上等。 |
| 四 · 最后一次 | 回响「最后一页」 | 陈执事调去后山，走前一晚把炉册最后一页一栏一栏写满「炉耗」，把你这几年废的炉都算在自己名下。他说：以后堂上查，查到的是我。这是最后一回，往后你自己压。 |

第四幕正文按上一笔的 kind 换一句尾话（`favor` /「我记着」、`grudge` /「我也记着」、`pact` /「就这么着吧」），四幕收在同一页纸上。

## 3. 让分支条件（cond）
第二幕「你自己去说」的第一个选项 **「进堂，把话认下来」** 带 `cond`：

```js
const canOwn = (s) => (personOf(s, 'chen').favor || 0) >= 20
  || Object.keys(ensure(s).ledgerDone || {}).length >= 3;
```

- 只读现有 state：`people`（陈执事好感）与账本（`ledgerDone` 已了条数），不加新字段、不读新变量。
- **条件满足 → 认账**：选项出现；认下药与炉，好感 +16、功德 +12，清这一笔，挂第三幕 `favor`。
- **条件不满足 → 翻脸**：该选项不出现；玩家只能走「把话推回丹房」（好感 −8、业 +1、记 `grudge` 挂第三幕）或「让陈执事自己进来说 / 说回去想想」两条缓和路。
- 条件是真会掉的：第一幕选「伸手把那格炭记抹平」好感只 +6（合计 16），或第二幕「说回去想想」再拖一次好感 −6（24 → 18），认账就不出现了。

## 4. 逐幕选项与数值

| 位置 | 选项 | 代价 / 收益 | 记账 / 挂下一笔 |
|---|---|---|---|
| 开头 1 | 站着看他写完 | 好感 +10 | 记 `lg_yazhang_chen`（pact，due +3，branch `ya`） |
| 开头 2 | 去执事房自首 | 功德 +8，好感 +6；执事房说月账上没你的名字（不按期待来） | 不记账、不开链 |
| 开头 3 | 把三块灵石压在账本底下（需 ≥3 灵石） | 灵石 −3，好感 +4；钱被推回来 | 不记账、不开链 |
| 第一幕 1 | 说药是我拿的 | 好感 +14，功德 +10 | 清账 + 挂 `_2`（favor，+3 年） |
| 第一幕 2 | 伸手把那格炭记抹平 | 好感 +6，功德 +4 | 清账 + 挂 `_2`（favor，+3 年） |
| 第一幕 3 | 说这个月先别抄 | 好感 −2，账延 3 年 | 不清账，账仍在 |
| 第二幕 1 | 进堂，把话认下来（cond） | 好感 +16，功德 +12 | 清账 + 挂 `_3`（favor，+2 年） |
| 第二幕 2 | 把话推回丹房 | 好感 −8，业 +1 | 清账 + 挂 `_3`（grudge，+2 年） |
| 第二幕 3 | 让陈执事自己进来说 | 好感 −4，功德 +6 | 清账 + 挂 `_3`（pact，+2 年） |
| 第二幕 4 | 说回去想想 | 好感 −6，账延 3 年 | 不清账 |
| 第三幕 1 | 把那页撕下来 | 好感 +14，功德 +10 | 清账，不再 next |
| 第三幕 2 | 让他写完 | 好感 +18，功德 +6 | 清账，不再 next |
| 第三幕 3 | 拿过笔，把自己的名字写在底下 | 好感 +16，功德 +12 | 清账，不再 next |

数值都在 `validate-content` 的 ext 建议区间内（好感 ≤18、功德 ≤12、灵石 −3、无常驻属性、无寿元）。

## 5. 自检原始输出（逐字粘贴）

- `node --check src/data_ledger_ext11.js` →

```
（无输出，退出码 0）
```

- `node scripts/validate-content.mjs`（头 20 行 + 汇总）→

```
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 475 · 心事 135 · 账本开头 27 · 回响链 31 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 475 项 · id 唯一 475 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 135 项 · id 唯一 135 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 28 项 · PEOPLE_ORDER 11 人 / NPCS 11 人 · 错误 0 · 提示 0
-- 4. 因果链 · 结构 --
   [PASS] 31 项 · 开头 27 张 / 回响 31 链 · three-act 23 · legacy-single 4 · branched 4 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 27 项 · 模拟 27 条 / 45 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 38 项 · ext 开头 19 / ext 链 19 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 1472 项 · 扫描 1472 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0
```

```
   yajian     新格式  回响 2 张
   liudeng    新格式  回响 2 张
   huaben     新格式  回响 2 张
   yifan      新格式  回响 2 张
   fuxu       新格式  回响 2 张
   dongshou   新格式  回响 2 张
   yazhang    旧链·分岔  回响 3 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

两条 WARN 均为既有内容，不是本链产生：

```
-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
```

- `node scripts/sim-events.mjs 40` →

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 65，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

（事件种类数每次抽样略有浮动，属抽样随机，非本链引入。）

- 临时枚举脚本（`/tmp/c11-check.mjs`，不进仓库；开链 → 三幕逐分支走完，核对 `ledgerDone` 与账上是否清空）→

```
PASS 开头卡 lg_yazhang_open 存在，选项 3 个
PASS 认账·撕页：lg_yazhang_chen kind=pact stage=0 branch=ya due=23 → 「铜秤」选项0 → lg_yazhang_chen_2 stage=1 kind=favor → 「你自己去说」选项0 → lg_yazhang_chen_3 stage=2 kind=favor → 「最后一页」选项0 → 清账｜收尾 账上 0 条 / ledgerDone 3
PASS 认账·让他写完：lg_yazhang_chen kind=pact stage=0 branch=ya due=23 → 「铜秤」选项0 → lg_yazhang_chen_2 stage=1 kind=favor → 「你自己去说」选项0 → lg_yazhang_chen_3 stage=2 kind=favor → 「最后一页」选项1 → 清账｜收尾 账上 0 条 / ledgerDone 3
PASS 认账·写自己名字：lg_yazhang_chen kind=pact stage=0 branch=ya due=23 → 「铜秤」选项0 → lg_yazhang_chen_2 stage=1 kind=favor → 「你自己去说」选项0 → lg_yazhang_chen_3 stage=2 kind=favor → 「最后一页」选项2 → 清账｜收尾 账上 0 条 / ledgerDone 3
PASS 抹炭记·翻脸·撕页：lg_yazhang_chen kind=pact stage=0 branch=ya due=23 → 「铜秤」选项1 → lg_yazhang_chen_2 stage=1 kind=favor → 「你自己去说」选项1 → lg_yazhang_chen_3 stage=2 kind=grudge → 「最后一页」选项0 → 清账｜收尾 账上 0 条 / ledgerDone 3
PASS 抹炭记·翻脸·写自己名字：lg_yazhang_chen kind=pact stage=0 branch=ya due=23 → 「铜秤」选项1 → lg_yazhang_chen_2 stage=1 kind=favor → 「你自己去说」选项1 → lg_yazhang_chen_3 stage=2 kind=grudge → 「最后一页」选项2 → 清账｜收尾 账上 0 条 / ledgerDone 3
PASS 第一幕拖一月后再走：lg_yazhang_chen kind=pact stage=0 branch=ya due=23 → 「铜秤」选项2 → lg_yazhang_chen stage=0 kind=pact（未了） → 「铜秤」选项0 → lg_yazhang_chen_2 stage=1 kind=favor → 「你自己去说」选项0 → lg_yazhang_chen_3 stage=2 kind=favor → 「最后一页」选项0 → 清账｜收尾 账上 0 条 / ledgerDone 3
PASS 堂上让陈执事说·pact：lg_yazhang_chen kind=pact stage=0 branch=ya due=23 → 「铜秤」选项0 → lg_yazhang_chen_2 stage=1 kind=favor → 「你自己去说」选项2 → lg_yazhang_chen_3 stage=2 kind=pact → 「最后一页」选项1 → 清账｜收尾 账上 0 条 / ledgerDone 3
PASS 堂上先拖、再翻脸：lg_yazhang_chen kind=pact stage=0 branch=ya due=23 → 「铜秤」选项0 → lg_yazhang_chen_2 stage=1 kind=favor → 「你自己去说」选项3 → lg_yazhang_chen_2 stage=1 kind=favor（未了） → 「你自己去说」选项1 → lg_yazhang_chen_3 stage=2 kind=grudge → 「最后一页」选项0 → 清账｜收尾 账上 0 条 / ledgerDone 3
PASS 好感=16 / 已了账=1：认账 cond=false，「进堂，把话认下来」不出现
PASS 强点认账仍能挂下一笔（lg_yazhang_chen_3）
PASS 拖一次后好感=18：认账 cond=false，只剩推回丹房/让执事说/再拖

结果：PASS 12 · FAIL 0
```

- 未跑：`build-*` / `vite` / `release-check` / `publish.sh`（CLOUD_OPS §3：克隆里无 dist、素材、node_modules）；未碰剑狱线、`dist*`、`assets/`、`public/`。

## 6. 与既有内容的对照（读过的文件 / 避撞）
- 读：`src/data_ledger.js`（`LEDGER_OPENERS` / `LEDGER_RETURNS`、`med` 全链）、`src/data_ledger_ext9.js`（`fuxu` 陈执事第二链最新范式）、`src/data_ledger_ext6.js`（`baoshu` 认罪/作保写法）、`src/data_people.js` 陈执事词条（账本压在炉台下、左手烫疤、调去后山）、`src/data_mind.js` 陈执事五幕（采药 / 开炉 / 留丹 / 火候手记 / 后山炉）与 `mx_chen_missing`、`src/life.js` 的 `WORLD_BEATS.chen_new`（41 岁）/ `NPC_GONE` / `ledgerTick` / `ledgerOpenerFor` / `personOf` / `KIND`。
- grep：`yazhang` / `lg_yazhang*` 全库无重复；`炉册` / `炉耗` / `鼠耗` / `铜秤` / `你自己去说` 均无既有命中（`最后一页` 只在 `data_chain2.js`、`data_dan.js`、`data_goals.js` 各有一处无关用法）；现有 26 条链名、27 张开头（含 C-10 的 `dingming`）均无 `yazhang`。
- 刻意避开：`med` 的欠药还药、`fuxu` 的每年下山送钱给吴家、`chen` 心事线的夜咳小满 / 火候手记 / 后山炉、`baoshu` 的保书按手印、`jiuan` 的旧案口供。
- 只用到陈执事一个人（`who: 'chen'`，已存在）；丹峰来人、堂上的人、里侧坐的人都不具名，不进 `PEOPLE`；未新增物品、未发 keepsake。

## 7. 待 lead 定 / 风险
1. **四幕必须带 `branch`**：`validate-content` §4 对「有 `lg_<chain>_open` 且无 branch」的链强制要求恰好 2 张回响，3 张会报 `新格式链应「开头 + 两幕」`。本链四张卡统一 `branch: 'ya'`，校验按 `branched` 放行（3 张不超上限、末幕全 settle、首幕有 next）。代价是校验一览会显示成「旧链·分岔」——只是标签，不影响运行；若 lead 希望显示「新格式」，需要 K-03 校验器放宽 three-act 到 3 张（不在本卡范围）。
2. **认账 cond 的行为**：cond 不满足时只隐藏「认账」，仍保留「让陈执事自己进来说（pact）」与「再拖」两条缓和路。若要更硬（不满足就只能翻脸），我把第二幕压成 3 选项、把认账/翻脸合成一个不分 cond 的选项，在 `fx` 里按 `canOwn` 分叉即可。
3. **开头卡可达性**：`ledgerOpenerFor` 目前仍按 `22 + seenN*5` 排队、且按数组序取第一条；本链排在 27 张开头的后段，按现状一世只摆 4 条左右，实际很难轮到。这与 D-1/Q2 的 GAP 5→4、场景精确匹配是同一问题，需 K 轨改 `life.js`；内容侧已把场景收窄到 `alchemy / map / gate`、年龄 18–28，等 K 轨改完即可按场景优先露头。
4. **陈执事 41 岁离山**：`ledgerTick` 会把 `who: 'chen'` 的未了账直接搁下（`shelved`）。本链 due 设计成最晚 36 岁收束，正常路径不会撞上；但如果古代/跨年把开链推到 30 岁以后，第三、四幕仍可能被 41 岁截断——按 D-1 只有 `med` 有 `goneOk` 宽限，本链没有。要不要给 `chen` 第二链同款宽限，请 lead 定（要改 `life.js`）。
5. **链名 `yazhang`**：取自「压账」。要改成 `yazhang2` / `yazhangchen` 等，只动本文件。
6. **「让分支」的呈现**：第二幕保留了 4 个选项（认账 / 推回 / 让执事说 / 再拖）。如果觉得 4 个偏多，可删「让陈执事自己进来说」这一支（连带第三幕的 `pact` 尾话），但会少一条「不按期待来」的中间态。

## 8. 没做的事
- 没有改 `src/life.js` / `src/scenes.js` 接线（ext 已接线，写入即生效）。
- 没有新增系统字段 / 人物 / 物品；没有写 keepsake。
- 没有碰剑狱线、`dist*`、`assets/`、`public/`、发布脚本；没有跑构建 / 发布 / 实机。
- 没有开始 C-12；等 lead 对这张四幕样板的反馈。

## 9. 交付信息
- 分支：`deliver/C-11`（从 `origin/main` = `acc01e5` 切出）
- 内容提交（`src/data_ledger_ext11.js` + 本报告初稿）：`610eae7`
- 报告补记提交（仅补本节 hash，分支 HEAD）：见 push 回传
- 只推 `deliver/C-11`，未推 `main`，未 force push，token 未写入任何文件/提交/报告/日志。
