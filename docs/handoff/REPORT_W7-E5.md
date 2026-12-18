# REPORT W7-E5 · 核心 12 人弧线（3 幕 + 名场面）

> 2026-12-19 · W7-E5 · 交付分支 `deliver/W7-E5` · 基线 `lingxu/integration@d769fbb`
> 新增数据：`src/data_ledger_ext27.js`（1575 行，12 链 / 36 张三幕卡）+ `src/data_events_ext16.js`（566 行，12 张名场面）；热文件只动 `src/life.js`（接线 + E5 弧线排期）与 `scripts/validate-content.mjs`（扩展包接线）。未改 `src/scenes.js`、`scenes.html`、`index.html`、路由、存档 key、版本号；未新增系统字段/人物/物品/修为来源；未 push `integration`/`main`，未 force。

## 给用户的三行话

- 交了：**核心 12 人弧线 48 张卡**——12 条三幕因果链（初遇 / 共事 / 了结，36 张）+ 12 张 500+ 字名场面（6422 汉字，单张 507–606）；12 人 = 沈三 / 青梧 / 白棠 / 小满 / 裴七 / 周砚 / 赵阈 / 绛衣 / 守剑婢 / 老执事 / 宗主 / 姜蘅（阿蘅，沿用既有 `herb_keeper`）；桥段全部避开 E1 的 30 张 `a2e15_*` 与 E4 的 14 链 44 张；**96 张实机截图（48 卡 × 1440/390）**已出。
- 自检：`node --check` 绿；`validate-content` **ERROR 0 · WARN 2**（事件 741 · 账本开头 54 · 回响链 58）；`test-first-hour` **88/0/1**；`test-endings` **99**；`test-ledger` **222**；`check-chain` exit 0；`audit-cards` **48/48 PASS**（12/12 链 3 年内闭合；每选项都写人物编年史）；40 世 / 300 世批次覆盖均 **48/48 = 100%**，单卡 40 世 **95%–100%**（均值 99.4%）、300 世 **91%–100%**（均值 98.6%）；12/12 人「3 幕 + 名场面」全见率 40 世 **95%–100%**、300 世 **91%–100%**。
- 想请 lead 定：① 12 人名单按 B3 核心 12 人；其中「阿蘅」在数据层是主角头像/随机名（无独立 `PEOPLE` 词条），为不新增人物，第 12 人沿用既有 `herb_keeper` 姜蘅（药圃），名场面立绘复用 B3 `aheng-jue.png`，链卡立绘仍走既有 `a_10.png`（瘦身仓缺该文件 → 现有占位）；② 名场面插画给 **artKey 建议 `w7-e5-<person>`**（12 个，不占 B2 的 `w7-e1..e30`，本卡未建 `assets/cg` 文件，缺图走统一墨迹兜底）；③ 本轮为兑现「40 世遇见率 ≥80%」在 `life.js` 加了 E5 专属排期（只用既有 `l.seen` / `l.ledger`，不新增存档字段），`metrics:gate` 的 R-18-06 常量未改，按 R-18-08 待 lead 统一复算（+48 卡：事件 717→741 / 账本开头 42→54 / 回响链 46→58）。

## 1. 交付清单（12 人 × 4 卡 = 48 张）

