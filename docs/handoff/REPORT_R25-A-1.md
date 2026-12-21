# REPORT_R25-A-1 · 48h 样张：主线/内容新蓝图 + 3 张样章卡

> 日期：2026-12-21 · 分支：`deliver/R25-A-1` · 基线：`origin/main` @ `46e3485`
> 交付范围：只交两样——① 1 页主线/内容新蓝图；② 样章 3 张卡（一条完整人物账本线）。
> 未改：12 结局、44 人物、存档结构、数值平衡、`scenes.js`/`index.html`/`style*.css`。

## 给用户的三行话

- 交了：1 页新蓝图 `docs/handoff/R25-A-1-BLUEPRINT.md`；3 张完整样章卡 `src/data_r25_a1.js`（卖符的人「空符」：开头 + 两幕回响，已接进 `src/life.js` 合并点）。
- 自检：`node --check` 通过；`node scripts/validate-content.mjs` → `ERROR 0 · WARN 2`（两条 WARN 均为基线旧账）；自跑链模拟 41 项全 PASS。
- 想请 lead 定：全量是否允许在 `life.js` 内容/叙事段调抽卡优先级（主线前置、开链上限、当季池分层）；旧 54 个 STORY 节点「不删但降为旧幕/并入当季池」是否接受；新角色是否只做周砚式叙事人物（不进 44 人表）。

## 1. 交付物

| 交付 | 路径 | 说明 |
|---|---|---|
| 1 页蓝图 | `docs/handoff/R25-A-1-BLUEPRINT.md` | 诊断 + 四章十二拍 + 两条人物线 + 账本配额 + 当季池 + 玩家一世撞见顺序 + 量级/批次/待定 |
| 样章 3 张卡 | `src/data_r25_a1.js` | 卖符的人「空符」：`lg_kongfu_open` + 第一幕「写个名字」+ 第二幕「摊子收了」 |
| 接入 | `src/life.js` | 只加 1 行 import + 把两个导出数组挂进既有 `_LEDGER_EXT_OPENERS` / `_LEDGER_EXT_RETURNS` 合并点；不改判定逻辑 |
| 回执 | `docs/handoff/REPORT_R25-A-1.md` | 本文件 |

## 2. 诊断（为什么单世只碰到 1/5）

- 官方口径：755 事件 / 68 开链 / 72 回响链 / 54 主线节点 / 44 人物 / 12 结局；300 世 life 口径事件覆盖 243/755（32.2%），40 世常规层单卡 ≥60% 出现率仅 4%。
- 本卡自跑 40 世（双抽、含余拍、seed 20261216）：单世约 111 张卡；其中 **主线 `STORY` 4.9 张/世，40 世只见到 10/54 个主线节点**；**链开头 20.1 张/世、回响 12.4 张/世**；核心 12 人卡 17.9 张/世但集中在 46 岁以后；中段/日常/其它随机池占 52%。
- 结论：不是字数少，是**好内容太散、太晚、收不住**。所以蓝图的方向是「重排一世」：12 张必见主线拍 + 每世 2 条走完的人物线 + 每世 4–5 条能收束的账 + 50–60 张当季轮换卡；不删旧卡，靠分层/配额/优先级把单世有效池从 755 缩到约 180。

## 3. 样章 3 张卡（链 `kongfu` · 卖符的人）

### 3.1 为什么写这条线

- 卖符的人本来就有三处好设定（人物志）：不收钱、只叫人画一张；「替我把这张送出去，别收账」；「摊子后来没了，石阶上留着半截炭笔」。旧链 `fuzhang` 写的是赊条与旧账，本链避开赊条/烧赊条，只写**一张没画过的空符**——一件具体物，从初遇跟到收摊。
- 选择有代价：收下要花年头或灵石；写下名字要花年头；当面烧符要掉亲疏。账本从「约」挂上，到第一幕清旧账、挂第二笔，再到第二幕收束，走完一个完整闭环。
- 写法按去 AI 味清单：短句、具体动作/物件（起毛的符纸、磨得一边高一边低的炭笔、旧册）、对白像人说话；不排比、不升华、不写总结句。正文 90–130 字，不再用 500 字「细看」填充。

