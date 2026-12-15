# REPORT_K-03 · 内容统一校验工具

> 2026-12-15 · 交付分支 `deliver/K-03`（基于 `origin/main`）· 本报告即 `docs/handoff/REPORT_K-03.md`

## 给用户的三行话（请转给 lead）

- 交了：`scripts/validate-content.mjs`（7 组校验：事件 / 心事 / 人物 / 链结构 / 链运行时闭合 / ext 接线与前缀 / 数值与 log）+ `docs/handoff/VALIDATE.md`（用法 + 新旧链放行规则 + 合法值表）。
- 自检：`node --check` 通过；`node scripts/validate-content.mjs` → 事件 282 / 心事 57 / 开头 8 / 回响链 12 / 人物 28，**ERROR 0 · WARN 2，退出码 0**；`sim-events 40` 正常；另做了 8 个故障注入，全部按预期报 ERROR 且退出码 1。
- 想请 lead 定：① E-02 前缀 `a2e_`（BACKLOG）还是 `a2e1_`（stub 注释）；② brief 里的 `log` kind `grudge` 在 `life.KIND` 里并不存在；③ `med` 第一幕只有 1 个选项挂第二笔（brief 要求 ≥2）；④ 既有标题「丹房起火」重复 2 次要不要清。

## 1. 交付文件清单

| 文件 | 性质 | 说明 |
|---|---|---|
| `scripts/validate-content.mjs` | 新建 | 零依赖，直接 import `src/life.js`；`--json` / `--verbose`；全绿退出码 0 |
| `docs/handoff/VALIDATE.md` | 新建 | 用法、7 组校验项、**新旧链判定与放行规则**、合法值/阈值、基线、已知限制 |
| `docs/handoff/REPORT_K-03.md` | 新建 | 本报告（自检原始输出见 §3，可直接重跑命令复现） |

仓库内**只新增这三个文件**；`src/` 未动，未跑 build/vite/release-check。交付走 `deliver/K-03` 分支 push，commit 与推送结果见 §9。

## 2. 校验器做了什么

### 2.1 七组校验

1. **事件卡**：id 唯一 / title·body·opts 必填 / 每个选项 t·res·fx / scenes 合法 / 年龄 16–90（`999` 视为不限）/ 记账选项与 `ledger:1` 一致。
2. **心事**：id 唯一 / npc 存在 / `need.key` 白名单 / need 为空必须有 cost / pay 字段与物品 / due·weight 范围 / scene / chain·step·after·next 自洽。
3. **人物**：14 个必填字段 / bio 5 段（0/15/35/60/85）/ lines 0–4 / like·hate 物品 / gift·invite·combat 子字段 / PEOPLE_ORDER 与 NPCS 引用。
4. **因果链结构**：开头卡 id 形状、scenes/age/opts、账本链分类、幕结构、幕尾必须 settle 且不再 next。
5. **因果链运行时闭合**：新格式链**真跑**（合成 24 岁状态 → 执行开头选项 → 推到 due → 抽回响 → 每个选项在克隆状态上跑 fx），判 `settled/advanced/deferred/noop/gone`，要求收束且所有回响卡可达。
6. **扩展包接线 / id 前缀**：`EVENTS_EXT*`→`a2e_/a2e2_/a2e3_`、`MINDS_EXT*`→`mx_/mx2_`、`LEDGER_*_EXT*` 开头卡形状，并确认真的被 `life.js` 接线。
7. **数值阈值 / log 类型**：正则扫 775 个 fx 的 `addFavor/gainMerit/addLingshi/spendLingshi/addSpanYears/addTribBoost/addIntent/wu +=` 硬上限，以及 `log` 的 kind 白名单（`deed/bond/evil/omen`）。ext 文件里的新内容另按建议区间记 WARN。

### 2.2 新旧链如何区分（这是本卡的关键）

- 有 `lg_<chain>_open` → **新格式**：开头 + 两幕 + 第二幕全 settle；跑运行时模拟。
- 没有 → 扫 `EVENTS`（排除开头卡自身）与 `CHAPTER_CARDS` 的 fx，找 `chain: 'x'` + `id: 'lg_x_...'`：
  - 找到 → **旧链**：只查结构。`coal/rub/boy/tea` 单幕、每选项 settle；`swordlend/herbhelp/jiangdan` 分岔、每支幕尾 settle、多幕支第一幕有 next。**不要求两幕、不模拟**。
  - 都没有 → ERROR（多半是新链把开头卡删了/改错 id）。

依据：`coal/rub/boy/tea` 开头写在 `data_chapters.js`（ch1_coal ~ ch4_tea），`swordlend/herbhelp/jiangdan` 是 5 张分岔回响。按「open→2 回响」硬卡会误杀这 7 条线上链。

