# P-01 · 产品叙事与事实依据（README 的唯一 truth 底稿）

> 2026-12-15 初版 / 2026-12-16 刷新（F-04）/ 2026-12-18 同步（W6-02）/ **2026-12-19 FINAL（W8-A4，R-19-01 口径）** · 包装助手 · 状态：**FINAL，按 `origin/main @ 5908541` 基线重算**
> 用途：`README.md` 的每一条宣称，都能在这里找到仓库依据。P-02（Steam 页）、P-03（预告片）、P-05（市场）一律以本表数字为准；本表与代码冲突时改本表，不改口径。
> 核查方式：`git fetch origin` 后的快照（`origin/main @ 5908541`，2026-12-19），用 Node 直接 import 数据模块计数，不引用文档里的旧数字。

---

## 0. 一句话钩子与产品定义

**钩子（README 与 Steam 页共用）**

> 你只有一辈子。每一年、每一个决定都写进命簿；欠下的、答应的，会在雷落下来那天，被一句一句问出来。

**产品定义（写死，后续文档不另起叙事）**

- 类型：单机、离线、中文叙事 RPG；核心是**时间/代价/关系的取舍**，不是战斗，不是探索，不是开放世界。
- 一局 = 一世：16 岁上山 → 一年一格 → 到期回响 → 渡劫三问 → 大限/结局 → 再开一世。
- 卖点排序：① 账本（欠/恩/仇/约可操作）② 渡劫三问从账本生成 ③ 寿元即成本 ④ 人物有账 ⑤ 水墨一致的 2D 视觉。
- 不卖的东西：联机、开放世界、多语言、动作战斗、养成沙盒。

依据：`docs/release-grade-deep-dive.md` §5.1（一句话定义）、§5.2（核心循环）、§3（真优势）。

---

## 1. 数字类宣称 → 依据

全部由 `node` 导入源码模块实测（2026-12-19，`origin/main @ 5908541`；口径见 `docs/handoff/RULINGS_2026-12-19.md` R-19-01）：

| README 宣称 | 实测值 | 依据（可直接复跑） |
|---|---|---|
| 事件卡 755 张 | 755 | `import('./src/life.js').EVENTS.length`（`life.js` 末尾把 `EARLY/CHAIN/CHAIN2/DAOX/LEDGER_OPENERS/RIVAL_CARDS/TRIAL/ACT2/ORIGIN/SPIRIT/GOAL/WAY` 及 `EVENTS_EXT*` 全部 push 进 `EVENTS`） |
| 其中第二幕卡 64 张 | 64 | `EVENTS.filter(e => e.id.startsWith('a2_')).length` |
| 心事 265 条 | 265 | `import('./src/life.js').MINDS.length`（`life.js` 合并 base `data_mind.js` + `data_mind_ext*.js`） |
| 人物 44 位 | 44 | `Object.keys(import('./src/data_people.js').PEOPLE).length`（含 ext/ext2/ext3/ext4）；人物栏 27 位 / NPCS 11 位（图鉴 CAST 用 `PEOPLE_ORDER` 27 位） |
| 因果账 68 张开篇卡 | 68 | `import('./src/life.js').LEDGER_OPENERS.length`（base + ext..ext25） |
| 72 条回响链 | 72 | `Object.keys(LEDGER_RETURNS).length` |
| 主线 4 章 | 4（山门/内门/山底/井口） | `import('./src/life.js').CHAPTERS.length` |
| 主线 54 节点 | 54 | `import('./src/life.js').STORY.length` |
| 神功 11 门 | 8 + 3 | `data_arts.js` 的 `ARTS` 8、`SECT_ARTS` 3 |
| 图鉴 10 类，去重后 190 条 | 10 类 / 合计 244 / 去重后 190 | `import('./src/codex.js').CATS`（众生·知己·生死之交共用同一份 27 人名册）；另有 `gallery-data.js` 的 `GALLERY` 66 张实机掠影截图，不是图鉴条目 |
| 境界 5 阶 | 5（练气/筑基/金丹/元婴/化神） | `life.js` 的 `REALMS` |
| 亡语/墓志铭 20 条 | 20 | `life.js` 的 `EPITAPH_POOL` |
| 后山秘境 5 景 / 20 处观景点 | 5 / 20 | `import('./src/shijing/data.js')` 的 `SCENES` / `ALL_POINTS` |
| 剧情文本约 38.6 万字 | 385,679 个中文字符（97 文件） | `src/data_*.js` 全文中文（含注释/选项/结算句；`/[\u4e00-\u9fff]/g`）求和；**不含**界面文案、`life.js`/`scenes.js` 内嵌文本 |
| 单世节奏（40 世，seed 20261216） | 中位 129 卡 / 纯读 77 分 / 含决策 95 分（实读 36,139 字 → 80 / 98 分）；重复 0.04%；空档年 0 | `docs/handoff/RULINGS_2026-12-19.md` R-19-01；`scripts/metrics-content.mjs` |
| 舆图 13 处去处 | 13 个可点去处 + 1 个"你在这里" | `src/scenes.js` 的 `SCENES.map.spots`（14 个 label，其中 `you` 是位置标记） |
| 三问：你怕死吗 / 你悔过吗 / 你还修吗 | 三问 | `node -e "import('./src/life.js').then(l=>l.questions(l.newLife({name:'无名'})))"` 输出三题 |
| 12 类终局 | 12 | `codex.js` 的 `ENDINGS` 12 条；`life.js` 产出 `out/thunder/return/push/back/stele/nameless/well/lamp/demon/bound/heir` |
| 命里人五种收束 | 5 | `data_fate.js` `ENDINGS`：together 同行 / debt 欠着 / apart 各走各的 / estranged 反目 / died 死别 |
| 存档键 `lingxu.save.v1` | 1 | `src/save-keys.js` `SAVE_KEY` |
| 内容校验 | `ERROR 0 · WARN 2` | `node scripts/validate-content.mjs` |
| 账本用例 | 222 PASS / 0 FAIL | `node scripts/test-ledger.mjs` |