| # | 人物（id） | 链 / 开头卡（初遇） | 共事（回响 1） | 了结（回响 2） | 名场面（id / artKey 建议） | 名场面汉字 |
|---|---|---|---|---|---|---:|
| 1 | 沈三（`shen`） | `lg_e5shen_open` 栏外那根麻绳 | 三文钱的棕绳 | 栏脚的新泥 | `w75_shen` / `w7-e5-shen` | 604 |
| 2 | 青梧（`qingwu`） | `lg_e5qingwu_open` 溪石上的青苔 | 两根竹篾 | 桥头那块旧板 | `w75_qingwu` / `w7-e5-qingwu` | 527 |
| 3 | 白棠（`baitang`） | `lg_e5baitang_open` 檐下一对石锁 | 铁箍收据 | 石锁换了地方 | `w75_baitang` / `w7-e5-baitang` | 507 |
| 4 | 小满（`xiao`） | `lg_e5xiao_open` 药碾子的木柄 | 山下五文的木匠 | 窗台上的旧柄 | `w75_xiao` / `w7-e5-xiao` | 525 |
| 5 | 裴七（`peiqi`） | `lg_e5peiqi_open` 扁担中间那道口 | 铁箍三块灵石 | 旧扁担劈了 | `w75_peiqi` / `w7-e5-peiqi` | 543 |
| 6 | 周砚（`zhouyan`） | `lg_e5zhouyan_open` 剑柄上的旧绳 | 蜡绳两文 | 剩下的半卷蜡绳 | `w75_zhouyan` / `w7-e5-zhouyan` | 531 |
| 7 | 赵阈（`zhao`） | `lg_e5zhao_open` 缺角的铜镇纸 | 铜匠铺的焊炭 | 镇纸压住的那页 | `w75_zhao` / `w7-e5-zhao` | 524 |
| 8 | 绛衣（`jiangyi`） | `lg_e5jiangyi_open` 门边的豁口碗 | 锔碗三文 | 碗沿上的铜锔 | `w75_jiangyi` / `w7-e5-jiangyi` | 521 |
| 9 | 守剑婢（`swordmaid`） | `lg_e5swordmaid_open` 半碗桐油 | 三文一两的桐油 | 油布留给下一班 | `w75_swordmaid` / `w7-e5-swordmaid` | 533 |
| 10 | 老执事（`lib_clerk`） | `lg_e5libclerk_open` 书箱缝里的樟木 | 受潮的樟木片 | 新锯的樟木条 | `w75_libclerk` / `w7-e5-libclerk` | 528 |
| 11 | 宗主（`zongzhu`） | `lg_e5zongzhu_open` 侧门的门轴 | 菜油与木楔 | 换下来的旧轴 | `w75_zongzhu` / `w7-e5-zongzhu` | 543 |
| 12 | 姜蘅/阿蘅（`herb_keeper`） | `lg_e5jiangheng_open` 畦头的引水竹管 | 六文一节的新竹 | 旧竹管改成标尺 | `w75_jiangheng` / `w7-e5-jiangheng` | 534 |

- 合计 **48 张**（12 初遇 + 24 回响 + 12 名场面）；名场面正文 507–606 汉字、合计 6422；三幕链正文合计 4188 汉字；全部 3 选项。
- 完整逐卡文本 / 选项 / 后果见 `docs/review/w7/E5/cards.md` 与 `cards.json`；交付副本 `deliver/W7-E5/cards.md` / `cards.json`。
- **字段约束**：三幕只用既有账本字段（`id/once/sig/scenes/ageMin/ageMax/title/body/opts` + `ledgerAdd/next/ledgerSettle`、`kind/who/name/amount/due/scene/note`）；名场面只用既有事件字段（`id/once/scenes/who/art/cg/kicker/title/body/opts`）；未新增人物、物品、修为来源、系统字段；未改路由与存档 key。
- **写入事件 / 回响 / 人物「这些年」**：初遇与名场面进入 `EVENTS`（741）；共事/了结进入 `LEDGER_RETURNS`（58 链）；48 张 × 3 选项全部 `log(..., npc=人物 id)`，写入人物面板「这些年，你们之间」（`audit-cards` 逐选项断言 0 缺失）。
- **B2 错位**：名场面 `cg` 用 `w7-e5-<person>`（12 个建议键），不占 B2 的 `w7-e1..e30`；本卡未创建任何 `assets/cg/w7-e5-*` 文件，缺图时 `cgBanner` 走统一墨迹纹样兜底。
- **与 E1/E4 错开**：本包桥段为石栏麻绳 / 溪石青苔木桥 / 檐下石锁 / 药碾木柄 / 扁担裂口 / 剑柄缠绳 / 铜镇纸缺角 / 豁口碗铜锔 / 桐油擦剑 / 书箱樟木片 / 主殿侧门门轴 / 引水竹管；`audit-cards` 断言 E1/E4 桥段词表 0 命中、无 `a2e15_` / `w7-e1..e30` 占用、标题与既有事件/回响不重名。

