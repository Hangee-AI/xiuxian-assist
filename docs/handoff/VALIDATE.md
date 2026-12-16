# VALIDATE · 内容统一校验（K-03）

> 2026-12-15 · K-03 交付 · 工具：`scripts/validate-content.mjs`
> 适用：所有内容卡（C 账本链 / E 事件 / M 心事 / N 人物）交之前跑一遍。它只查**结构与引用**，不判文风；文风仍按 `COLLAB_BRIEF_FOR_ASSISTANT.md` §7 人工过。

## 0. 三行话

- 一条命令查完事件 / 心事 / 因果链 / 人物：`node scripts/validate-content.mjs`。
- 全绿退出码 0；有 ERROR 退出码 1；WARN 只提示、不挡交付。
- 因果链分「新格式」和「旧链」两套写法，旧链放行（规则见 §3）。

## 1. 用法

```bash
node scripts/validate-content.mjs              # 人读报告
node scripts/validate-content.mjs --json       # 机器读（只有 JSON）
node scripts/validate-content.mjs --verbose    # 附每条链的模拟路径
```

- 直接 `import '../src/life.js'`，校验的是**运行时合并后的真数据**（含各 `*_ext.js`），不是某一个文件。
- 零依赖，只用 Node 内置；约 0.2–0.3 秒跑完。
- 退出码：`ERROR` 为 0 时 0，有 `ERROR` 时 1。`WARN` 不影响退出码。
- 建议与 `node --check <改的文件>`、`node scripts/sim-events.mjs 40` 一起作为内容卡自检三件套。

## 2. 校验项（7 组）

| 组 | 查什么 | ERROR 例子 | WARN 例子 |
|---|---|---|---|
| 1 事件卡 EVENTS | id 唯一、title/body/opts 必填、每个选项 t/res/fx、scenes 合法、age 范围、记账选项与 `ledger:1` 一致 | id 重复；`scenes: ['nowhere']`；调了 `ledgerAdd` 没标 `ledger:1` | 标题重复；开头卡选项数不是 3 |
| 2 心事 MINDS | id 唯一、npc 存在、need.key 合法、need 为空时必须给 cost、pay 字段与物品、due/weight 范围、scene、chain/step/after/next 自洽 | npc 不存在；`need.key: 'visit_moon'`；after 指向不存在的心事 | 标题重复 |
| 3 人物 PEOPLE | 14 个必填字段、bio 5 段、lines 0–4、like/hate 物品、gift/invite/combat 子字段、scene、PEOPLE_ORDER/NPCS 引用 | 缺字段；物品不存在 | bio 段数/档位不对 |
| 4 因果链 · 结构 | 开头卡 id 形如 `lg_<chain>_open`、scenes/age/opts、账本 kind/who/amount/note、账本链分类与幕结构 | 有开头没回响；有三幕却没开头；第二幕没 settle；幕尾又 next；账 kind 不存在 / who 不存在 | 第一幕只有 1 个选项挂第二笔；分岔支超过 3 幕 |
| 5 因果链 · 运行时闭合 | 新格式链逐条真跑：开头记账 → 推到 due → 抽回响 → 每个选项跑 fx → 看是否收束 | 某选项对账毫无作用；账删了没记录；第二幕收不住；有回响卡任何路都到不了 | — |
| 6 扩展包接线 / 前缀 | `EVENTS_EXT*`/`MINDS_EXT*`/`LEDGER_*_EXT*` 的 id 前缀、是否真被 `life.js` 接线 | `a2e_` 文件里出现别的前缀；ext 卡没进 EVENTS | E-02 用了 `a2e1_`（见 §6） |
| 7 数值阈值 / log 类型 | 扫每个 fx 源码里的 `addFavor/gainMerit/addLingshi/spendLingshi/addSpanYears/addTribBoost/addIntent/wu +=` 与 `log(s,'kind')` | 好感 99；`log` 用了不存在的 kind | ext 新内容超出建议区间（§4） |

## 3. 因果链两套写法（校验器的核心规则）

### 3.1 新格式（账本 2.0 之后写的链）

`lg_<chain>_open` 开头卡 → 两幕回响：

1. 开头卡：`once/sig`、2–3 个场景、`ageMin/ageMax`、**恰好 3 个选项**、至少 1 个 `ledger:1`；
2. 第一幕：≥2 个选项，至少 1 个 `next()` 挂第二笔（brief 建议 ≥2，见 §6）；可以有 1 个「再欠几年」（`e.due = y(s)+n; e.shown = -99;`）；
3. 第二幕：≥2 个选项，**每个都 `ledgerSettle`，且不再 `next()`**。

校验器会**真跑**这条链（合成一个 24 岁、灵石/药/符充足的状态）：逐个开头选项执行 → 把年份推到 `due` → 抽回响 → 每个选项在独立克隆的状态上执行一次，判定它属于哪一种：