### 3.2 逐卡说明与选项表

> 说明：游戏没有独立「心境」字段；本样章按现有字段落地「心境变化」：`log` kind（缘/兆/行/业）+ 亲疏 / 功德 / 悟 / 寿元 / 灵石 / 旧物。未新增系统字段。

**卡 1 · 开头 `lg_kongfu_open`「空符」**（`library`/`map`，18–50 岁，once+sig）

| 选项 | 代价/收益 | 账本 | 心境变化（现有字段） |
|---|---|---|---|
| 收下，蹲下画一张（−1 年） | 寿元 −1；亲疏 +10；功德 +4；悟 +1 | `lg_kongfu_fu`（约，+8 年） | log 缘；他收下歪符夹进旧册，你袖里多一张空符 |
| 拿一块灵石换下（灵石 −1） | 灵石 −1；亲疏 +6 | `lg_kongfu_fu`（约，+8 年） | log 行；他掂了掂没推回来，把空符折一道印 |
| 把空符推回去 | 亲疏 −4；不挂账 | 无 | log 兆；他没恼，把空符收回箱底，说等你想起摊子兴许收了 |

**卡 2 · 第一幕 `写个名字`**（到期回响）

| 选项 | 代价/收益 | 账本 | 心境变化（现有字段） |
|---|---|---|---|
| 写自己的名字（−1 年） | 寿元 −1；亲疏 +8；功德 +4；悟 +1 | 清旧账，挂 `lg_kongfu_fu_2`（约，+8 年） | log 缘；他说写得不深，以后记得描一遍 |
| 写答应过的人名（−1 年） | 寿元 −1；亲疏 +10；功德 +6 | 清旧账，挂 `lg_kongfu_fu_2`（约，+8 年） | log 缘；他没拿起来看，说写上了就别让人等 |
| 把空符还给他 | 亲疏 −4；旧账延期 5 年 | 不推进、不消账 | log 兆；他把符推回来，说纸不催人 |

**卡 3 · 第二幕 `摊子收了`**（末了回响；三个选项都收束清账）

| 选项 | 代价/收益 | 账本 | 心境变化（现有字段） |
|---|---|---|---|
| 把符递给他 | 亲疏 +12；功德 +8；得旧物「半截炭笔」入 `keepsakes` | 清账 | log 缘；他把炭笔踢给你，说往后要写什么自己画 |
| 收进袖里，不给他看 | 亲疏 +6；悟 +1 | 清账 | log 兆；他笑一下，说写给自己看的不用给人瞧 |
| 当面把符烧了 | 亲疏 −6 | 清账 | log 兆；他伸手没拦住，说烧了就烧了 |

### 3.3 与既有内容的对照（冲突检查）

- 搜过 `fu` / 卖符的人 / 空符 / 送符 / 渡口：既有 `fuzhang` 链写赊条、认赊条、烧赊条；本链只写空符，不碰赊条。
- 既有 `zhusha` 链是「符摊小妹」（`fu_shopgirl`），不是卖符的人；本链 `who: 'fu'`，不混用。
- `data_fate.js` 的 `KEEPSAKE.seller` 叫「一张空符」；本链沿用这个意象，但没改 `data_fate.js`，第二幕给的是新旧物 key `r25_banbi`（半截炭笔），与既有 keepsake key 不重名。
- 没有新增人物/物品/系统字段；`who: 'fu'` 是既有 44 人里的「卖符的人」。

## 4. 自检原始输出（逐字粘贴）

### 4.1 语法检查

```text
$ node --check src/data_r25_a1.js
（无输出，退出码 0）
$ node --check src/life.js
（无输出，退出码 0）
```