## 2. 12 人弧线怎么落的

- **初遇（开头卡）**：每人在果因账里记一笔 `pact/favor`，到期 1 年；2 个记账选项 + 1 个不按账走的选项（三选一，至少一条真实取舍）。
- **共事（回响 1）**：2 个选项 `ledgerSettle` 旧账并 `next` 挂下一笔（再 1 年），1 个选项延期 2 年（亲疏小扣）。
- **了结（回响 2）**：3 个选项全部 `ledgerSettle`，不再 `next`；孤立夹具下 12/12 在 3 年内闭合（`audit-cards`）。
- **名场面（事件卡）**：500–606 汉字，3 选项；写具体物、动作、价钱（三文 / 五文 / 两块灵石 / 半斤桐油二十四文 / 六文一节新竹 等），不写排比与总结句；`log` 带人物 `npc`。
- **E5 专属排期（`src/life.js`，只用既有状态字段）**：
  - `e5ArcCardFor()`（L5678–5722）：按 `l.seen` 统计每人已见 E5 卡数，先关窗优先、按人轮转；不碰 `l` 新字段。
  - `drawEvent`：名场面 12 张排在主线前（L5969–5984，每张一世一次，共占 12 拍）；主线与账本到期让开的年份补初遇/名场面（L6093–6110）。
  - `ledgerEventFor(state, sceneId, preferPrefix='')`（L5419–5431）：新增可选第三参，默认空 = 原逻辑不变；只有余拍 E5 回响调用时优先 E5 到期账。
  - `drawSideEvent`（L6425–6437）：优先补 E5 到期回响，其次按人轮转补初遇/名场面；其余年份走原 mid/daily/chain/other 轮换。
  - 影响：主线 16–18 岁入口、账本 18 岁第一笔、`ledgerOpenerFor` 前三条顺序不变；`test-first-hour` 88/0/1、`test-endings` 99、`test-ledger` 222 均未回归。

## 3. 改动文件 + 行号

| 文件 | 类型 | 改动 |
|---|---|---|
| `src/data_ledger_ext27.js` | 新增 1575 行 | `LEDGER_OPENERS_EXT27`（12 张初遇）+ `LEDGER_RETURNS_EXT27`（12 链 / 24 张回响）；每链 2 幕回响；只用既有 helper |
| `src/data_events_ext16.js` | 新增 566 行 | `EVENTS_EXT16` 12 张名场面（500–606 汉字，3 选项，`who/art/cg`） |
| `src/life.js` L55、L64–65 | 接线 | import `LEDGER_OPENERS_EXT27` / `LEDGER_RETURNS_EXT27`，并入 `_LEDGER_EXT_OPENERS` / `_LEDGER_EXT_RETURNS` |
| `src/life.js` L95、L5660 | 接线 | import `EVENTS_EXT16`，并入 `EVENTS` |
| `src/life.js` L5419–5431 | 排期 | `ledgerEventFor` 增可选 `preferPrefix`（默认空 = 原行为不变） |
| `src/life.js` L5678–5722 | 排期 | `e5PersonKey` / `e5ArcCardFor`（共享选卡口，只用既有 `seen`/年龄/cond） |
| `src/life.js` L5969–5984 | 排期 | 名场面 12 张排在主线前，一世一次 |
| `src/life.js` L6093–6110 | 排期 | 0.655 补位：主线与账本到期都让开时给未见过的初遇/名场面 |
| `src/life.js` L6424–6437 | 排期 | 余拍优先补 E5 到期回响 / 初遇 / 名场面 |
| `scripts/validate-content.mjs` L41、L76、L623、L662、L691 | 校验接线 | import ext16/ext27；事件前缀 `/^w75_/`；ledger 清单 `data_ledger_ext27.js`；`markExt(EVENTS_EXT16)` |
| `docs/handoff/REPORT_W7-E5.md` | 新增 | 本报告 |
| `docs/review/w7/E5/*` | 新增证据 | 96 张截图、`shoot-result.json`、`cards.md/json`、`occurrence-40/300.{txt,json}`、`ids.json`、`SELFTEST.txt`、`logs/`、`tools/`（`audit-cards.mjs` / `occurrence.mjs` / `make-ids.mjs` / `shoot_cards.py`） |
| `deliver/W7-E5/*` | 新增交付 | 报告副本、`data_ledger_ext27.js`、`data_events_ext16.js`、`cards.md/json`、`occurrence-40/300.txt`、`shoot-result.json`、`SELFTEST.txt`、`manifest.txt` |