- `settled`：账清（进 `ledgerDone`/`ledgerLost`）；
- `advanced`：原账清、挂了下一幕（`stage + 1`）；
- `deferred`：账还在、只是延期（改了 `due` 或重置 `shown`）；
- `noop`：账没动 —— **ERROR**；
- `gone`：账被删了却没记录 —— **ERROR**。

最后要求：这条路能收束、所有回响卡都能被某条路走到。当前 5 条新格式链（med/night/lend/save/grudge）全部通过。

### 3.2 旧链（放行，不要求两幕）

历史上有两批链长得不一样，校验器识别后**只查结构、不查幕数**：

| chain | 类型 | 开头在哪 | 回响 |
|---|---|---|---|
| `coal` / `rub` / `boy` / `tea` | 旧链 · 单幕 | 章节卡 `CHAPTER_CARDS`（ch1_coal/ch2_rub/ch3_boy/ch4_tea）的 `ledgerAdd`，账 id 形如 `lg_coal_sun_give` | 1 张，3 个选项全部 `ledgerSettle` |
| `swordlend` / `herbhelp` / `jiangdan` | 旧链 · 分岔 | `LEDGER_OPENERS` 里的开头卡，按选项分 2–3 支（`branch: 'lend'/'forge'/'deal'` 等） | 每支 1–2 幕，共 5 张 |

判定算法：

1. 有 `lg_<chain>_open` → 新格式；
2. 没有 → 扫所有事件卡与章节卡的 `fx`，找 `chain: '<x>'` + `id: 'lg_x_...'`，找到了就是「埋着的开头」→ 旧链；
3. 两者都没有，或者有两幕却没有开头 → **ERROR**（这种通常是新链把开头卡删了/改错 id）。

旧链的检查项：

- 每张回响卡有 title/body/opts，每个选项有 t/res/fx、scene 合法；
- 单幕链：**每个选项都要 `ledgerSettle`**，否则账会永远挂着；
- 分岔链：每一支的**幕尾每个选项都要 `ledgerSettle`、且不再 next**；长度 ≥2 的支，第一幕至少 1 个 `next`；
- 不要求「两幕」，也不跑运行时模拟（开头散在章节卡里，没法一键复现）。

> 为什么不敢按「open → 2 回响 → settle」一把尺子量：`coal/rub/boy/tea` 没有 opener 卡，`swordlend/herbhelp/jiangdan` 是 5 段分岔；按新格式硬卡会误杀 7 条线上链。

## 4. 合法值表与阈值

- **场景**（15 个）：`gate / map / plaza / library / forest / alchemy / sword / realm / tribulation / fu / zhen / shop / any / library-in`。前 9 个是主场景，`fu/zhen/shop` 见 `scenes.js` 的 SCENES，`any` = 不挑地方，`library-in` = 藏经阁内景图池（老卡在用）。**新增场景要先在 `scenes.js` 里有，再改这里。**
- **need.key**（14 个）：`visit_gate / visit_map / visit_plaza / visit_library / visit_alchemy / visit_sword / visit_realm / visit_tribulation / visit_forest / copy / herb / brew / craft_fu / battle`。
- **log kind**（4 个）：`deed / bond / evil / omen`（以 `life.KIND` 为准）。
- **物品**：以 `life.ITEMS` 为准（herb/blood/hide/bone/pill/charm/tally/jade/yaogu_core/leize_core）。
- **年龄**：`16–90`；`ageMax: 999` 视为「不限」（老卡 `rv_meet_4` 在用）。
- **心事**：`due 1–30`（建议 5–14）、`weight 0–20`。
- **数值硬上限（ERROR）**：好感 20、功德 30、灵石 100、寿元上限 5、渡劫加成 0.1、剑意 10、悟 5。
- **新内容建议上限（只对 `*_ext.js` 提 WARN）**：好感 18、功德 12、灵石 4、寿元上限 1、渡劫加成 0.05、剑意 3、悟 2。

## 5. 当前基线（2026-12-16，HEAD `e9d7e94`）

```
事件 588 · 心事 265 · 账本开头 42 · 回响链 46 · 人物 42
[PASS] 588 项 · id 唯一 588 / 标题重复 1 · 错误 0 · 提示 1
[PASS] 265 项 · id 唯一 265 · 错误 0 · 提示 0
[PASS] 42 项 · PEOPLE_ORDER 25 人 / NPCS 11 人 · 错误 0 · 提示 0
[PASS] 46 项 · 开头 42 张 / 回响 46 链 · three-act 37 · legacy-single 4 · branched 5 · 错误 0 · 提示 1
[PASS] 42 项 · 模拟 42 条 / 73 个开头选项 · 错误 0 · 提示 0
[PASS] 68 项 · ext 开头 34 / ext 链 34 · 错误 0 · 提示 0
[PASS] 1900 项 · 扫描 1900 个 fx · 错误 0 · 提示 0
汇总：ERROR 0 · WARN 2 → 全绿（退出码 0）
```

