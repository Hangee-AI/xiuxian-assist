# LX-INT13 · 合流冲突与热文件复核（W5 第 2 批）

- 日期：2026-12-18
- 基线：`lingxu/integration` @ `8f0f71f`
- 合流方式：按任务给定顺序逐个 `git merge --no-ff`
- 合并终点：`87f0e34`（`Merge deliver/I-04 (e618344) into lingxu/integration`）
- 结果：**6 次实际合入，1 个文件文本冲突（`scenes.html`，手工解 1 处），最终冲突标记 0**；I-03 已在基线合入，确认后跳过；G-07 不合，留待下一轮。

## 1. 冲突统计

| 序 | 输入分支 | 分支头 | 本次合流提交 | Git 文本冲突 | 备注 |
|---:|---|---|---|---:|---|
| 1 | `deliver/I-01` | `ec46ae8` | `8a84aa2` | **0** | UI 升级 II：`src/style.css`、`scenes.html`、`src/scenes.js`、报告/截图 |
| 2 | `deliver/G-11` | `fe6153c` | `f3eee5c` | **1**（`scenes.html`） | 五幕目标条/达成字卡；与 I-01 同时追加 `<style>` 尾部，手工保留两段 CSS |
| 3 | `deliver/J-01` | `5722b8e` | `6f903b3` | **0** | 云游接入：`index.html`、`src/main.js`、`src/scenes.js`、`scenes.html`、`yujian*` |
| 4 | `deliver/L-02` | `972ddf5` | `2017c30` | **0** | 授权台账纯文档 + `scripts/verify-rights-ledger.mjs` |
| 5 | `deliver/F-06` | `627475f` | `c671687` | **0** | 数值调平：`src/life.js`（REALMS / 洞府常量）、`src/data_shop.js` |
| 6 | `deliver/I-03` | `e783f47` | —（已在基线 `23f7651`） | **0** | `git merge-base --is-ancestor e783f47 HEAD` 为真，无需重复合 |
| 7 | `deliver/I-04` | `e618344` | `87f0e34` | **0** | 心魔三问：`src/life.js`、`src/scenes.js`、`scenes.html`、`scripts/test-heartdemon.mjs` |
| — | `deliver/G-07` | `e502573` | 未合 | — | 十二结局仍在跑，按指示本轮不合，标「待下一轮」 |

- 冲突标记扫描（`<<<<<<<` / `>>>>>>>` / 单独 `=======` 行）：`src/`、`index.html`、`scenes.html`、`yujian.html`：**0**。
- 最终相对基线 `git diff --stat 8f0f71f 87f0e34`：**129 files changed, 44525 insertions(+), 55 deletions(-)**（含各分支交付报告、截图与交付证据；源码/入口/脚本 15 文件 +3,691 / −55）。
- 全量 `node --check`：`checked=409 fail=0`。

## 2. 唯一文本冲突与解法（`scenes.html`）

- 冲突位置：`<style>` 尾部、`</style>` 之前。I-01 与 G-11 都从同一锚点追加 CSS，Git 无法自动并排。
- 冲突形态：HEAD（I-01）侧从 `/* I-01 · UI 升级 II ... */` 到高对比度规则结尾；G-11 侧从 `/* ---------------- G-11 · 本世目标条 ---------------- */` 到 `@media (max-width: 820px)` 结尾。由于两侧末尾都有 `}`，Git 把其中一个 `}` 当作公共上下文。
- 处置：**两段都保留**，先放 I-01 整段并补齐其末尾 `}`，紧接 G-11 整段及其闭合 `}`。未删除任何一侧样式。
- 解后验证：
  - `scenes.html` `<style>` 块 1 个，去注释后 `{` / `}` = **2209 / 2209**（平衡）。
  - HTML 静态 `id` 重复扫描：**0 个重复**。
  - `I-01 · UI 升级 II` 样式（`src/style.css`、`scenes.html` 各 1 处）、`G-11 · 本世目标条`（1 处）均在；`#life-goal`、`#act-card`、`#yujian-return` 节点均存在。
  - 解冲突后 `validate-content` exit 0、`test-goals` 41 PASS / 0 FAIL、`test-actions` 75 PASS / 0 FAIL。

## 3. 热文件 / 重叠面复核

| 文件 | 涉及分支 | 合并后状态 |
|---|---|---|
| `scenes.html` | I-01（CSS/地图视觉）、G-11（目标条样式 + `#life-goal`/`#act-card` DOM）、J-01（`#yujian-return` 归来浮层）、I-04（心魔三问样式/面板） | 仅 I-01↔G-11 一处冲突已解；其余自动合并。样式括号平衡、无重复 id，四套入口并存 |
| `src/scenes.js` | I-01（渡劫台坐标 y 13→18）、G-11（`updateLifeGoalBar` / `maybeShowActCard` / `syncHud` 钩子）、J-01（`openYujian` / `tryClaimYujianReturn` / 舆图·秘境·更多入口）、I-04（破境前/大限前/离山前 `heartDemonQuestion` 钩子） | 自动合并 0 冲突；各功能函数均在，`node --check` OK，相关测试全过 |
| `src/life.js` | G-11（`act_goals.js` import/export）、F-06（`REALMS` 320/440/560、洞府维护常量、`data_shop` 残卷价）、I-04（`heartDemonQ` 字段/ensure/三问逻辑） | 自动合并 0 冲突；`test-breaking` 108、`test-heartdemon` 75、`test-economy` 10 等全过 |
| `index.html` | J-01（`menu-yujian` 按钮、提示与说明文案）、既有 H-03W（`keyart-v3-a` 主视觉 / `gate-lite` 底层） | 0 冲突；`keyart-v3-a` 5 处引用与 `gate-lite` 均保留，J-01 入口并存；`release:check` 主视觉 5 项 PASS |
| `src/main.js` | J-01（标题页入口 `openYujianFromTitle`、说明文案） | 0 冲突；`node --check` OK，`test-first-hour` 88/0/1 |
| `src/style.css` | I-01（token / 标题页 / 事件卡 / 舆图样式） | 仅 I-01 修改，无冲突 |
| `src/data_shop.js`、`src/act_goals.js`、`src/yujian-bridge.js`、`yujian.html`、`src/yujian/main.js` | F-06 / G-11 / J-01 各自新增或修改 | 无重叠冲突 |
| 文档与交付证据 | 各分支各自目录/文件 | 无冲突；L-02 纯文档；F-06 交付证据随分支入树 |

## 4. 结论

- 本轮实际合入 6 支（I-01、G-11、J-01、L-02、F-06、I-04），I-03 基线已含，G-07 按要求待下一轮。
- 仅 `scenes.html` 出现一次尾部 CSS 追加冲突，已按「两段全保留」解法手工合并；其余均 0 冲突自动合并。
- 所有热文件（`scenes.html`、`src/scenes.js`、`src/life.js`、`index.html`）功能并存，内容校验、17 项门禁与四步构建均 exit 0。
