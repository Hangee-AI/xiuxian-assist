# REPORT_C-16 · 宗主三卡链（`baishi`：拜师 / 传位 / 试心）

> **W4 收尾：占位已替换为 `zongzhu`，已并入 lead 新 main（`659f7e7`）**
> 卡：C-16 ｜ 轨：C（账本链）｜ 分支：`deliver/C-16`
> 裸基线：`fced33ad51b52daef9cdeab22e24d085e1adeb24`
> 合并前源码提交：`2e32cbbfd5ad616275be96768c8af57041adaca4`
> 当前源码提交：本报告与源码同一提交（合并 `origin/main` 后的收尾提交，SHA 见提交记录）
> 交付文件：`src/data_ledger_ext16.js`（1 条链 / 3 张卡）＋本报告

## 1. 完成内容

- 一条三幕链，chain 名 `baishi`，三卡为 **拜师 → 传位 → 试心**；正文始终写宗主 / 掌门。
- 开头 `lg_baishi_open`：`once: true`、`sig: true`，`plaza/gate/library`，20–40 岁，3 个选项。
  - 敬茶拜师：付出 1 年，好感 +12，记 `pact`。
  - 不跪并问能否说不：悟 +1、好感 +9，得到主殿钥匙与送信差事，仍记账；不按“拜师即得功法”的期待走。
  - 推回拜师帖：好感 −7，失去内门听讲、年底腰牌与冬衣；拒绝有实际代价。
- 第一幕「传位」：3 个选项；前两项 `ledgerSettle` 后 `next` 到第二笔（`pact`、amount 2、+8 年、stage 1），第三项延账 4 年并降低好感。
- 第二幕「试心」：3 个选项全部 `ledgerSettle`，不再 `next`。
  - 按旧例划名：好感 −6，`log('evil')` 按既有实现附带业力 +1。
  - 花 1 年查清灵石去向：功德 +10、好感 +16，账以 `done` 收束。
  - 不划名也不接位：好感 −5、功德 +6，账以 `refused` 转入 `ledgerLost`。
- 数值：好感 +12/+9/−7 → +15/+11/−5 → −6/+16/−5；功德 +8/+10/+6；悟 +1；三次 `spend(s,1)`。无灵石、物品、寿元上限、渡劫加成或剑意发放；日志只用 `deed/omen/bond/evil`。
- 按标题、正文、选项和 `res` 的纯汉字计 **1,639 字**；只算正文与 `res` 为 **1,525 字**。
- 未改 `data_ledger.js`、`life.js`、`data_people.js`、校验器、N-06 或其他 ext；未新增人物、物品、flag 和系统字段。

## 2. 人物标识：占位期口径（历史，已完成替换）

> 已完成替换，现行口径与本轮自检见 §5。

### 当前分支（裸 `fced33a` 可独立通过）

`zongzhu` 尚未进入 main 的 `PEOPLE`，因此按 lead 本次指示采用**宗主称谓占位**，没有借用陈执事、沈三等现有角色，避免把宗主的好感和账错误挂到别人身上。

| 位置 | 当前值 | N-06 合入后 |
|---|---|---|
| 开头两笔账 `who`、后续账 `who` | `'掌门'`（称谓占位） | 改为 `'zongzhu'` |
| 所有 `addFavor` 第一参 | `'掌门'` | 改为 `'zongzhu'` |
| 所有 `log` 第三参 | `'掌门'` | 改为 `'zongzhu'` |
| 账本 `name` | `'掌门'` | **不变**（与 N-06 的显示名一致） |
| 正文称谓 | 宗主 / 掌门 | **不变** |
| 账 id | `lg_baishi_zongzhu`、`lg_baishi_zongzhu_2` | **不变**，避免旧存档断链 |

`next()` 中仅对占位 `'掌门'` 做 id 键映射，使第二笔仍叫 `lg_baishi_zongzhu_2`；它不改变 `who`、`name` 或运行时人物键。N-06 后可把该特判简化回 `e.who`，也可保留，不影响生成的 id。占位期间账本与正文显示正常，但人物跳转 / 关系页尚不能落到 N-06 的 `zongzhu` 正式档案；这一项要等 N-06 合入并按上表替换后才完整。