### 5.1 历史基线（2026-12-15 快照，保留备查）

```
事件 282 · 心事 57 · 账本开头 8 · 回响链 12 · 人物 28
[PASS] 事件卡 282 · 错误 0 · 提示 1
[PASS] 心事 57 · 错误 0 · 提示 0
[PASS] 人物 28 · 错误 0 · 提示 0
[PASS] 因果链结构 12 链（three-act 5 / legacy-single 4 / branched 3）· 错误 0 · 提示 1
[PASS] 因果链运行时闭合 8 条 / 16 个开头选项 · 错误 0 · 提示 0
[PASS] 扩展包接线 0（ext 尚为空 stub）· 错误 0 · 提示 0
[PASS] 数值/log 775 个 fx · 错误 0 · 提示 0
汇总：ERROR 0 · WARN 2 → 全绿（退出码 0）
```

两条 WARN 都是**既有数据**的，不是 K-03 引入：

1. `EVENTS` 标题重复 2 次：「丹房起火」；
2. `LEDGER_RETURNS.med` 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）。

## 6. 文档与实现不一致（待 lead 定）

1. **E-02 的 id 前缀**：`BACKLOG.md` 写 `a2e_`，`src/data_events_ext.js` 文件头注释写 `a2e1_`。校验器以 BACKLOG 为准（`a2e_`），`a2e1_` 只记 WARN 放行；建议统一注释或统一卡。
2. **`log` 的 `grudge`**：brief §7 / BACKLOG 写「log 用 deed/omen/bond/grudge」，但 `life.KIND` 只有 `deed/bond/evil/omen`，现有数据也从未用过 `grudge`。校验器按 `life.KIND` 报 ERROR；如果确实要「仇」这一类，需要在 `life.js` 加 KIND（属 K-01 之后的代码改动）。
3. **「第一幕 ≥2 个选项 next」**：brief 的硬性要求，但线上 `med` 只有 1 个（另两个是延期/散账）。校验器降为 WARN，不误杀线上链；新链仍建议按 ≥2 写。
4. **年龄 `999`**：`rv_meet_4` 用 999 表示不限，校验器特判放行；如果以后要清洗，建议改成不写 `ageMax`。

## 7. 已知限制

- **不判文风**：AI 味、长句、桥段撞车、称谓一致性都不在工具里，仍靠人工与 A-02/A-05 审计。
- **数值是正则扫源码**：只认 `helper(s, 'id', 数字)` 这种直接写字面量的写法；如果写成变量/表达式（`addFavor(s, id, n)`），扫不到，不会报错也不会误报。
- **运行时模拟用合成状态**：灵石 999、药/符各 3、24 岁；只在「选项 cond 满足」时验证。cond 永远不满足的选项会被跳过（记为 `cond-false`），不判错。
- **旧链不模拟**：coal/rub/boy/tea 的开头在章节卡里，模拟需要走章节流程；工具只做结构检查。
- **数据归属靠 ext 模块 import**：第 6 组能指出「哪个 ext 文件」；第 1–5 组报的是合并后的 id，改之前先用 id 在 `src/` 里搜。
- **场景白名单要手工跟 `scenes.js`**：新增场景时记得同步 `VALID_SCENES`（文件顶部有注释）。

## 8. 内容卡自检流程

```bash
node --check src/data_<你的文件>.js
node scripts/validate-content.mjs          # 有 ERROR 先修
node scripts/sim-events.mjs 40             # 事件池冒烟
```

报告里贴 `validate-content` 的原始输出（至少贴汇总行与所有 ERROR/WARN）。

## 9. W3 新增校验族（2026-12-15 16:20 已接线）

- 事件：`src/data_events_ext4..7.js` → `EVENTS_EXT4..7`，id 前缀 `a2e4_`..`a2e7_`（`ext7` W3 备用）。
- 心事：`src/data_mind_ext3.js`/`ext4.js` → `MINDS_EXT3/4`，id 前缀 `mx3_`/`mx4_`。
- 账本：`src/data_ledger_ext10..15.js` → `LEDGER_OPENERS_EXT10..15` / `LEDGER_RETURNS_EXT10..15`（openers id `^lg_[a-z0-9]+_open$`；续链规则同前）。
- 人物：`src/data_people_ext.js`（N-06，4 新人物）、`src/data_people_ext2.js`（N-07，4 新人物）→ 校验器尚不单独校验 PEOPLE_EXT（人物卡自检用 `node --input-type=module -e "import * as life from './src/life.js'; console.log(Object.keys(life.PEOPLE).length, life.PEOPLE_ORDER.length)"`，W3 完成后应为 36 / 15）。
- 已跑过：`node scripts/validate-content.mjs` → ERROR 0 · WARN 2（旧账）；W3 卡写入后应保持 ERROR 0。