**历史口径（保留，勿再引用）**：上一版（HEAD `432bc85` / `c27b90c`）本表记的是「事件 282 / 心事 57 / 人物 28 / 开篇卡 8 / 回响链 12 / 主线 18 节点 / 图鉴 66 / 文本 90,540 / 结局 7 类」。其中「图鉴 66」是把 `GALLERY` 的实机掠影截图数当成了图鉴条目数，属口径错误，不是版本差异。0.3.x 过渡口径的 **588 / 637 事件、261,185 字、113 卡 / 49 分 / 64 分 / 66 分** 两套旧数也一律作废。

**口径纪律**

- 玩家可见文本**不写"十万字"**，写"约 38.6 万字"并注明是 `data_*.js` 的字符数（385,679）；文档里的"10–11 万字""15 万字""26 万字"是旧口径，不再作为对外数字。
- 图鉴写"10 类，去重后 190 条"，**不写 66 项**（那是 `GALLERY` 的实机掠影截图数）；也不写旧文档的 152 项。
- 事件池**不写 269 / 282 / 474 / 588 / 637**（旧口径），写 755。
- 单世节奏按 R-19-01 写"40 世中位 129 卡 / 纯读 77 分 / 含决策 95 分（实读 80 / 98）· 重复 0.04% · 空档年 0"；不写旧 113 卡 / 49 / 64 / 66 分口径。

---

## 2. 功能类宣称 → 依据