- 未改 `src/scenes.js`、`scenes.html`、`index.html`、`src/main.js`、`package.json`、路由表、`lingxu.save.v1` 存档 key、`PEOPLE` / `ITEMS` / 修为源。
- 未提交 `node_modules` / `dist` / `release` / 凭据。

## 4. 怎么验（命令 + 结果，原始日志在 `docs/review/w7/E5/logs/`）

```text
$ node --check src/data_ledger_ext27.js && node --check src/data_events_ext16.js && node --check src/life.js && node --check scripts/validate-content.mjs
NODE_CHECK_OK

$ node scripts/validate-content.mjs
事件 741 · 心事 265 · 账本开头 54 · 回响链 58 · 人物 44
汇总：ERROR 0 · WARN 2
（WARN 2 为基线旧账：标题重复「丹房起火」、LEDGER_RETURNS.med 第一幕仅 1 个第二笔选项；本包 0 ERROR / 0 WARN）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1（Ⅲ-7 陈执事记忆点在自然排期里不可靠）

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node docs/review/w7/E5/tools/audit-cards.mjs --json=docs/review/w7/E5/cards.json --md=docs/review/w7/E5/cards.md
people=12 chains=12 cards=48 (openers=12 returns=24 nameScenes=12)
nameBodyCJK=6422 (507–606) chainBodyCJK=4188
三个场景闭合 3 年内: 12/12
issues=0 NONE
PASS ALL · audit-cards

$ python3 docs/review/w7/E5/tools/shoot_cards.py --url http://127.0.0.1:8767/scenes.html --ids docs/review/w7/E5/ids.json --out docs/review/w7/E5
PASS 96 / FAIL 0
1440: pageErrors=0 cg404=12 extraHttpErrors=6
390: pageErrors=0 cg404=12 extraHttpErrors=6
```

## 5. 出现率（40 世 / 300 世，如实记录；覆盖与单卡分开写）

工具：`docs/review/w7/E5/tools/occurrence.mjs`（固定种子；逐年 `drawEvent` + `drawSideEvent`，80 岁大限；空白档：开头/回响选记账选项，其余选最省年可点项；数字来自真实 `src/life.js` 运行时）。原始输出：`occurrence-40.{txt,json}`、`occurrence-300.{txt,json}`。

### 5.1 批次覆盖 / 人物遇见率

| 指标 | 40 世 | 300 世 |
|---|---:|---:|
| 有任意 E5 卡的世 | 40/40（100%） | 300/300（100%） |
| 批次覆盖（48 张中至少出现 1 次） | **48/48（100%）** | **48/48（100%）** |
| 每世见到 E5 卡中位 / 最大 | 48 / 48 | 48 / 48 |
| 单卡均值 | 99.4% | 98.6% |
| 单卡 ≥80% | **48/48** | **48/48** |
| 单卡 ≥60% | 48/48 | 48/48 |
| 单卡最低 | 38/40（95%） | 273/300（91%） |
| 12 人中有任意 E5 卡的世 | 12/12 人 = 100% | 12/12 人 ≥98% |
| 每人「3 幕 + 名场面」4 张全见 | 12/12 人 ≥95% | 12/12 人 ≥91% |
| 人物 `met` 遇见率 | 12/12 人 = 100% | 12/12 人 = 100% |