## 3. 自检原始输出

下面是自检的原始输出（未删行），可直接按命令复现。

```
$ node --check scripts/validate-content.mjs
(no output = OK)

$ node scripts/validate-content.mjs
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 282 · 心事 57 · 账本开头 8 · 回响链 12 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 282 项 · id 唯一 282 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 57 项 · id 唯一 57 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 28 项 · PEOPLE_ORDER 11 人 / NPCS 11 人 · 错误 0 · 提示 0
-- 4. 因果链 · 结构 --
   [PASS] 12 项 · 开头 8 张 / 回响 12 链 · three-act 5 · legacy-single 4 · branched 3 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 8 项 · 模拟 8 条 / 16 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 0 项 · ext 开头 0 / ext 链 0 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 775 项 · 扫描 775 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）

-- 因果链一览 --
   med        新格式  回响 2 张
   night      新格式  回响 2 张
   lend       新格式  回响 2 张
   save       新格式  回响 2 张
   grudge     新格式  回响 2 张
   coal       旧链·单幕  回响 1 张  开头在章节/事件卡
   rub        旧链·单幕  回响 1 张  开头在章节/事件卡
   boy        旧链·单幕  回响 1 张  开头在章节/事件卡
   tea        旧链·单幕  回响 1 张  开头在章节/事件卡
   swordlend  旧链·分岔  回响 5 张
   herbhelp   旧链·分岔  回响 5 张
   jiangdan   旧链·分岔  回响 5 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
exit=0
```

`--verbose` 的模拟路径（同一份输出，证明链是真的走通，不是只做静态判断）：

```
-- 模拟路径（--verbose） --
   med 开头选项 0：「陈执事把账本翻到那一页」[advanced/deferred/settled] → 「陈执事留下一只旧药盒」[settled/settled] → 收束
   night 开头选项 0：「裴七来还那一夜」[advanced/advanced/deferred] → 「裴七的一枚旧铜钱」[settled/settled] → 收束
   lend 开头选项 0：「沈三来还账」[advanced/advanced/advanced] → 「沈三捎来的东西」[settled/settled/settled] → 收束
   lend 开头选项 1：「沈三来还账」[advanced/advanced/advanced] → 「沈三捎来的东西」[settled/settled/settled] → 收束
   save 开头选项 0：「小满来还命」[advanced/advanced/advanced] → 「小满送来一炉丹」[settled/settled/settled] → 收束
   grudge 开头选项 0：「裴七还记着」[advanced/advanced/advanced] → 「最后一回」[settled/settled/settled] → 收束
   grudge 开头选项 2：「裴七还记着」[advanced/advanced/advanced] → 「最后一回」[settled/settled/settled] → 收束
   swordlend 开头选项 0：「剑还回来了」[settled/advanced/advanced] → 「她先拔剑」[settled/settled] → 收束
   swordlend 开头选项 1：「铺子里的三天」[advanced/settled] → 「她用那柄剑赢了一场」[settled/settled] → 收束
   swordlend 开头选项 2：「她来还那件事」[settled/settled/settled] → 收束
   herbhelp 开头选项 0：「她能下地了」[advanced/advanced/settled] → 「山门口那个姑娘」[settled/settled] → 收束
   herbhelp 开头选项 1：「药煎了三副」[advanced/settled] → 「溪边的篮子」[settled/settled] → 收束
   herbhelp 开头选项 2：「你答应的那颗丹」[settled/settled/settled] → 收束
   jiangdan 开头选项 0：「她来讨那条命」[advanced/settled/settled] → 「守东西的人」[settled/settled/settled] → 收束
   jiangdan 开头选项 1：「她在台下坐着」[settled/settled/advanced] → 「第二次」[settled/settled] → 收束
   jiangdan 开头选项 2：「那颗丹还在」[settled/settled/settled] → 收束
```