### 4.2 内容统一校验

```text
$ node scripts/validate-content.mjs
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 756 · 心事 265 · 账本开头 69 · 回响链 73 · 人物 44

-- 1. 事件卡 EVENTS --
   [PASS] 756 项 · id 唯一 756 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 265 项 · id 唯一 265 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 44 项 · PEOPLE_ORDER 27 人 / NPCS 11 人 · 错误 0 · 提示 0
-- 4. 因果链 · 结构 --
   [PASS] 73 项 · 开头 69 张 / 回响 73 链 · three-act 62 · legacy-single 4 · branched 7 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 69 项 · 模拟 69 条 / 127 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 120 项 · ext 开头 60 / ext 链 60 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 2587 项 · 扫描 2587 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
...
   kongfu     新格式  回响 2 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

> 两条 WARN 均为基线旧账（`丹房起火` 重复标题、`med` 链第一幕只挂 1 个第二笔），非本卡新增。

### 4.3 链模拟自检（临时脚本 `/tmp/r25_selfcheck.mjs`，不入库）

```text
PASS life.LEDGER_OPENERS 含 lg_kongfu_open
PASS life.EVENTS 含 lg_kongfu_open
PASS life.LEDGER_RETURNS.kongfu 为 2 幕
PASS data_r25_a1 导出 1 开头 + 2 回响
PASS 开头 opt0 挂账 lg_kongfu_fu (pact/fu)
PASS 开头 opt0 due=34（当前年+8）、note 含「空符」
PASS 开头 opt0 亲疏上升 0→10
PASS 开头 opt0 到期弹「写个名字」
PASS 第一幕 opt0 清旧账、挂 lg_kongfu_fu_2 (stage1)
PASS 第一幕 opt0 到期弹「摊子收了」
PASS 第二幕 opt0 收束清账
PASS 第二幕 opt0 得旧物「半截炭笔」
PASS 第二幕 opt1 收束清账
PASS 第二幕 opt2 收束清账
PASS 第一幕 opt1 清旧账、挂 lg_kongfu_fu_2 (stage1)
PASS 第一幕 opt1 到期弹「摊子收了」
PASS 第二幕 opt0 收束清账
PASS 第二幕 opt0 得旧物「半截炭笔」
PASS 第二幕 opt1 收束清账
PASS 第二幕 opt2 收束清账
PASS 第一幕 opt2 延期 5 年、账不消
PASS 开头 opt1 挂账 lg_kongfu_fu (pact/fu)
PASS 开头 opt1 due=32（当前年+8）、note 含「空符」
PASS 开头 opt1 亲疏上升 0→6
PASS 开头 opt1 到期弹「写个名字」
PASS 第一幕 opt0 清旧账、挂 lg_kongfu_fu_2 (stage1)
PASS 第一幕 opt0 到期弹「摊子收了」
PASS 第二幕 opt0 收束清账
PASS 第二幕 opt0 得旧物「半截炭笔」
PASS 第二幕 opt1 收束清账
PASS 第二幕 opt2 收束清账
PASS 第一幕 opt1 清旧账、挂 lg_kongfu_fu_2 (stage1)
PASS 第一幕 opt1 到期弹「摊子收了」
PASS 第二幕 opt0 收束清账
PASS 第二幕 opt0 得旧物「半截炭笔」
PASS 第二幕 opt1 收束清账
PASS 第二幕 opt2 收束清账
PASS 第一幕 opt2 延期 5 年、账不消
PASS 开头 opt2 拒绝不挂账
PASS 开头 opt2 亲疏 −4（5→1）
PASS 开头 opt2 记一笔 omen
--- 链模拟结束 ---
```

### 4.4 40 世抽样（含余拍；临时脚本 `/tmp/r25_story_audit.mjs`，不入库）

```text
avg cards/life 111.0
avg story nodes/life 4.9 distinct story across 40 10 / 54
avg openers/life 20.1 distinct openers across 40 69 / 69
avg ledger echoes/life 12.4 avg core char cards/life 17.9
category share: mid:21.6% other:18.3% opener:18.1% echo:12.2% daily:12.0% story:4.4% way:3.6% chapter:3.6% rival:3.5% pick:1.8% chain:0.9%
distinct ids across 40: 527 / 756
new chain kongfu: lg_kongfu_open×9 lg_kongfu_fu×0 lg_kongfu_fu_2×0
```

> `lg_kongfu_fu×0` 是因为该抽样固定选「最便宜」选项，开头多数直接选了不记账的「把空符推回去」；链本身的记账/回响闭合已在 4.3 逐选项验证。`lg_kongfu_open` 40 世出现 9 世（22.5%），与现有 69 条链同池。

### 4.5 其他既有自检（参考）

```text
$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 3，最多：w_pick×1600 o_pick×480 goal_pick×480
（该脚本不填出身/立愿/择路夹具，基线即如此；本卡未改判定）