- **40 世单卡明细**：39/40（97.5%）为 `w75_shen`、`w75_zhouyan`、`w75_zongzhu`；38/40（95%）为 `lg_e5jiangyi_open`、`e5jiangyi#1`、`e5jiangyi#2`、`w75_libclerk`；其余 41 张均 40/40（100%）。
- **300 世单卡最低**：`lg_e5jiangyi_open` / `e5jiangyi#1` / `e5jiangyi#2` 273/300（91%）；`lg_e5zongzhu_open` / `e5zongzhu#1` / `e5zongzhu#2` 285/300（95%）；`w75_zhouyan` 290/300（96.7%）；其余 ≥97.7%。
- **按人 4 卡全见**：40 世 shen 97.5 / qingwu 100 / baitang 100 / xiao 100 / peiqi 100 / zhouyan 97.5 / zhao 100 / jiangyi 95 / swordmaid 100 / lib_clerk 95 / zongzhu 97.5 / herb_keeper 100；300 世最低 jiangyi 91、zongzhu 95、zhouyan 96.7，其余 ≥97.7。
- 口径说明：批次的「48/48 覆盖」与本表的「单卡出现率」分开记录；本包 40 世单卡不靠概率堆叠，而是通过 E5 专属排期（`life.js` L5678–5722 / L5969–5984 / L6093–6110 / L6425–6437）逐人逐张补位，因此单卡最低 95%（40 世）/ 91%（300 世），12 人任一卡遇见率 100%。

## 6. 实机截图（1440 + 390，96 张）

- 48 张卡 × 2 视口 = **96 张**：`docs/review/w7/E5/shots/01-e5shen-open-1440.jpg` … `48-e5herb_keeper-name-390.jpg`。
- 走真实 `scenes.html` + `src/scenes.js`（临时静态服务，未改构建脚本）：初遇/名场面用 `window.__scene.events()` 取真实卡面；共事/了结先执行真实开头卡 `ledger` 选项，再用真实 `life.ledgerEventFor()` 到期弹出（非静态 HTML 拼图）。
- 每张断言标题匹配、3 个可点选项、面板打开、横向溢出 0 → **96/96 PASS**；两视口 `pageErrors=0`。
- `cg404=12` 是等待美术按 `w7-e5-*` 出图的 `assets/cg/w7-e5-*.jpg`（缺图自动摘掉 `<picture>`，保留统一墨迹底，不留破图）；`extraHttpErrors=6` 是基线瘦身仓缺素材（`assets/hero/hero_face.png` 等），与本卡无关。

## 7. 已知限制 / 待 lead 定

1. **第 12 人「阿蘅」对位**：B3 名单里的阿蘅在数据层是主角头像/随机女名，不是 `PEOPLE` 词条；为遵守「不新增人物」，E5 第 12 人用既有 `herb_keeper` 姜蘅（药圃）承载弧线（她的别称可叫阿蘅），名场面 `art` 用 B3 的 `aheng-jue.png`，链卡立绘仍走既有 `people.art = a_10.png`（瘦身仓缺该文件，走场景既有占位）。若 lead 要严格 12 人中的「阿蘅」独立弧线，需要授权新增人物词条或改名既有词条。
2. **名场面插画未画**：12 个 `cg` 建议键 `w7-e5-shen` / `w7-e5-qingwu` / `w7-e5-baitang` / `w7-e5-xiao` / `w7-e5-peiqi` / `w7-e5-zhouyan` / `w7-e5-zhao` / `w7-e5-jiangyi` / `w7-e5-swordmaid` / `w7-e5-libclerk` / `w7-e5-zongzhu` / `w7-e5-jiangheng`；不占 B2 的 `w7-e1..e30`，本卡未创建文件，未触碰 `public/assets/cg/`。
3. **排期热文件改动已如实列出**：为达到 40 世 ≥80%，本卡在 `src/life.js` 增加 E5 专属排期（未新增存档字段，只读既有 `l.seen` / `l.ledger` / 卡条件；`ledgerEventFor` 新增可选第三参默认空保持原行为）。副作用：名场面 12 张会排在主线前占 12 拍，E5 余拍在 18 岁后优先补位；`test-first-hour` / `test-endings` / `test-ledger` 全绿。如 lead 要求 E5 只落数据不碰 `life.js`，则需撤回本段排期并接受单卡出现率大幅回落（类似 E1/E4 的 20%–30% 区间）。
4. **指标口径**：`metrics:gate` 的 R-18-06 常量未改；本包后 `validate-content` 为事件 741 / 账本开头 54 / 回响链 58 / 人物 44，按 R-18-08 由 lead 统一复算并更新 `LEAD_NOTES`。
5. **姜蘅链卡立绘占位**：`a_10.png` 在瘦身仓缺失，链卡截图里该位置显示既有「立绘暂缺」占位；名场面 `w75_jiangheng` 使用 B3 阿蘅立绘；若 lead 要给 `herb_keeper` 配 W7 立绘，需 B3/美术补一张。
6. **数值克制**：本包三幕链选项未写耗年（价格/取舍走灵石、亲疏、道行、延期）；名场面选项保留 1 个耗年项。所有 favor ≤14、merit ≤10、lingshi ≤2、spendLingshi ≤2、span 1，处于新内容建议区间（validate 0 新 WARN）。

