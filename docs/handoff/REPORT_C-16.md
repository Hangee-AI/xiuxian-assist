# REPORT_C-16 · 宗主 `zongzhu` 三卡链（`baishi`：拜师 / 传位 / 试心）

> **第一版待反馈**
> 卡：C-16 ｜ 轨：C（账本链）｜ 分支：`deliver/C-16`
> 基线：`fced33ad51b52daef9cdeab22e24d085e1adeb24`（`origin/main`，开工时重新 fetch 核对）
> 内容提交：`aea0235f1a3bfbf8f42ba4c43655ebbd22b39560`
> 交付文件：`src/data_ledger_ext16.js`（159 行；1 条链 / 3 张卡）＋本报告

## 1. 完成内容（逐条对卡面）

- 只写宗主 `zongzhu` 的一条三幕链，内部 chain 名 `baishi`，三卡标题为 **拜师 → 传位 → 试心**。
- 开头卡 `lg_baishi_open`：`once: true`、`sig: true`；场景 `plaza/gate/library`，年龄 20–40；恰好 3 个选项。
  - 「跪下敬茶，叫一声师父（−1 年）」：付出 1 年，好感 +12，记 `pact`。
  - 「不跪，问拜师以后能不能说不」：不按“跪下拜师、立刻得功法”的期待来；得到的是后门钥匙和三封送信差事，悟 +1、好感 +9，仍记同一笔 `pact`。
  - 「把拜师帖推回去，说只想修行」：不记账；好感 −7，并失去内门听讲、年底腰牌与冬衣，拒绝有实际代价。
- 第一幕「传位」：3 个选项；前两项均 `ledgerSettle` 后 `next` 到第二笔（`pact`、amount 2、+8 年、stage 1），第三项延账 4 年并降低好感。
- 第二幕「试心」：3 个选项，全部 `ledgerSettle`，不再 `next`。
  - 按旧例划名：好感 −6，`log('evil')` 按既有实现附带业力 +1，账以 `done` 收束；没有写成“残酷即正确”。
  - 花 1 年查清灵石去向：功德 +10、好感 +16，账以 `done` 收束。
  - 不划名也不接位：好感 −5、功德 +6，账以 `refused` 转入 `ledgerLost`，同样收束。
- 所有账目均为 `who: 'zongzhu'`、显示名「掌门」；开头两笔 id 均为 `lg_baishi_zongzhu`，后续由 `next()` 生成 `lg_baishi_zongzhu_2`。amount 为 1 / 2，未超 1–12。
- 数值克制：好感 +12/+9/−7 → +15/+11/−5 → −6/+16/−5；功德 +8/+10/+6；悟 +1；三次 `spend(s,1)`；无灵石、物品、寿元上限、渡劫加成或剑意发放。日志只用 `deed/omen/bond/evil`，第三参均传 `zongzhu`。
- 字数按三张卡的标题、正文、选项与 `res` 的纯汉字合计 **1,639**；只算正文与 `res` 为 **1,525**，在每链约 1,500–2,000 字范围内。
- 未改 `data_ledger.js`、`life.js`、`data_people.js`、校验器或其他 ext；未新增人物、物品、flag 和系统字段，也未接主线井 / 乙字名单的新分支。

## 2. 自检原始输出尾部

### `node --check src/data_ledger_ext16.js`

```text
（无输出）
check_exit=0
```

### `node scripts/sim-events.mjs 40`

裸基线与临时叠加 N-06 人物词条的集成树均退出 0。集成树原始输出尾部：

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
sim_exit=0
```

### `node scripts/validate-content.mjs`：集成依赖后 `ERROR 0 · WARN 2`

**重要基线说明**：`fced33a` 的 `PEOPLE` 实际只有 28 人，`zongzhu` 尚未合入。W3 `origin/deliver/N-06` 已有该人物词条，但不在 `origin/main`，也未合入本分支。为验证真实合并结果，另建临时目录：`fced33a` 全树 ＋ 本卡最终文件 ＋ `origin/deliver/N-06:src/data_people_ext.js`。该 N-06 文件只用于临时测试，**没有提交到 C-16 分支**。在临时树执行同一校验命令，结果为：

```text
事件 475 · 心事 135 · 账本开头 27 · 回响链 31 · 人物 32
-- 4. 因果链 · 结构 --
   [PASS] 31 项 · 开头 27 张 / 回响 31 链 · three-act 24 · legacy-single 4 · branched 3 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 27 项 · 模拟 27 条 / 46 个开头选项 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 1474 项 · 扫描 1474 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

   baishi     新格式  回响 2 张
   baishi 开头选项 0：「传位」[advanced/advanced/deferred] → 「试心」[settled/settled/settled] → 收束
   baishi 开头选项 1：「传位」[advanced/advanced/deferred] → 「试心」[settled/settled/settled] → 收束

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
integrated_validate_exit=0
```

两条 WARN 均为既有问题：`EVENTS` 的「丹房起火」标题重复；`LEDGER_RETURNS.med` 第一幕只有 1 个选项挂第二笔。本链没有新增 WARN。

### 同一命令在未叠加 N-06 的 `fced33a` 裸基线上

```text
[ERROR] LEDGER_OPENERS:lg_baishi_open.opt0 — 账 who 不存在：'zongzhu'
[ERROR] LEDGER_OPENERS:lg_baishi_open.opt1 — 账 who 不存在：'zongzhu'

================================================================
汇总：ERROR 2 · WARN 2
未通过：先修 ERROR（退出码 1）
================================================================
bare_validate_exit=1
```

除上述两项 `who` 注册依赖外，裸基线没有结构、闭链、运行时、数值或日志 ERROR；第 5 节运行时闭合仍为 PASS。未通过修改人物表或绕过校验器来消红，因为那会越过本卡文件边界。请 lead 在合入 N-06 后复跑；若 lead 希望 C-16 独立于 N-06 先合，需要先决定 `zongzhu` 的人物注册来源。

## 3. 与谁有依赖 / 待 lead 定事项

1. **依赖 W3 N-06 的 `zongzhu` 人物词条**（远端 `deliver/N-06`，提交 `dfd8e72`）；这是当前裸基线无法达到 `ERROR 0` 的唯一原因。
2. 链名 `baishi` 与三卡标题是否合意；chain 名采用首拍「拜师」，内部覆盖拜师、传位、试心三拍。
3. 任务表称「宗主」，N-06 与现有主线显示名均为「掌门」；本链沿用「掌门」，未另造称谓。
4. 本链新增的具体庶务背景（三枚灵石错记、前任执事挪款、管库弟子面临除名）是否与后续宗门剧情相容；没有改动既有主线事实。

## 4. 已知不足 / 下一步

- 未跑构建、发布或浏览器实机；按任务边界只做 Node 语法、内容校验和事件模拟。
- 未新增信物，避免占用新的存档字段或人物奖励逻辑。
- **第一版交完即停，等待 lead 的 `R-C-16`；不开始 C-17。**
