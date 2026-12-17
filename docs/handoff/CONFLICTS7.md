# LX-INT7 合流冲突清单

- 集成分支：`lingxu/integration`
- 起点（基线）：`8ae73d5`（LX-INT6 文档收尾提交）
- 合入输入：A-21F `f026703`（`deliver/A-21F`；前置 `d3918fd` = A-21R）
- 合流提交：`da9ee76`（`Merge branch 'deliver/A-21F' into lingxu/integration`）
- 合并基点：`9a1e4f3`（A-21R 所基于的 LX-INT3）→ 集成线此后已推进到 `8ae73d5`（LX-INT4/5/6 合流）
- Git 文本冲突：**0 文件 / 0 处**（Git 自动合并 `src/life.js`、`src/scenes.js` 成功，其余文件自动合并）
- 但热文件在集成线有既有改动，逐处复核如下（`CONFLICTS7` 记录所有热点重叠与语义校验）。

## 1. 输入文件清单（A-21F `d3918fd..f026703`）

运行时/测试改动 6 文件：
- `src/life.js`（+61/−?；7 处：ensure 初始化 `caveKeep`、`spend()` 逐年推进、洞府维护 3 个导出、`hasDanAccess`/`sellPillCount`、`annualTick` 月俸 `lastSalaryYear` 防重、`YEAR_POOL` 卖丹 when、`ACTION_API` 导出 `hasDanAccess`）
- `src/scenes.js`（+13；2 处：`panelCave()` 新增「维护洞府」行、`bindCave()` 绑定 `#cave-keep`）
- `src/data_actions.js`（+2/−3；1 处：`sell_dan` 的 `when` 改 `api.hasDanAccess(state)`）
- `src/data_recipes.js`（+9/−9；7 处：猛火 `failSpan 1→4` + 文案、6 张方子 need/years 常量）
- `scripts/test-alchemy.mjs`（+3/−3；2 处：Ⅰ-13 / Ⅲ-13 failSpan 断言 1→4）
- `scripts/test-economy.mjs`（新增，10 用例）

文档/证据新增：`deliver/A-21F/**`（含 REPORT、sim-economy、40 世数据）、`deliver/A-21R/**`（前置提交带来的 A-21R 报告与证据）。

## 2. 集成线既有改动（`9a1e4f3..8ae73d5`）重叠复核

集成线自 `9a1e4f3` 起经过 LX-INT4/5/6（A-19F2、H-04W、K-19V、W4-TXT2 等），对热文件改动量：
- `src/life.js`：466 行变动（主要为 W4-TXT2 事件文案扩容等）
- `src/scenes.js`：254 行变动（W4-TXT2 文案、A-19F2 触控 44px、H-04W 头像、K-19V 删 `playPillReveal` 等）
- `src/data_actions.js`、`src/data_recipes.js`、`scripts/test-alchemy.mjs`：**0 行变动**

### 2.1 `src/life.js`（自动合并，0 冲突；逐处）

| A-21F 改动处 | 集成线是否改同一上下文 | 处理与复核 |
|---|---|---|
| `ensure()` 增 `if (l.caveKeep === undefined) l.caveKeep = 0;`（约 L476-479） | 否 | 自动合并；老档缺字段补 0，新档正常 |
| `spend()` 改为 `y0` 逐年 `l.year = y0 + i + 1; annualTick(state)`（约 L655-669） | 否 | 自动合并；与集成线 `spendLingshi`/`worldTick` 等无重名冲突；`test-economy` ①-1/①-2/①-3 通过 |
| 新增 `CAVE_KEEP_BASE` / `caveKeepCost()` / `maintainCave()`（约 L910-929） | 否 | 自动合并；导出可用，`test-economy` ③-1/③-2/③-3 通过 |
| `hasDanAccess()` 新增 + `sellPillCount()` 改双轨（约 L2307-2335） | 否 | 自动合并；旧师承 `l.craft.paths.dan` 保留，G-03 新法放行；`test-economy` ②-1~②-4 通过 |
| `annualTick()` 月俸加 `l.lastSalaryYear !== l.year` 防重（约 L9299-9306） | 否 | 自动合并；与 `sectStandingOf` 月俸逻辑兼容，同一年只发一次 |
| `YEAR_POOL` 的 `sell_dan` when 改 `hasDanAccess(s) && pillStock(s) > 0`（约 L11035-11041） | 否 | 自动合并；年牌入口与新法权限一致 |
| `ACTION_API` 增 `hasDanAccess`（约 L11319-11322） | 否 | 自动合并；`data_actions.js` 的 `api.hasDanAccess` 可解析 |

### 2.2 `src/scenes.js`（自动合并，0 冲突；逐处）

| A-21F 改动处 | 集成线是否改同一上下文 | 处理与复核 |
|---|---|---|
| `panelCave()` 在「闭关」行前插入「维护洞府」行（约 L6157-6166） | 否 | 自动合并；行内调用 `life.caveKeepCost(state)`、`l.caveKeep`，按钮 id `cave-keep` 与绑定匹配 |
| `bindCave()` 增 `#cave-keep` 点击处理（约 L6229-6239） | 否 | 自动合并；调用 `life.maintainCave(state)` → `save()` / `syncHud()` / `toast` / 重开面板，与 `cave-seclude` 等既有绑定并存 |

### 2.3 其余热文件

- `src/data_actions.js`：集成线 0 改动，A-21F 的 `sell_dan.when` 直接合入；依赖 `src/life.js` 导出的 `hasDanAccess`。
- `src/data_recipes.js`：集成线 0 改动，6 张方子经济常量 + 猛火 `failSpan: 4` 直接合入；`test-alchemy` 同步断言。
- `scripts/test-alchemy.mjs`：集成线 0 改动，Ⅰ-13 / Ⅲ-13 断言同步为 4 年，用例总数仍 125 PASS / 0 FAIL。
- `scripts/test-economy.mjs`：无冲突新增，10 PASS / 0 FAIL。
- `deliver/A-21F/**`、`deliver/A-21R/**`：无冲突新增；A-21F 的前置提交 `d3918fd` 随合流进入历史。

## 3. 语义与回归复核

- 全树无冲突标记残留（`grep -rnE '^(<<<<<<<|=======|>>>>>>>)' src scripts` 0 命中；文档分隔线除外）。
- 12 项门禁 + `test-economy` 全部 exit 0；`test-alchemy` 125/0；`test-economy` 10/0。
- 40 世经济复算与 A-21F 报告逐项一致且输出逐字节一致（见 `ECONOMY7.md`）。
- `src/life.js` / `src/scenes.js` 合并后 `node --check` 通过。

## 4. 结论

- Git 文本冲突 0；热文件 `src/life.js`（7 处）与 `src/scenes.js`（2 处）均在集成线既有改动之外，自动合并后逐处语义复核通过；
- 无任何 A-21F 改动或集成线既有改动被丢弃；
- 最终运行时树 = 基线 `8ae73d5` + A-21F 6 文件改动（`git diff --stat 8ae73d5 da9ee76 -- src scripts`：6 files changed, 169 insertions(+), 29 deletions(-)）。