| 宣称 | 依据（文件/函数） | 备注 |
|---|---|---|
| 灵根：五行五维 + 品质 + 随机揭晓 | `src/spirit.js`（`ELEMENTS/GRADES/TRAITS/rollSpirit/effects/tribulationRate`）、`src/data_spirit.js`、`scenes.js` 的金光 reveal | 已上线功能 |
| 寿元即成本（一年一格） | `life.js` `spend()`、`docs/time-rules.md`（`MS_PER_YEAR` 默认 60 秒/年） | 现实沙漏 + 行动耗年 |
| 因果账：欠/恩/仇/约，有对象、金额、到期年 | `life.js` `ledgerAdd/ledgerActive/ledgerIsDue/ledgerSettled`、`src/data_ledger.js` | 数据与判定层 |
| 到期回响（回响卡） | `life.js` `ledgerEventFor` + `LEDGER_RETURNS` 72 链 | 已上线 |
| 账本可操作：了结 / 以物抵 / 缓几年 / 推掉 / 转 / 抵偿（托人代还·以命抵·背业清账） | `life.js` `ledgerOffers` / `ledgerAct` / `ledgerMood`（9 个按钮归 6 类）+ `scenes.js` `panelLedger` | **K-17 已合入，`test-ledger` 222 PASS；已上线** |
| 三问从账本生成（引用真人原话，含已故/已下山者） | `life.js` `questions()`，从 `chronicle` 的 `bond/evil/omen/deed` 取，`isGone()` 判已故 | 已上线 |
| 推掉扣问心、清账加成 | `life.js` `ledgerMood().delta` 进 `tribScore`（推掉 −2%、过期 −1%，清账 +1%/条，上限 ±） | 已上线 |
| 大限页 + 判词（12 类） | `life.js` `endingOf` / `endingOfBase`；`codex.js` `ENDINGS` 12 条 | 已上线 |
| 三途：炼丹/制符/阵法 | `src/craft.js` `PATH_KEYS = ['dan','fu','zhen']`；`data_dan.js` / `data_runes.js` | 已上线 |
| 四条路：剑/丹/符/体，25 张路线卡 | `data_way.js` `WAY_ORDER = sword/dan/fu/body`、`WAY_CARDS` 25 | 已上线 |
| 神功 11 门（含师门传功 3 门） | `data_arts.js` `ARTS` 8 + `SECT_ARTS` 3；`arts.js` 的师承机缘 | 已上线 |
| 心事：带期限与保管物 | `life.js` 合并的 `MINDS` 265（`need/pay/due/weight`），`scenes.js` `mindDo()` | 已上线 |
| 人物：亲疏/赠礼/邀约/命里人四幕 | `data_people.js`（44 人、`FAVOR_TIERS`）、`data_fate.js` `FATE_ACTS` = 相识/共难/岔口/末了 | 已上线 |
| 后山秘境五景：纯代码 three.js，不加载外部模型/贴图/音频 | `src/shijing.js` 文件头注释 + `src/shijing/{backmount,kit,props,fx,tex,audio}.js` | 已上线 |
| 后山 hub + 秘境四图（wuling/yaogu/jianzhong/leize） | `backhill.html`、`secret-realm.html?map=`、`src/backhill/`、`src/secret-realm/maps/` | GLB 资产在完整工作区，快照无素材 |
| 心渊 / 剑狱 | `abyss.html` + `src/abyss/`；`dungeon.html`（2D 独立小游戏） | 已上线 |
| 图鉴跨世 / 残念 / 旧物 | `gallery-data.js`、`save-keys.js` 的 `RELIC_KEY`、`life.js` 轮回段 | 已上线 |
| 无账号/无联机/无内购/无遥测 | 无后端；`localStorage`（`save-keys.js`）；`package.json` 无支付/统计依赖 | 已核实 |
| 字体 OFL | `src/fonts.js` 注释 + `assets/fonts/LICENSE-NotoSerifSC.txt`（完整工作区） | 见 P-04 |
| three.js / Vite / esbuild 为 MIT | `package.json` 依赖声明 | 许可证文本需在 P-04 附 |

---

## 3. 写进 README、但需要 lead 确认口径的项

