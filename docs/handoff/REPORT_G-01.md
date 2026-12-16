# REPORT_G-01 · 年度行动系统（核心循环大改）

> **碰热文件：`src/life.js`、`src/scenes.js`、`scenes.html`**（G-01 独占期；未改 `src/main.js`、`src/style.css`、`src/pano.js`、`index.html`）
> 基线：`origin/main` = **`121f633`**（`121f63339384806ee2bc2bc65b95372fff7ad902`，比派单写的 `6260ed4` 新，已按最新 main 开工）
> 交付分支：`deliver/G-01`（本地提交，未推 main；bundle 见交付回执）

## 1. 改了什么

| 文件 | 改动 |
|---|---|
| 新 `src/data_actions.js` | 年度行动数据与结算器：**静修 / 游历 / 访友 / 营生 / 探秘境 / 休养** 六种行动；每种 3 个当前可选项（最多三选一），每项都带 `preview`（写清耗时 / 收益 / 风险或入口）；每项行动带 `cost / reward / risk / pool` 与事件池；失败只损资源 / 伤 / 光阴，不重置进度、不清空这一世。 |
| `src/life.js` | 接入 `data_actions` 并导出；新增 `recommendedAction`（首年推荐「测灵根 / 游历」）、`actionList`、`actionOptions`、`resolveAction`。`resolveAction` 先走 `spend(state, 1)`（按 `YEAR_FLOW` 光阴倍数），再执行选项，最后按前后差值汇总 `did / got / paid / lines / heal / eventPool / entry`，不靠文案猜账。**未新增存档字段**，旧档直接兼容；保留旧 `yearChoices / pickYear` 接口。 |
| `src/scenes.js` | 底栏六按钮点击 → 年度行动面板（一屏、最多 3 选 1、每个选项显示结果预览；数字键 1–3 / ↑↓ / Enter / Esc）；选择后结算并弹出年结反馈「做了什么 / 得到什么 / 付出什么」；游历带路上事件池（`eventPool: 'map'`）会接 `drawEvent`；剑冢 / 后山秘境入口直接打开既有小玩法面板（不占本年，耗时按玩法结算）；移除旧「静修一年 / 出门走走」按钮事件；`N` 键仍保留快速静修。 |
| `scenes.html` | 底栏加入 `#dock-actions` 六个行动按钮（静修 / 游历 / 访友 / 营生 / 探秘境 / 休养）；补桌面 / 移动端（3×2 网格、≥40px 触控）样式；行动面板选项预览允许换行，确保结果写全；推荐行动高亮。 |
| 新 `scripts/test-actions.mjs` | 年度行动 Node 状态机测试：**75 PASS / 0 FAIL**（结构、最多三选一、预览写清结果、资源/寿元结算、高阶光阴倍数、入口不占本年、失败不清空进度、首年推荐、老档兼容、40 seed × 6 行动 = 640 次结算合法、可复现）。 |
| `docs/review/G-01/*.png` | 实机截图 5 张（卡面要求 4 张，多补 1 张 390 移动端）：`01-dock-six-actions-1440.png`、`02-action-travel-panel-1440.png`、`03-action-result-feedback-1440.png`、`04-map-mobile-390.png`、`05-action-rest-mobile-390.png`。 |

### 六种年度行动与选项（当前可选最多 3 个）

- **静修**：闭关打坐 / 抄一夜经 / 修自己的家伙（道行、悟、残章；抄岔只折悟）
- **游历**：四处走走·见闻 / 下山换些东西 / 替人捎信·路活（灵石、材料、亲疏；带路上事件池）
- **访友**：去访一个人 / 同某人了结心事（有事时）/ 与同行的人巡山（有同伴时）/ 其余用聊天、递话补足 3 个（亲疏、心事、同行）
- **营生**：替宗门跑腿 / 教一年课（>19 岁）/ 去山下卖丹（学会炼丹且有丹）/ 替人守一夜 / 坊市打杂（补足 3 个；灵石、道行、丹符换钱）
- **探秘境**：后山采药 / 剑冢练剑（有剑）或去剑冢寻剑（无剑，入口）/ 探后山秘境（入口）
- **休养**：睡一年 / 养伤调息 / 服丹养身（有丹）或静坐养气（补足 3 个；气血、旧伤、寿元）