## 8. 交付 / 推送

- 分支：`deliver/W7-E5`（基线 `lingxu/integration@d769fbb`）
- 内容 + 报告 + 证据提交：`37ae6023eee58ebdf72e4640280cfdf3162b3e56`（`37ae602`）；本段回执为紧随其后的 docs 提交（分支 tip）。
- 推送记录：`git -c credential.helper= push origin HEAD:refs/heads/deliver/W7-E5` **成功**（未 force；token 只经临时 `GIT_ASKPASS`：Username→`x-access-token`、Password→token；先清 credential.helper；脚本已删除，未落盘/未写入 remote）；`ls-remote` 实测：`37ae6023eee58ebdf72e4640280cfdf3162b3e56 refs/heads/deliver/W7-E5`；`lingxu/integration` 仍 `d769fbb3aaf542aa1b3ac48c3cc04084aa4cb382`，`main` 仍 `60b7e3abd7e160971e56ede01dc412d49b8c5a16`（本卡未改主线/整合分支）。
- 备用 bundle（共享盘，基 `d769fbb` 增量）：`/trae/shared/agv2_3674c8469421401743c759d62e1518eeee668f22/W7-E5/W7-E5.bundle`，7.2MB，sha256 `0985a902c35c241741165ac74df7d3ffc1e561bb0fc5e2342ab2643a94f875b8`。
- 未改路由/存档 key/版本号；未运行 `build-*` / `vite` / `release-check` / `publish.sh`。

## 9. 复跑命令

```bash
node --check src/data_ledger_ext27.js && node --check src/data_events_ext16.js && node --check src/life.js && node --check scripts/validate-content.mjs
node scripts/validate-content.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/test-ledger.mjs
node scripts/check-chain.mjs
node docs/review/w7/E5/tools/audit-cards.mjs --json=docs/review/w7/E5/cards.json --md=docs/review/w7/E5/cards.md
node docs/review/w7/E5/tools/occurrence.mjs 40 --json=docs/review/w7/E5/occurrence-40.json
node docs/review/w7/E5/tools/occurrence.mjs 300 --json=docs/review/w7/E5/occurrence-300.json
node docs/review/w7/E5/tools/make-ids.mjs

# 实机截图（临时静态服务，未改构建；需 Chrome + playwright）：
rm -rf /tmp/e5-serve && mkdir -p /tmp/e5-serve && cd /tmp/e5-serve
ln -sfn /workspace/src src && ln -sfn /workspace/public/assets assets
cp /workspace/scenes.html /workspace/package.json .
printf "import './src/scenes.js';\n" > scenes.js
python3 -m http.server 8767 --bind 127.0.0.1 &
# 另开终端：
python3 /workspace/docs/review/w7/E5/tools/shoot_cards.py \
  --url http://127.0.0.1:8767/scenes.html --ids /workspace/docs/review/w7/E5/ids.json --out /workspace/docs/review/w7/E5
```