> 曾试过 `elder_01`，但它只是 `npc_pool.js` 的立绘池 id，不在校验器认可的 `PEOPLE` / 固定 `NPCS` 白名单，已弃用。校验器的 `who` 正则只扫描 `[a-z0-9_]+`，所以中文「掌门」按本次允许的**称谓占位**保留，不会作为未注册英文 id 报错；它不是正式人物 id。第一版直接使用 `zongzhu` 导致的裸基线 `ERROR 2`，由提交 `2e32cbb` 修复；当前分支不再依赖临时叠加 N-06 才能通过。

### N-06 合入后的替换验证（临时测试，不进本分支）

另建临时目录，使用 `fced33a` 全树 ＋ `origin/deliver/N-06:src/data_people_ext.js`（提交 `dfd8e72`）＋本卡最终稿的临时副本；仅把上表所列运行时人物键替换为 `zongzhu`，正文、`name`、账 id 均不动。结果同样为 `ERROR 0 · WARN 2`，`sim-events 40` 退出 0。**N-06 文件没有复制、提交或合入 `deliver/C-16`。**

## 3. 自检原始输出（占位期，历史；本轮结果见 §5.4）

### 裸基线：`node --check src/data_ledger_ext16.js`

```text
（无输出）
check_exit=0
```

### 裸基线：`node scripts/validate-content.mjs`（本次最终结果）

执行时工作区就是 `deliver/C-16`，没有叠加 N-06；人物数为 28。

```text
事件 475 · 心事 135 · 账本开头 27 · 回响链 31 · 人物 28

-- 4. 因果链 · 结构 --
   [PASS] 31 项 · 开头 27 张 / 回响 31 链 · three-act 24 · legacy-single 4 · branched 3 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 27 项 · 模拟 27 条 / 46 个开头选项 · 错误 0 · 提示 0

   baishi     新格式  回响 2 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
validate_exit=0
```

使用 `--verbose` 另跑的逐幕结果：

```text
baishi 开头选项 0：「传位」[advanced/advanced/deferred] → 「试心」[settled/settled/settled] → 收束
baishi 开头选项 1：「传位」[advanced/advanced/deferred] → 「试心」[settled/settled/settled] → 收束
```

两条 WARN 均为既有问题，本链没有新增 WARN：

```text
[WARN] EVENTS — 标题重复 2 次：「丹房起火」
[WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
```

### 裸基线：`node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 61，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
sim_exit=0
```

### N-06 ＋ `zongzhu` 临时口径：校验尾部

```text
事件 475 · 心事 135 · 账本开头 27 · 回响链 31 · 人物 32
-- 4. 因果链 · 结构 --
   [PASS] 31 项 · 开头 27 张 / 回响 31 链 · three-act 24 · legacy-single 4 · branched 3 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 27 项 · 模拟 27 条 / 46 个开头选项 · 错误 0 · 提示 0

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
n06_zongzhu_validate_exit=0
```

## 4. 待 lead 定 / 下一步

1. 占位替换已按 §2 替换表完成，结果见 §5；请复核账 `name` 与正文保留「掌门」是否符合预期。
2. 链名 `baishi`、三卡标题，以及“三枚灵石错记 / 前任执事挪款 / 管库弟子除名”的庶务背景是否合意；未触碰主线乙字名单与井的事实。
3. 任务表称「宗主」，现有主线和 N-06 显示名均为「掌门」，本链沿用「掌门」。
4. 未跑构建、发布或浏览器实机；未新增信物。
5. **交完即停，等待 lead 的 `R-C-16`；不开始 C-17。**

## 5. 占位替换记录（W4 收尾）

### 5.1 合并

`git fetch origin` 后 `git merge origin/main`，把 `659f7e7`（W3 内容 + K 轨，`PEOPLE.zongzhu` 已在）并入 `deliver/C-16`；无冲突、未 rebase、未 force。合并提交作者沿用本分支 `lingxu000`。

### 5.2 替换处

正文与账 `name`、账 `id` 均未改动；原稿取自 `aea0235`（`feat(C-16): add zongzhu baishi ledger chain`）的源文件，逐字恢复运行时人物键，没有重写句子。

| 位置 | 处数 | 前 | 后 |
|---|---|---|---|
| 开头账 `who` | 2 | `'掌门'` | `'zongzhu'` |
| `addFavor` 第一参 | 9 | `'掌门'` | `'zongzhu'` |
| `log` 第三参 | 9 | `'掌门'` | `'zongzhu'` |
| 账 `name` | 2 | `'掌门'` | 不变 |
| 账 `id` | — | `lg_baishi_zongzhu` / `lg_baishi_zongzhu_2` | 不变 |
| 正文 / 选项 / `res` / `note` | — | 宗主、掌门称谓 | 不变 |

合计替换 **20 处**运行时人物标识（2 + 9 + 9）。`next()` 里原先为占位加的 `e.who === '掌门'` 特判已去掉，恢复成 `e.who || 'x'`，生成的第二笔 id 仍是 `lg_baishi_zongzhu_2`。文件头补了两行说明：人物键用 `zongzhu`，`name` 与正文保留「掌门」。

### 5.3 运行时走查（临时脚本，未进仓库）

在 `/tmp` 跑了一遍真实模块（`life.js` + 本 ext），未改仓库文件：

```text
PASS  PEOPLE.zongzhu 已注册
      title=掌门 · 主殿 · art=zongzhu.png