$ node scripts/check-chain.mjs
...
借药·第三环 → 28 他要去山外
FAIL 第三环没到
...
（该 FAIL 为基线旧账，非本卡新增；本卡只新增 kongfu 一条链）
```

## 5. 改动文件清单

| 文件 | 类型 | 改动 |
|---|---|---|
| `src/data_r25_a1.js` | 新增 | 3 张样章卡（`lg_kongfu_open` + `kongfu` 两幕回响） |
| `src/life.js` | 修改 | 仅合并点：import `R25_LEDGER_OPENERS_A1` / `R25_LEDGER_RETURNS_A1`；挂进既有 `_LEDGER_EXT_OPENERS` / `_LEDGER_EXT_RETURNS` 数组。未改任何判定/数值/存档 key |
| `docs/handoff/R25-A-1-BLUEPRINT.md` | 新增 | 1 页主线/内容新蓝图 |
| `docs/handoff/REPORT_R25-A-1.md` | 新增 | 本回执 |

未改：`scripts/validate-content.mjs`、`src/scenes.js`、`index.html`、`scenes.html`、`src/style*.css`、`src/data_people.js`、`src/data_fate.js`、`src/data_chapters.js`、版本号、存档结构。

## 6. 待 lead 定 / 风险

1. **排期权限**：全量要在 `src/life.js` 内容/叙事段调整抽卡优先级（主线 12 拍前置、每世开链上限、当季池分层）。只动排期，不动数值公式/存档 key——请 lead 确认是否允许，或由 lead 在合入时做这一步。
2. **旧 STORY 42 节点**：建议不删，降为「旧幕/章内回声」或并入当季池；请确认是否接受。
3. **新角色 / 新结局**：本波按「12 结局、44 人物不动」执行；若后续要新角色，建议只做周砚式叙事人物（不进 44 人表），不新增第 13 结局。
4. **validator 接线**：本批未改 `scripts/validate-content.mjs`；`kongfu` 已通过运行时链校验（结构/闭合），但 validator 的「扩展包接线」节尚未把 `data_r25_*.js` 列入。全量时建议加一行接线检查。
5. **样章节奏**：3 张卡目前走 `ledger` 系统（开头 + 两幕回响）；若 lead 希望 3 张是「独立事件卡」而不是一条链，请告知，下一批可改成 3 张不同人物的单卡。

## 7. 下一批建议（R25-A-2，等点头后）

- 第一章「山门」3 拍：公共拍（大比/手艺）+ 分支拍（按出身/路线）+ 人物拍（守台老人或陈执事）。
- 第 2 条人物线完整 3 拍：建议「守台老人」或「陈执事」，与 `kongfu` 错开物象。
- 同步做一版「主线 12 拍前置 + 开链上限」的排期原型（只读模拟），给出 40 世覆盖率对比；确认后再全量写。