1. **账本可操作（六类处置 / 9 个按钮）**：`ledgerOffers` 返回 `settle/barter/roll/refuse/turn/transfer/standin/life/karma` 九个 key，`test-ledger` 222 PASS，K-17 已合入。旧口径「还/抵/赖/延期」「转·替还未实现」作废；链上的旧事须等回响卡露面或到期后才能了结/以物抵。
2. **线上试玩地址**：`https://xiuxian1-a10.pages.dev/` 于 2026-12-15 实测 HTTP 200（`index.html` 可打开、`scenes.html` 返回 308 跳转）。README 标注"随时可能更新或下线，仅作试玩"。
3. **单世节奏**：按 R-19-01 统一为 40 世中位 129 卡 / 纯读 77 分 / 含决策 95 分（实读 36,139 字 → 80 / 98 分）· 重复 0.04% · 空档年 0；`release-grade-deep-dive.md` 里的旧分钟数估算不再引用。
4. **"约 38.6 万字"**：口径为 `src/data_*.js` 中文字符 385,679（不含 `life.js`/`scenes.js` 内嵌文本与界面文案）。
5. **图鉴口径**：按 lead 2026-12-16 拍板，对外写"10 类，去重后 190 条"，不列每类明细。`codex.js` 的 `minds` 分支只收 93 条、而 `MINDS` 已有 265 条，属源码缺口，**是否开 K 轨已转 lead**（见 F-04 报告）；R-16-01 定：对外不承诺心事全覆盖，补录留 1.x。

---

## 4. 从 README 里删掉的旧说法（原来的错误/夸大）

旧 `README.md`（快照版）逐条核对结果：

| 旧说法 | 问题 | 处理 |
|---|---|---|
| 入口表列 `dist/灵墟.html` | `dist/` 不在源码树，且该文件是构建产物，不是入口 | 删除；改为"构建后用 `npm run serve` 打开 `dist/灵墟.html`" |
| 入口表列 `jindeng.html`（烬灯独立小游戏） | 快照内**没有** `jindeng.html`（只有 `src/jindeng/` 与 `scripts/build-jindeng.mjs`） | 删除该入口 |
| 入口表列 `petal3d.html`（风回原御剑） | 快照内**没有** `petal3d.html`；实际只有 `petal.html` / `petal2d.html`，且风回原已冻结 | 从入口表删除；仅在目录里标"实验页，不在主线" |
| "`dist/灵墟.html` 当前约 63 KB" | 构建产物大小会变，且在源码树里无法核对 | 删除 |
| "根目录的 `abyss.html`、`petal3d.html`、`walk.html` …构建时把 bundle 同步回根目录" | `petal3d.html` 不存在 | 删除该句 |
| 8 个入口"均可独立进入"的产品叙事 | 与"一世的账本"主叙事冲突（多入口摊薄定位，见 deep-dive P0-1） | 改为"主游戏三页 + 后山/心渊/剑狱为内容分支，其余为实验页" |
| "外部 3D 生成 API 仍为本地 mock" | 与玩家无关，且属内部实现 | 移出 README（留在工程文档） |
| "`dist-share/` 的单发布源…留到平台阶段" | 内部工程事项 | 移出 README |
| 快速开始只写 `npm install / npm run dev`，未说明快照缺素材 | 会让人以为 clone 就能跑全量（实际无素材、无 dist） | 补"仓库不含素材与构建产物"的说明 |

**保留并改写的部分**：调试参数（`?q=`/`?audio=`/`?map=`/`?test=`/`?reset=1` 全部在代码里可查）、`npm run build:all`/`serve`/`regress`/`verify:chain`（`package.json` 里都存在）、"无账号、无联机、localStorage 存档"。

---

## 5. 待 lead 定

1. 对外数字口径：**已拍板（R-19-01）**——"约 38.6 万字"（`data_*.js` 口径 385,679 字）；事件 755 / 心事 265 / 人物 44（人物栏 27 / NPCS 11）/ 图鉴 244 去重 190；40 世中位 129 卡 / 纯读 77 / 含决策 95（实读 80 / 98）· 重复 0.04%。旧 637 / 261,185 / 113 卡口径作废。
2. 图鉴 `minds` 分支（93 条）明显少于 `MINDS`（265 条）：**已拍板（R-16-01）**——对外只说"图鉴 10 类，去重后 190 条"，不承诺心事全覆盖；补录留 1.x 内容项。
3. 线上试玩地址是否长期保留（P-02 会引用它作为"试玩"入口）。
4. 英文 Abstract 是否保留：现仅一段，用于媒体包；若确定不做英文，可删。
