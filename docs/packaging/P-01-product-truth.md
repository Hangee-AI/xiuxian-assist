# P-01 · 产品叙事与事实依据（README 的唯一 truth 底稿）

> 2026-12-15 · 包装助手 · 状态：**第一版待反馈**
> 用途：`README.md` 的每一条宣称，都能在这里找到仓库依据。P-02（Steam 页）、P-03（预告片）、P-05（市场）一律以本表数字为准；本表与代码冲突时改本表，不改口径。
> 核查方式：`git clone -b main --depth 1` 后的快照（HEAD `c27b90c`），用 Node 直接 import 数据模块计数，不引用文档里的旧数字。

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

全部由 `node` 导入源码模块实测（2026-12-15，快照 `c27b90c`）：

| README 宣称 | 实测值 | 依据（可直接复跑） |
|---|---|---|
| 事件卡 282 张 | 282 | `import('./src/life.js').EVENTS.length`（`life.js` 末尾把 `EARLY/CHAIN/CHAIN2/DAOX/LEDGER_OPENERS/RIVAL_CARDS/TRIAL/ACT2/ORIGIN/SPIRIT/GOAL/WAY` 全部 push 进 `EVENTS`） |
| 其中第二幕卡 10 张 | 10 | `import('./src/data_act2.js').ACT2.length` |
| 心事 57 条 | 57 | `import('./src/data_mind.js').MINDS.length` |
| 人物 28 位 | 28 | `Object.keys(import('./src/data_people.js').PEOPLE).length` |
| 因果账 8 张开篇卡 | 8 | `import('./src/data_ledger.js').LEDGER_OPENERS.length` |
| 12 条回响链 | 12 | `Object.keys(LEDGER_RETURNS).length` = med/night/lend/save/grudge/coal/rub/boy/tea/swordlend/herbhelp/jiangdan |
| 主线 4 章 | 4（山门/内门/山底/井口） | `import('./src/data_chapters.js').CHAPTERS.length` |
| 主线 18 节点 | 18 | `import('./src/life.js').STORY.length` |
| 神功 11 门 | 8 + 3 | `data_arts.js` 的 `ARTS` 8、`SECT_ARTS` 3 |
| 图鉴 66 项 | 66 | `import('./src/gallery-data.js').GALLERY.length` |
| 境界 5 阶 | 5（练气/筑基/金丹/元婴/化神） | `life.js` 的 `REALMS` |
| 亡语/墓志铭 20 条 | 20 | `life.js` 的 `EPITAPH_POOL` |
| 后山秘境 5 景 / 20 处观景点 | 5 / 20 | `import('./src/shijing/data.js')` 的 `SCENES` / `ALL_POINTS` |
| 剧情文本约 9 万字 | 90,540 个中文字符 | `src/data_*.js` 逐文件中文字符（`/[\u4e00-\u9fff]/g`）求和；**不含**界面文案、`life.js`/`scenes.js` 内嵌文本 |
| 单世一轮 20–30 分钟 | 20–30 分钟 | `docs/release-grade-deep-dive.md` §1.1、§2.1（"单世 31 卡 / 20–30 分钟"）；本地未做计时实测 → 见 §4 待定 |
| 舆图 13 处去处 | 13 个可点去处 + 1 个"你在这里" | `src/scenes.js` 的 `SCENES.map.spots`（14 个 label，其中 `you` 是位置标记） |
| 三问：你怕死吗 / 你悔过吗 / 你还修吗 | 三问 | `node -e "import('./src/life.js').then(l=>l.questions(l.newLife({name:'无名'})))"` 输出三题 |
| 7 类终局 | 7 | `life.js` `endingOfBase` 的 `key`：`out` 出 / `thunder` 雷 / `return` 还 / `push` 推 / `back` 回 / `stele` 碑 / `nameless` 无名 |
| 命里人五种收束 | 5 | `data_fate.js` `ENDINGS`：together 同行 / debt 欠着 / apart 各走各的 / estranged 反目 / died 死别 |
| 存档键 `lingxu.save.v1` | 1 | `src/save-keys.js` `SAVE_KEY` |

**口径纪律**

- 玩家可见文本**不写"十万字"**，写"约 9 万字"并注明是 `data_*.js` 的字符数；文档里的"10–11 万字"是旧口径（含 `life.js`/`scenes.js` 内嵌文本与界面文案），不再作为对外数字。
- 图鉴**不写 152 项**（旧文档口径），写 66 项（代码 `GALLERY`）。
- 事件池**不写 269**（旧口径），写 282。
- 单世时长只写"20–30 分钟"，不写"1 小时"（旧 README/文档口径）。

---

## 2. 功能类宣称 → 依据