```
$ node scripts/validate-content.mjs --json | <parse>
JSON 可解析 · ok = true · stats = {"events":282,"minds":57,"openers":8,"chains":12,"people":28} · errors = 0 · warnings = 2

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

（`sim-events` 的「事件种类」是每次随机抽样的，K-03 前后都出现过 62/63，属正常波动；本卡没改任何数据文件。）

## 4. 负向测试（证明不是「什么都放行」）

在 `/tmp` 副本里做 8 个故障注入，仓库未动；全部按预期报 ERROR 且退出码 1：

| # | 注入 | 报错 |
|---|---|---|
| 1 | 删掉 `med` 第二幕选项 0 的 `ledgerSettle` | `LEDGER_RETURNS.med.last.opt0 — 第二幕选项没有 ledgerSettle` + `SIM:med — 选项对这笔账毫无作用` |
| 2 | 把 `lg_night_open` 改名 | `LEDGER_RETURNS.night — 有两幕回响却没有 lg_night_open 开头卡` |
| 3 | ext 事件用已存在 id `e_letter` | `EVENTS:e_letter — id 重复` + 前缀错 |
| 4 | `scenes: ['nowhere']` | `EVENTS:a2e_badscene — scenes 不合法` |
| 5 | 心事 `npc: 'nobody'` + `need.key: 'visit_moon'` | 两条都报 |
| 6 | ext 事件 `addFavor 99` / `gainMerit 88`，且未标 ledger 却 `ledgerAdd` | 3 条都报（含「调了 ledgerAdd 却没标 ledger:1」） |
| 7 | 删掉旧链 `coal` 某个选项的 `ledgerSettle` | `LEDGER_RETURNS.coal.opt1 — 旧链回响选项没有 ledgerSettle` |
| 8 | ext4 开头卡 id 写成 `lg_badopen` | 开头卡 id 形状错（结构组 + 文件组各报一次） |

## 5. 与既有内容 / 文档的对照

- 读过的数据：`data_ledger.js`（全部 12 条链）、`data_chapters.js`（4 张章节卡里的旧链开头）、`data_mind.js`（57 条）、`data_people.js`（28 人）、`data_events_ext*.js` / `data_mind_ext*.js` / `data_ledger_ext*.js`（9 个 stub）。
- 运行时口径以 `life.js` 为准：`LEDGER_KINDS`、`KIND`、`ledgerEventFor`、`ledgerSettle`、`ledgerTick`、`mindDo`。
- 场景白名单按 `scenes.js` 的 `SCENES` 键 + `ANY` + `library-in` 整理；`need.key` 按 `data_mind.js` 实际用到的 14 个。
- 工具不会改任何内容，只读数据 + 跑合成状态；对旧链只做结构检查，不误杀。

## 6. 待 lead 定

1. **E-02 前缀冲突**：`BACKLOG.md` 写 `a2e_`，`src/data_events_ext.js` 文件头注释写 `a2e1_`。当前校验器按 BACKLOG（`a2e_`）判 ERROR，`a2e1_` 只记 WARN 放行；建议改注释或改卡，别让写手猜。
2. **`log` 的 `grudge`**：`COLLAB_BRIEF §7` 与 `BACKLOG` 都写「log 用 deed/omen/bond/grudge」，但 `life.KIND` 只有 `deed/bond/evil/omen`，现有 775 个 fx 也从未用过 `grudge`。当前按 `life.KIND` 判 ERROR；若确实要「仇」这一色，需要改 `life.js` 的 KIND（代码改动，不在 K-03 范围）。
3. **「第一幕 ≥2 个选项挂第二笔」**：brief 的硬性要求，但线上 `med` 只有 1 个（另两个是「再欠几年」和「装作不记得」）。当前降为 WARN，不挡线上链；新链是否必须 ≥2，请 lead 定。
4. **既有重复标题**：「丹房起火」两张卡同名（WARN）。是否合并/改名属内容改动，K-03 不动。
5. **`rv_meet_4` 的 `ageMax: 999`**：当作「不限」放行。若要清洗成不写 `ageMax`，需要改数据文件（非本卡范围）。

## 7. 未做的事 / 已知限制

- 不判文风（AI 味、长句、桥段撞车、称谓一致），这部分仍靠人工与 A-02/A-05。
- 数值检查是正则扫 fx 源码：只认字面量；写成变量/表达式会漏扫（不误报）。
- 旧链（coal/rub/boy/tea）不做运行时模拟，因为开头在章节卡流程里；只做结构检查。
- 没跑构建 / `release-check` / `publish.sh`；最终合并与实机由 lead 做。
- 若后续 `scenes.js` 新增场景，需要手工同步 `validate-content.mjs` 顶部的 `VALID_SCENES`（文件里已注释标明）。

## 9. 交付记录（push 分支）

- 分支：`deliver/K-03`，基于 `origin/main`（`0c74825`）。
- 交付 commit：`ff769fa`，只含 3 个文件（`scripts/validate-content.mjs`、`docs/handoff/VALIDATE.md`、`docs/handoff/REPORT_K-03.md`，1032 insertions）。
- `origin/main` 同名文件：**无**，没有覆盖任何人的改动。
- 推送结果（token 已打码）：

```
To https://github.com/Hangee-AI/xiuxian-assist.git
 * [new branch]      deliver/K-03 -> deliver/K-03
```

- 本 §9 是推送成功后补记的，故在 `ff769fa` 之后另有一个只改本报告的小 commit；两个 commit 都只涉及上述 3 个文件。