PASS  LEDGER_OPENERS 里能查到 lg_baishi_open（已接线）
PASS  开头选项 0 记账成功
PASS  开头选项 0 账 id = lg_baishi_zongzhu
PASS  开头选项 0 账 who = zongzhu
PASS  开头选项 0 账 name 仍为 掌门
PASS  选项 0 到期弹出第一幕：「传位」
PASS  开头选项 1 账 id = lg_baishi_zongzhu / who = zongzhu / name = 掌门
PASS  选项 1 到期弹出第一幕：「传位」
PASS  弹出「传位」（实际「传位」）
      卡面 who=掌门 name=undefined（卡面 who 取 e.name，即显示名；art=zongzhu.png 说明人物键已落到 zongzhu）
PASS  选项后：row=lg_baishi_zongzhu_2/stage1/who=zongzhu · done=lg_baishi_zongzhu
PASS  弹出「试心」（实际「试心」）
PASS  第二幕选项已收束本条链（无残留账）
PASS  ledgerDone 有 2 笔（第一幕转入即了结 + 第二幕了结）
PASS  zongzhu 好感档位 index=2（favor 已记到 zongzhu 名下）
PASS  挂 zongzhu 的日志 5 条 = 3 条手写 + 2 条账本自动「记进账里了」
        [deed] 第26年 zongzhu · 你在主殿给掌门敬了拜师茶，替他抄了一年旧名册。
        [omen] 第26年 zongzhu · 掌门这件事，记进账里了：你在主殿敬了拜师茶，接下掌门门下抄名、送信的差事。
        [deed] 第35年 zongzhu · 掌门把玉牌交给你，你替他打理了一年主殿事务。
        [omen] 第35年 zongzhu · 掌门这件事，记进账里了：你接下掌门玉牌，替他守着主殿和一册人名。
        [deed] 第45年 zongzhu · 你查清三枚灵石的去向，没有让管库弟子替人顶罪。

走查 PASS
```

### 5.4 自检尾部（合并后新 main ＋ 替换完成）

`node --check src/data_ledger_ext16.js`：

```text
（无输出）
check_exit=0
```

`node scripts/validate-content.mjs`：

```text
事件 549 · 心事 183 · 账本开头 33 · 回响链 37 · 人物 36
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
   baishi     新格式  回响 2 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
validate_exit=0
```

`node scripts/sim-events.mjs 40`：

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 78，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
sim_exit=0
```

两条 WARN 仍是既有问题（`丹房起火` 重名、`med` 第一幕挂账选项不足），本链没有新增。