| 宣称 | 依据（文件/函数） | 备注 |
|---|---|---|
| 灵根：五行五维 + 品质 + 随机揭晓 | `src/spirit.js`（`ELEMENTS/GRADES/TRAITS/rollSpirit/effects/tribulationRate`）、`src/data_spirit.js`、`scenes.js` 的金光 reveal | 已上线功能 |
| 寿元即成本（一年一格） | `life.js` `spend()`、`docs/time-rules.md`（`MS_PER_YEAR` 默认 60 秒/年） | 现实沙漏 + 行动耗年 |
| 因果账：欠/恩/仇/约，有对象、金额、到期年 | `life.js` `ledgerAdd/ledgerActive/ledgerIsDue/ledgerSettled`、`src/data_ledger.js` | 数据与判定层 |
| 到期回响（回响卡） | `life.js` `ledgerEventFor` + `LEDGER_RETURNS` 12 链 | 已上线（`night`/`med` 等） |
| 账本可操作：还 / 抵 / 赖 / 延期 | `life.js` `ledgerOffers` / `ledgerAct` / `ledgerMood`（快照内为**账本 2.0 WIP**，K-01 收尾）+ `scenes.js` `panelLedger` | **代码在，实机未验收** → 见 §4-1 |
| 三问从账本生成（引用真人原话，含已故/已下山者） | `life.js` `questions()`，从 `chronicle` 的 `bond/evil/omen/deed` 取，`isGone()` 判已故 | 已上线 |
| 赖账扣问心、清账加成 | `life.js` `ledgerMood().delta` 进 `tribScore`（推掉 −2%、过期 −1%，清账 +1%/条，上限 ±） | 同上，WIP |
| 大限页 + 判词（7 类） | `life.js` `endingOf` / `endingOfBase` | 已上线 |
| 三途：炼丹/制符/阵法 | `src/craft.js` `PATH_KEYS = ['dan','fu','zhen']`；`data_dan.js` / `data_runes.js` | 已上线 |
| 四条道途：剑/丹/符/体，25 张路线卡 | `data_way.js` `WAY_ORDER = sword/dan/fu/body`、`WAY_CARDS` 25 | 已上线 |
| 神功 11 门（含师门传功 3 门） | `data_arts.js` `ARTS` 8 + `SECT_ARTS` 3；`arts.js` 的师承机缘 | 已上线 |
| 心事：带期限与保管物 | `data_mind.js` `MINDS` 57（`need/pay/due/weight`），`scenes.js` `mindDo()` | 已上线 |
| 人物：亲疏/赠礼/邀约/命里人四幕 | `data_people.js`（28 人、`FAVOR_TIERS`）、`data_fate.js` `FATE_ACTS` = 相识/共难/分岔/收束 | 已上线 |
| 后山秘境五景：纯代码 three.js，不加载外部模型/贴图/音频 | `src/shijing.js` 文件头注释 + `src/shijing/{backmount,kit,props,fx,tex,audio}.js` | 已上线 |
| 后山 hub + 秘境四图（wuling/yaogu/jianzhong/leize） | `backhill.html`、`secret-realm.html?map=`、`src/backhill/`、`src/secret-realm/maps/` | GLB 资产在完整工作区，快照无素材 |
| 心渊 / 剑狱 | `abyss.html` + `src/abyss/`；`dungeon.html`（2D 独立小游戏） | 已上线 |
| 图鉴跨世 / 残念 / 旧物 | `gallery-data.js`、`save-keys.js` 的 `RELIC_KEY`、`life.js` 轮回段 | 已上线 |
| 无账号/无联机/无内购/无遥测 | 无后端；`localStorage`（`save-keys.js`）；`package.json` 无支付/统计依赖 | 已核实 |
| 字体 OFL | `src/fonts.js` 注释 + `assets/fonts/LICENSE-NotoSerifSC.txt`（完整工作区） | 见 P-04 |
| three.js / Vite / esbuild 为 MIT | `package.json` 依赖声明 | 许可证文本需在 P-04 附 |

---

## 3. 写进 README、但需要 lead 确认口径的项

1. **账本可操作（还/抵/赖/延期）**：代码里已有 `ledgerOffers/ledgerAct/ledgerMood`，但快照里是未实机验收的 WIP（`LEAD_NOTES.md` 记录）。README 先按"已完成"写；若 K-01 验收前要对外发商店页，这句话需要降级为"到期回响 + 可延期/推掉"（二者差别在 P-02 的"特色"条目里也会体现）。
2. **线上试玩地址**：`https://xiuxian1-a10.pages.dev/` 于 2026-12-15 实测 HTTP 200（`index.html` 可打开、`scenes.html` 返回 308 跳转）。README 标注"随时可能更新或下线，仅作试玩"。
3. **单世时长**：20–30 分钟来自 `release-grade-deep-dive.md` 的口径，**未做本机计时实测**（快照缺素材，跑不起来完整页面）。
4. **"约 9 万字"**：若 lead 想用"十万字级"的对外说法，需要给出统计口径（是否含 `life.js`/`scenes.js`）；本表只认 90,540。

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

1. 对外数字口径：**"约 9 万字"（data 层）**还是"十万字级"（含界面与内嵌文本）？本表建议前者。
2. 账本 2.0 的对外表述时点：README 现在按已实现写；若商店页要早于 K-01 验收发布，是否降级？
3. 线上试玩地址是否长期保留（P-02 会引用它作为"试玩"入口）。
4. 英文 Abstract 是否保留：现仅一段，用于媒体包；若确定不做英文，可删。