## 2. 改前 → 改后指标

| 检查 | 改前（`121f633`） | 改后（`deliver/G-01`） |
|---|---|---|
| `node --check`（life / scenes / data_actions / test-actions） | 通过 | 通过 |
| `validate-content` | ERROR 0 · WARN 2 | **ERROR 0 · WARN 2** |
| `test-ledger` | 222 PASS / 0 FAIL | **222 PASS / 0 FAIL** |
| `check-chain` | exit 0（14 条 OK / 0 FAIL） | **exit 0（14 条 OK / 0 FAIL）** |
| `sim-events 40` | 0.80 次/年 · 64.0 次/世 · 事件种类 108 | **0.80 次/年 · 64.0 次/世 · 事件种类 109**（未固定随机种子，波动 104–109，年代流量不变） |
| `test-first-hour` | 88 PASS · **0 FAIL · 1 WARN**（Ⅲ-7 陈执事记忆点在 41 岁离山后搁账） | **88 PASS · 0 FAIL · 1 WARN**（Ⅲ-7 与改前完全一致；三记忆点命中 100%，`ch1_coal` 首见 21–36 岁，与改前相同） |
| `test-actions` | 无（新卡） | **75 PASS / 0 FAIL** |
| `test-endings` | 41 PASS / 0 FAIL | **41 PASS / 0 FAIL** |
| `test-save` | 15 PASS / 0 FAIL | **15 PASS / 0 FAIL** |
| 浏览器冒烟（1440 / 390） | — | 六行动可见、游历面板 3 选项预览完整、选「抄经」出年结「做了什么/得到什么/付出什么」、探秘境入口打开秘境面板；`pageerror` 0；仅 clone 缺素材导致的图片 404 |

> **关于首小时「0 FAIL · 0 WARN」**：改动前基线并非 0 WARN——`88 PASS / 0 FAIL / 1 WARN（Ⅲ-7）`；改动后仍是 `88 PASS / 0 FAIL / 1 WARN（Ⅲ-7）`。G-01 未改 `drawEvent` / 排期 / 世界钟，没有新增 WARN，也没有回归；Ⅲ-7 属 F-08（等 F-05/G-06 后的排期修复），需 lead 在后续卡处理。

## 3. 复跑命令

```bash
node --check src/life.js && node --check src/scenes.js && node --check src/data_actions.js && node --check scripts/test-actions.mjs
node scripts/validate-content.mjs
node scripts/test-ledger.mjs
node scripts/check-chain.mjs
node scripts/sim-events.mjs 40
node scripts/test-first-hour.mjs
node scripts/test-actions.mjs
node scripts/test-endings.mjs
node scripts/test-save.mjs
```

浏览器冒烟需在仓库根目录起静态服务（clone 无 `dist/` 时把 `scenes.html` 的 `./scenes.js` 指到 `./src/scenes.js`）；截图脚本为一次性验证脚本，未入库。

## 4. 残留 / 待拍板

1. **首小时 WARN Ⅲ-7 仍在**：`test-first-hour` 88 PASS / 0 FAIL / **1 WARN**，改前改后同数（陈执事 med 账在 41 岁离山后被搁账）。不属于 G-01，归 F-08/F-05/G-06；请 lead 按 lane 排期。
2. **沙漏旧年度牌与底栏六行动并存**：本次按卡面改底栏，保留沙漏翻格后的 `yearChoices` 三张牌（被动格）与原 `pickYear` 接口；是否在 G-06/F-05 把沙漏也统一成六行动入口，交 lead 定。
3. **探秘境入口型选项不占本年**：剑冢 / 后山秘境入口由既有小玩法自己计年（`resolveAction` 返回 `entry` / `noYear`），避免双扣；G-02/G-04 接入时若要求先扣一年再进，再统一改。
4. **新文件接线**：`src/data_actions.js` 已被 `src/life.js` import 并导出，`src/scenes.js` 已通过 `life.actionList/actionOptions/resolveAction` 调用；无需 lead 额外接线，注意合入顺序保持 `data_actions.js` 与 `life.js` 同批。
5. **截图**：`docs/review/G-01/` 5 张已入库；如需移出仓库，可将该目录单独剔除，代码不依赖它们。
