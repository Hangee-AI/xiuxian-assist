# 《灵墟·仙途》整体发售级优化手册（全项目）

> 给接手 AI / 制作人的总规范。基准日：2026-12-06。
> 范围：**整个项目**，不只是后山秘境。
> 与 `BACKHILL_SPEC.md` 的关系：那是“后山秘境”子系统技术规范；本文件是产品总规范。范围边界以本文件第 1 节为准，秘境内部技术细节继续以 `BACKHILL_SPEC.md` 为准。

---

## 0. 一句话结论

目标平台锁定 **Steam**。当前状态：**主游戏骨架相当完整，3D 子系统各有亮点，但整体还是“多套历史 Demo 叠加”的仓库，不是可上架售卖的单一产品。**

当前阶段只做内容，平台流程暂缓。差距不在“功能不够多”，而在四件事：

1. **产品叙事不统一**：README、发售手册、历史报告、小红书文案是四套说法。
2. **主游戏链路有断点和开发残留**：入口断链、命名双轨、内容触达不均、首启引导不强制。
3. **3D 子系统各写各的**：画质、音频、存档、资产路径、加载兜底全不统一；发布包还有悬空引用。
4. **包装缺失**：没有统一商店页、预告片、截图集、版本与更新日志。

**正确策略不是再加页面，而是：锁定产品边界 → 修 P0 红线 → 逐模块打磨内容 → 收敛工程 → 最后再做 Steam 包装与上架。**

---

## 1. 产品边界：哪些是本体，哪些是周边（先锁死）

| 层级 | 子系统 | 入口 | 定位 | 发售要求 |
|---|---|---|---|---|
| **主游戏本体** | 标题 → 全景 → 舆图 → 2D 玩法 | `index.html` → `panorama.html` → `scenes.html` | “一世的账本”修仙叙事游戏，核心卖点 | 必须完整打磨，是商店页主角 |
| **核心 3D 扩展** | 后山 hub + 秘境四图 | `backhill.html` → `secret-realm.html?map=wuling\|yaogu\|jianzhong\|leize` | 3D 箱庭探索，画面最强卖点 | 必须进正式包，按 `BACKHILL_SPEC.md` 验收 |
| **核心独立挑战** | 心渊、烬灯 | `abyss.html`、`jindeng.html` | 试炼塔 / 夜叩山门，独立页面但属正式内容 | 必须进正式包，不能 404 |
| **周边小游戏** | 风回原 3D、剑狱 2D | `petal3d.html`、`dungeon.html` | 解压飞行 / 独立 2D 战斗，**不属于秘境** | 保留为附加内容，不进主宣传 |
| **技术展示** | 3DGS 行走 | `walk.html` | Aholo Viewer 技术演示 | 可选展示，不承诺为主线玩法 |
| **遗留/调试** | `viewer.html`、`model.html`、`_a-*.html`、大量 `.tmp-*` | — | 开发残留 | **发布包排除** |

### 1.1 硬边界（任何人不得违反）

- 风回原 `petal3d.html` **不是秘境**，后山不得再接回 `petal` 门。
- 剑狱 `dungeon.html` 是 **2D 独立游戏**，不是秘境地图；后山 `dungeon` 门指向 `?map=jianzhong`（剑冢）。
- 新秘境地图只能加在 `src/secret-realm/maps/<id>.js`，**禁止再开独立 HTML/JS 页面**。
- `scenes.html` / 仙途是场景浏览与 2D 玩法入口，**不要给它做灵龛、Boss 等秘境机制**。
- `abyss` / `jindeng` 可以保留独立页，但必须在发布产物里能打开。

---

## 2. P0 红线：这些没修完，不算内容完成

| # | 红线 | 证据 / 路径 | 验收标准 | 状态 |
|---|---|---|---|---|
| 1 | **移除硬编码凭证并轮换** | `scripts/publish-app-bundle.mjs` 已去掉 TLS 校验与硬编码 PAT，token 改读环境变量；已泄露 token 的轮换仍需持有人执行 | 凭证改读环境变量/CI Secret；已泄露 token 全部轮换；仓库无明文密钥 | 代码已完成 2026-12-06；轮换待持有人 |
| 2 | **修发布包缺失与悬空引用** | 已补拆包后的 `dist/jindeng.html`（42.4 KB + 外链资源）、根 `petal3d.js` / `walk.js` / `abyss.js`；HTTP 200 与 glTF 引用完整性冒烟已通过 | 明确唯一发布源，所有入口可达 | ✅ 已完成 2026-12-07 |
| 3 | **存档统一与迁移** | 新增 `src/save-keys.js`，主游戏/秘境/心渊等存档读写已迁到共享常量并接 `migrateSave` | 共享常量 + schema 版本号 + 迁移函数；跨页导出强制提示 | ✅ 代码已完成 2026-12-06 |
| 4 | **入口链路闭合** | `index.html` 已补 `menu-about`；`__LINGXU_2D_ONLY` 依赖已显式化；构建产物含入口 | 按钮存在或绑定删除；注入显式化；缺页给明确提示而非静默消失 | ✅ 已完成 2026-12-06 |
| 5 | **玩家可见命名统一** | 原 N-01~N-04；当前 `src/life.js` 已单表 `DUNGEON_ECHO_NAMES` + 兜底，`src/scenes.js` 已用「剑伤」区分，玩家可见「回响」已统一为「回声」 | 玩家可见文本无双轨 | ✅ 已完成 2026-12-06 |
| 6 | **清开发残留** | 原 `src/dsl.js` 双分支、`src/scenes.js` 占位路径 / “尚未开放” / 双墓志铭；本次已清 | 无占位路径、无英文 id、无“尚未开放”、无双套文案 | ✅ 已完成 2026-12-06 |
| 7 | **首启强制引导 + 移动端可进 3D** | `panelGuide()` 扩为四节并加首启标记；`backhill.html` / `main.js` 已加虚拟摇杆与动作按钮，截图核验不重叠；干净档 HTTP 验证自动弹出入门面板 | 首启三步引导；hub 有触屏摇杆与按钮；`?q=low` 全入口可用 | ✅ 已完成 2026-12-07 |

### 2.1 已完成记录（2026-12-06）

- **P0-5 命名统一**：确认 `src/life.js` 已是单表 `DUNGEON_ECHO_NAMES` + `dungeonEchoName()` 兜底；`src/scenes.js` 已用「剑伤」区分 `life.injury` 与「旧伤」；本次把玩家可见「回响」统一为「回声」（`src/abyss/ui.js`、`src/backhill/main.js`、`src/duel.js`）。
- **P0-6 开发残留**：`src/dsl.js` 的 `foeName()` 去掉重复分支；`src/scenes.js` 删除 `public/assets/pano/` 占位提示、`act === 'soon'` 空分支、`DEATH_CHEERS` 双墓志铭，改用 `life.EPITAPH_POOL`。
- **P0 代码收口**：凭证改读环境变量；补齐 `dist/jindeng.html`、根 `petal3d.js` / `walk.js` / `abyss.js`；`src/save-keys.js` 统一存档键并接迁移；`index.html` 补 `menu-about`；`panelGuide()` 扩为四节，hub 加触屏摇杆与动作按钮。
- **P1 内容触达（2026-12-07）**：`scripts/sim-story.mjs` 补齐“会修炼/破境”与选项 `cond` 过滤；`src/life.js` 给早年链头六成优先、新增每三年一张的因果续篇保底；`src/data_early.js` 的 `y_borrow` 把借药门槛下沉到选项并修正“已还药”文案。300 世模拟未触达卡由原口径 148 张降到 109 张，`y_borrow`、`c_herb_*`、`c_dog_*`、`c_cat_*`、`c_noodle_*` 等关键链卡均已触达；剩余多为剑狱试炼、坐骑/道侣、金丹以上境界等需真实玩法行为触发的系统门控卡。
- **产物同步**：已重建 `dist/scenes.js`、`dist/abyss.js`、`dist/backhill.js` 等全部受影响产物，并同步根 `scenes.js` / `pano.js` / `walk.js` / `abyss.js`。
- **验证**：`node --check` 改动文件全通过；`npm run regress` 五张基准图 console error 0 / uncaught 0，旧存档可进游戏。
- **复验通过（2026-12-07）**：`jindeng.html`、`petal3d.js`、`walk.js`、`abyss.js` HTTP 均 200；干净档从 `scenes.html` 进入后，开场结束自动打开入门面板（`guideSeen=1`、`openSeen=1`）。
- **全链路验收（2026-12-07）**：新增 `scripts/verify-main-chain.mjs` 与 `npm run verify:chain`，用真实结算函数走通“新开一世→测灵根→炼丹→择剑→秘境→渡劫→账本→轮回”9 步；`src/save-keys.js` 补入残念键 `RELIC_KEY`，`src/life.js` 改为引用共享键。重建后 `npm run regress` 与 `npm run verify:chain` 均通过。
- **仍需持有人**：已泄露 token 轮换。

---

## 3. 分模块优化方案（每个部分应该怎么做）

### 3.1 产品叙事与文档

**现状**：多套历史叙事并存。

- `README.md`：早期 5 节点 + 3DGS 行走版描述
- `发售级操作手册.md`：风回原 3D 飞行 demo
- `docs/02-submission-kit.md`：旧提交材料清单
- `docs/26-xiaohongshu.md`：“一世的账本”版；“没有音频文件”的失实表述已在 3.9 修正

**优化做法**：

1. 重写 `README.md` 为**发售版唯一 truth**：产品名《灵墟·仙途》、目标 Steam、一句话钩子、玩法集、操作、构建命令。平台流程暂不写细。
2. `docs/24-report.md`、`docs/02-submission-kit.md` 归档为 `docs/archive/`，不作为商店文案来源。
3. 统一钩子建议：
   > 在四段会呼吸的山海秘境里，循剑意走过雾林、瘴谷、剑冢与雷雨断道；而这一世的账，只有八十年可写。
4. 修正过时描述：根目录 `灵墟.html` 实测约 63 KB（不是旧 README 写的 600 KB）；`dev` 用 5173、`serve.mjs` 用 5291，要分开写；`scripts/probe.mjs` **确实存在**，不要改成不存在的脚本名。

---

### 3.2 主游戏 2D / 2.5D（`index.html` / `panorama.html` / `scenes.html`）

入口链路：`index.html → panorama.html → scenes.html?scene=map → 各玩法面板`。`src/scenes.js:37-73` 定义 13 个热点，`src/scenes.js:4-29` 的 import 就是主游戏模块清单。

- **标题页动态背景（2026-12-08）**：线上旧版使用 3.05 MB / 1600×849 / 60 帧的全屏 WebP。本地最新版改为静态 `gate-v2.jpg` 兜底 + `gate-lite.webp`（1440×764 / 24 帧 / 730 KB）淡入叠加；落叶来自背景帧本身，不再叠加 CSS 落叶层。另加 13 秒一轮的 `titleBreeze` 风摆与更轻的压暗，动态更明显、边缘更清楚；`prefers-reduced-motion` 时退回静态图。
- **验收**：`npm run build:all` 后 `dist/assets/gate-lite-*.webp` 730 KB，旧 388 KB 版已删除；本地 CDP 确认两张背景图均加载、`titleBgIn + titleBreeze` 生效、console 无游戏错误。
- **剑狱回山实机抽样（2026-12-10）**：在浏览器中打开 iframe 剑狱，构造第 4 层胜利记录后走正常“归秘境”关闭流程，确认弹出“回山 · 有得”字卡，统计显示“最深第 4 层 / 带回剑意 +2、下一关闭关 +4%、一层的回声”；约 3.9 秒后字卡消失并自动进入命簿。

#### 3.2.1 灵根

- 文件：`src/spirit.js`（`ELEMENTS/GRADES/MIXED/TRAITS/rollSpirit/effects/tribulationRate`）、`src/data_spirit.js`
- **已做（2026-12-07）**：`effects()` 仍是唯一数值翻译层；灵根卡已显示每条天赋的默认说明，并给杂灵根明写“火候区间 +10%，上手更宽”，不再让“杂灵根”被读成废根。
- **开箱式 reveal（2026-12-08）**：极品/天灵根刚测出时追加纯 CSS 金光层：放射光、扩散金环、金色火花、品名砸入，约 2.2 秒后淡出；只在 `is-reveal` 的刚测出时刻播放，重看旧卡不重播，`prefers-reduced-motion` 下隐藏。拔剑成功复用渡劫字卡版式做 3 秒“剑名显影”；炼丹三次火候全中时弹“上品丹成”字卡；剑狱带回剑意/关照/回声时弹 3 秒“回山 · 有得”字卡，再翻命簿；`craft` 炼成三阶方子时结算面板高亮，拿到精通礼时再弹 3 秒“手艺 · 精通”字卡；破境已有 3.4 秒出关字卡，渡劫已有 3.6 秒雷劫字卡，均不重复加。普通成丹、低阶炼制和空手回山保持原 toast。
- **验收**：`node --check` 全过；本地 CDP 确认极品灵根卡片存在 `.sp-gold-cg`，计算样式 `display:grid`、`animationName:goldCgOut`；`npm run build:all`、`npm run regress`、`npm run verify:chain` 通过。

#### 3.2.2 时间 / 寿元

- 文件：`src/life.js:59-60/101/404/388/425/493/1059`、`src/scenes.js:6008 MS_PER_YEAR`
- **已做（2026-12-07）**：新增 `docs/time-rules.md` 统一现实沙漏（`MS_PER_YEAR` 默认 60 秒/年）、`spend()` 与境界倍率、`raw=true`、跨年不抽卡的口径。针对 46–51 岁空窗，`s11_book` 的“照批注修两年”结算后追加一次 `s11_book_return` 回山插曲卡，不额外耗年；Node 断言确认只触发一次。
- **验收**：`node --check` 全过；插曲触发与一次性断言通过；构建、`npm run regress`、`npm run verify:chain` 通过。

#### 3.2.3 账本（核心卖点）

- 文件：`src/life.js:544 KIND`、`:551 log()`、`:108 chronicle`、`:189-192 ledger/ledgerDone/ledgerLost`、`:180 mind`；`src/data_ledger.js`；设计稿 `docs/15-融合方案-一世的账本.md`
- **已做（2026-12-07）**：命簿存档页新增“这一世的账 · 三条出口”总览，把 `chronicle` 已录行数、因果账条数/到期数、心事件数放在同一屏；“展开因果 / 展开心事”直接跳各自面板并保留来源提示。三条账仍各用原有数据结构，没有再造第四种账。
- **验收**：`node --check` 全过；`npm run build:all`、`npm run regress`（命簿基准图含新总览）、`npm run verify:chain` 通过。卖点不是等级，而是“一世留下了什么”。

#### 3.2.4 丹 / 符 / 阵

- 文件：`src/craft.js`（`MATERIALS/RECIPES/learnPath/failRate/craft/gather/harvest/masteryGift`）+ `src/data_dan.js`、`data_runes.js`、`data_dark.js`、`data_paths.js`、`data_items.js`
- **已做（2026-12-07）**：炼制面板每张方子同时显示“成 X% / 坏 X%”；`craft.masteryGiftPreview()` 无副作用预览精通礼，面板提前写出将获得的具体方子名；`PLACE_ALIAS` 已覆盖 `SCENES` 中可取材的 gate/plaza、library/map 等 id，无孤儿地点。
- **验收**：`node --check` 全过；`npm run build:all`、`npm run regress`、`npm run verify:chain` 通过。

#### 3.2.5 奇遇 / 事件触达

- 文件：`src/life.js` 的 `drawEvent/applyOption`；31 个 `data_*.js` 约 750 KB；审计脚本 `scripts/sim-story.mjs`
- **问题（原口径）**：`docs/content-audit-v2.md:304` 显示 280 张事件中 183 张在 300 世模拟里从未出现；早年链头与因果续篇被主线/日常长期占槽。
- **已做（2026-12-07）**：模拟器补修炼/破境与选项 `cond` 过滤；再补出身、灵根、路线、境界、剑狱、坐骑、愿、前世旧物等子系统状态。期间查出模拟器愿 key 用了不存在的 `jd/rev/gu/fi`，会让 `ensure()` 清空 `run`、反复抽 `goal_pick`；已改为 `jindan/revenge/guard/find`。当前 300 世未触达 98 张，说明一部分“孤儿卡”是模拟器未进系统，不能直接改卡。
- **新卡荒保底（2026-12-08）**：`drawEvent` 记录 `lastNewAt`；连续 3 年没有见到未见过的卡时，普通抽签门不再掷「今年没事」，在所有专属口都没牌后强制从 fresh 池给一张。它不抢主线/路线/出身/灵根/愿的优先级，只兜底长期重复。
- **A2 首卡必来（2026-12-08）**：26–52 岁的中段池原先只有 55%，长行动跳年时容易整段错过；现在第一张 A2 不掷骰子，之后才回到 55%。模拟里 A2 仍可能被长行动跳过 26–52 窗口，真实游玩中条件已就位，仍需实测确认。
- **门控条件审计（2026-12-08）**：新增 `scripts/audit-gated-cards.mjs` 与 `npm run audit:gated`，构造一套合法中后期状态（A2、出身、灵根、路线、愿、剑狱、坐骑、道侣、徒弟、前世），直接跑真实 `cond`；代表卡 16/16 PASS。它证明条件可满足，但不替代实机全流程。
- **实机浏览器抽样（2026-12-08）**：在本地构建的 `scenes.html` 里通过 `localStorage` 载入合法中后期存档，用 `window.__scene.draw()` 跑真实游戏逻辑。400 次抽卡中，A2（`a2_night_watch`/`a2_winter_coal`）、出身（`o_mtn_1`）、灵根（`sp_metal_1`）、路线（`w_sword_1/2/3`、`w_sig_sword`）、剑狱（`dg_keeper_1`、`dc_sword_1/2`、`dc_wound_1/2`）、坐骑（`m_mount_hurt`/`m_mount_claim`）、道侣（`e_dao1/3/4`）、徒弟（`e_disc1/2`）、前世（`lineage_pick`/`lineage_enemy`）均被抽到。测试后已清空测试存档。
- **发现**：`fate_pick`、`goalEvent`、换章、山门年景是更高优先级的占槽口；只要这些入口未完成，门控卡会被长期挤在后面。这是节奏/优先级问题，不是这些卡的 `cond` 写死。
- **剩余**：仍需按正常游玩节奏观察这些入口是否会自然关闭；若长期不关闭，再考虑给系统门控卡加独立保底。

#### 3.2.6 人物 / 回声

- 文件：`src/data_people.js`、`src/npc_pool.js`、`src/life.js` 的 `PEOPLE/bondOf/FAVOR_TIERS/PAIR_BONDS`
- **优化**：执行 `docs/naming-consistency.md` N-01~N-04：守剑人统一、两套“旧伤”合并、18 个 echo 全给中文名（`life.js:1312` 与 `scenes.js:4146` 两份必须合并）、“回声/回响”二选一。
- **首个记忆点（2026-12-13）**：新增因果链“炉边那碗药”——陈执事在丹房端来苦药，选择记账后，八年后拿旧账上门，还丹后十年再留下一只旧药盒。已接入 `LEDGER_OPENERS / LEDGER_RETURNS`，到期卡带人物立绘与暗红因果样式；命簿首页新增“这一世最挂心”，按未开账 / 欠账 / 清账 / 赖账显示不同状态。浏览器实机抽样确认开头、第一回响、第二回响均可抽到，选择会写回账本与好感。后续要按同样模式再做 4 个固定人物。
- **第二个记忆点（2026-12-15）**：裴七“替他守一夜”——开头替裴七守夜记一笔恩，六年后裴七来还一夜并补回 1 年寿元，十年后留下旧铜钱。浏览器抽样确认三幕均可抽到、立绘 `b_05.png` 正确、选择清账。命簿首页同步改为可显示多条重点旧账，不再只显示陈执事。

#### 3.2.7 斗法（四套规则统一）

- 文件：`src/battle.js`（回合制遇兽）、`src/duel.js`（决斗浮层）、`src/arena.js`（表现层）、`src/dsl.js`（宗门大比）、`src/realm_battle.js`（秘境）
- **优化**：修 `src/dsl.js:80 foeName()` 两分支同返回；明确 `arena.js` 只做表现、`duel.js` 管状态；统一道具/效果口径与暴击、护体计算。
- **已做（2026-12-07）**：
  - `src/combat-rules.js` 成为暴击/护体唯一真源：`CRIT_RATE=0.18`、`CRIT_MULT=1.8`、点数护体 `absorbGuard()`；秘境老「挡几击」由 `guardPoints()` 换算，`battle.js` / `duel.js` / `realm_battle.js` 全部改走这套公式。
  - `arena.js` 已注明只做表现、不持有战斗状态；`duel.js` 管浮层状态。大比文字回合的护体、必闪、削攻、加攻都带进拔剑浮层；道具效果统一取 `battleItems()` 并经 `itemTake()` 扣减。
  - `duel.js` 的每笔伤害/回血改走 `vitals.hurt()/heal()`，收场不再直接写 `l.hp`，`hurtLog` 与死因保留。
  - 验证：相关源码 `node --check` 全过；构建成功（Vite 用 `--emptyOutDir false` 绕开环境 safe-delete 超时）；`npm run regress` 5 张基准图 console/uncaught 0；`npm run verify:chain` 9 步通过；共享规则与秘境护体断言通过。

#### 3.2.8 渡劫

- 文件：`src/scenes.js:3458-3544 panelTribulation()`、`src/spirit.js:117 tribulationRate()`、`src/life.js:1121 tribScore()`
- **优化**：`tribScore + tribulationRate` 是唯一真源，UI 只呈现；删 `src/scenes.js:5698 DEATH_CHEERS`，只留 `life.js EPITAPH_POOL`。
- **已做（2026-12-07）**：
  - 新增 `life.tribChance(state, base, extra)` 收口最终概率与 5%–75% 钳制；面板和引雷掷骰都改调 `scenes.js tribulationChance()`，不再各拼一次 `tribScore + TRIB.bonus + craft.tribBonus`。
  - `spirit.js` 注释修正为实际起点 30%；`DEATH_CHEERS` 已确认不存在，结局页只取 `life.EPITAPH_POOL`。
  - 验证：`node --check` 全过；构建成功；`npm run regress` 5 张基准图 console/uncaught 0；`npm run verify:chain` 9 步通过；`tribChance` 加成与上下限断言通过。

#### 3.2.9 图鉴 / 跨世 / 存档

- 文件：`src/codex.js`（`lingxu.codex.v1`）、`src/main.js:9`、`src/scenes.js:171/277`、`src/pano.js:1264` 历史回退案例
- **优化**：抽共享 `SAVE_KEYS` 常量；加版本号与迁移；跨页前强制导出命簿；多标签页写入加保护。
- **已做（2026-12-07）**：
  - `src/save-keys.js` 集中所有 localStorage 键，新增 `CODEX_VERSION` / `migrateCodex()` / `flushSaveFromDisk()`；`codex.js` 读写都走迁移，老图鉴档自动补 `cats/seeds`。
  - `main.js`、`pano.js` 跨页前 flush 磁盘档；`scenes.js` 进全景、后山、心渊与 iframe 前先 `save()`，并监听 `storage` 与子页回传刷新内存 state。
  - `pano.js` 同步监听 `storage` 更新内存副本，避免旧副本回写。
  - 验证：`node --check` 全过；`migrateCodex` / 跨页版本补齐断言通过；构建成功；`npm run regress` 5 张基准图 console/uncaught 0 且旧档兼容；`npm run verify:chain` 9 步通过。

#### 3.2.10 引导与 UI

- 文件：`src/scenes.js:6135 OPEN_KEY`、`:6674 panelGuide()`、`index.html:101-106`
- **优化**：首启三步强制引导；`panelGuide()` 扩展为四段——基础操作 / 斗法道具 / 丹符阵师承 / 账本与存档；设置面板补画质、音量、按键。
- **已做（2026-12-07）**：
  - 首启开场三步入口保留，开场结束后仍自动弹 `panelGuide()`；`panelGuide()` 已拆成手册要求的四段，并补上浮层斗法按键与护体口径。
  - `main.js` / `scenes.js` 的设置都走同一份 `SETTINGS_KEY.volume`，两处均补画质（自动/高/中/低）与按键说明；低画质在 `style.css` 关掉毛玻璃与大部分界面动效。
  - 验证：`node --check` 全过；四段标题与设置项核对通过；构建成功；`npm run regress` 5 张基准图 console/uncaught 0；`npm run verify:chain` 9 步通过。

#### 3.2.11 音频

- 文件：`src/audio.js`、`src/bgm.js`、`src/sfx.js`
- **优化**：合并两套 WebAudio 合成器；`src/bgm.js:3` 注释与 `TRACKS` 对齐（实际有 `bgm-6`）；音量设置统一。
- **已做（2026-12-07）**：
  - `audio.js` 成为唯一 WebAudio 音效合成器：山门斗法音效从 `sfx.js` 迁入 `combatSfx()`，复用同一 `AudioContext`/master/混响；`sfx.js` 只保留 `thud/roar/slash/crit/heal/talisman/defeat/victory/flee/unlock` 兼容导出，不再自建音频上下文。
  - 所有合成音效与解锁都读同一份 `SETTINGS_KEY.sound/volume`；旧 `master 0.32` 按 0.4 折算到共享 `master 0.8`，每次发声都按当前设置取值。
  - `bgm.js` 曲库注释改为 `bgm-1..6.mp3`，与 `TRACKS` 的 6 首日常曲一致；`bgmPick` 的 `'0'~'5'` 索引说明保持不变。
  - 验证：`node --check` 全过；兼容层十项导出断言通过；构建成功；`npm run regress` 5 张基准图 console/uncaught 0 且旧档兼容；`npm run verify:chain` 9 步通过。

---

### 3.3 后山 hub + 秘境四图（`src/backhill/` + `src/secret-realm/`）

详细规范见 `BACKHILL_SPEC.md`，这里只列发售级优化重点。

- **已注册四图**：`src/secret-realm/main.js:23-24` 的 `MAPS/MAP_ORDER` = `wuling/yaogu/jianzhong/leize`。雷泽 `leize.js` 已有雨幕、浅水、听雷机关、雷祠 Boss。
- **已做（2026-12-07）**：
  - hub 触屏摇杆与四按钮已在 `src/backhill/main.js:10830-10894` 实现；`QUALITY_TIERS` 与环境探针应用已抽成共享 `src/render/quality.js`；`court` 门依赖的 `jindeng.html` 由 `scripts/build-backhill.mjs` 同步进 `dist/` 与 `dist-share/`。
  - `core.js` 保留 ACES/Bloom/DOF/接触阴影唯一渲染链；三档预设迁入 `src/render/quality.js` 的 `REALM_TIERS`，仍由 `applyTier()` 消费；雷泽暗角收到 `.35`，并补 `/billboard/i` 过滤。
  - 敌人从静态+位移摆动改为 `AnimationMixer`：四图统一加载 `hero-char1.glb` 骨骼底模，`createEnemy()` 绑定 idle/walk 并每帧 `mixer.update(dt)`；无 clip 的旧模型保留程序化兜底。
  - 雷泽补第 4 岔路灵龛、两层跳台与稀有雷芝；Boss 击败后雷核入账、自动开 `leize-return` 回程门并弹结算；`leize_core` / `yaogu_core` 已登记进 `life.ITEMS` 与 `BAG_ORDER`。
  - 音频保留环境分层与攻击/受击/Boss 三种音效；四图分别使用 `bgm-1..4.mp3` 主题曲，Boss 音乐期间自动压低主题曲；秘境音量/静音改读 `SETTINGS_KEY`，不再使用独立 `lingxu.realm.muted.v1`。
  - 验收：完整构建通过；`check-secret-realm.mjs` 43/43；四图常规与 `?q=low` probe、hub probe 均 console 0 / uncaught 0；`npm run regress` 5 图通过且旧档兼容；`npm run verify:chain` 9 步通过。

---

### 3.4 心渊（`src/abyss/`，入口 `abyss.html`）

- **定位**：独立 Roguelite 试炼塔，保留独立页，但必须进正式包。
- **已做（2026-12-07）**：
  - 渲染：`assets.js` 用 `SkeletonUtils.clone()` 兜底骨骼模型，`getModelMesh()` 提供静态几何；`world.js` 的 pillar/banner/lantern/stele 改 `InstancedMesh`，恢复视锥裁剪。运行时探针可见 4 组 InstancedMesh，关闭视锥剔除的网格仅剩 1 个。
  - 音频：`audio.js` 改为双层循环音轨（`tiyuan-01.mp3` 探索 + `battle.mp3` 战斗），`explore/combat/boss` 三阶段由主循环按状态切换；音量和开关读 `SETTINGS_KEY.sound/volume`，静音时主增益和两条音轨立即归零。
  - 画质：三档直接消费 `src/render/quality.js` 的 `REALM_TIERS`：pixel 1.6/1.25/0.95、bloom 1/0.9/0.78、shadow 2048/1024/768；`?q=low` 与秘境一致把高档像素比压到 1，低档仍保留 Bloom 与调色链。
  - 存档：`save-keys.js` 统一心渊三张表键名并新增 `ABYSS_META_VERSION` / `ABYSS_LASTRUN_VERSION` / `ABYSS_REWARD_VERSION`；`save.js` / `bridge.js` 补 `schemaVersion`，旧 `layer/best/clears` 只迁移不覆盖。
  - 奖励：实现迁到 `src/reward/index.js`，心渊、后山、秘境、主界面四处调用改直连；`src/abyss/outerReward.js` 仅保留兼容再导出。
- **验收**：完整构建通过（主包、abyss、backhill、secret-realm、standalone、`jindeng.html`）；`check-secret-realm.mjs` 43/43；默认与 `?q=low` abyss probe 均 console 0 / uncaught 0，截图见 `docs/probe-3.4-high.png` / `docs/probe-3.4-low.png`；三档画质探针、双层音频阶段/静音探针、旧档 schema 迁移与统一奖励领取测试均通过；`npm run regress` 5 图通过且旧档兼容，`npm run verify:chain` 9 步通过。

---

### 3.5 烬灯（`jindeng.html`，入口 hub `court` 门）

- **定位**：独立「夜叩山门」挑战，保留独立页，但必须进正式包。
- **已做（2026-12-07）**：
  - 拆包：`src/jindeng/template.html` / `main.js` / `loader.js` + `scripts/build-jindeng.mjs`；旧 62 MB 单文件仅作 base64 资源归档。产物 `dist/jindeng.html` 42.4 KB、`dist/jindeng.js` 1253.5 KB，首包 HTML+JS 从 62 MB 降到约 1.3 MB；55 个资源外链到 `dist/assets/jindeng/**` 并带内容哈希与 `?v=`。
  - 资源修复：两个 `*_nonUE.gltf` 原本缺少 12 个 bin/贴图引用；构建时从 `public/assets/mega/...` 补齐、加哈希并改写 `uri`。加载器重建 `window.__A` URL 改写器，使 `THREE.LoadingManager` 的 `Request` 与 `<img>` 路径也命中带指纹外链；KTX2 转码器 404 与贴图失败消失。
  - 入口与镜像：`build-backhill.mjs` 调 `buildJindeng()`；`dist/` 与 `dist-share/` 均产出完整 HTML/JS/loader/assets；hub `court` 门 `./jindeng.html?from=backhill&embed=1` 实测可加载。
  - 兼容：`?q=low` / `medium` 的 DPR 上限 1 / 1.25（默认 1.5）；窄屏/触屏样式；`#err` 加载失败 UI 与 120s 超时兜底，ready 后清除；内联空 favicon 去掉噪声 404。
- **验收**：完整构建通过（vite + abyss + backhill + secret-realm + standalone）；`check-secret-realm.mjs` 43/43；`npm run regress` 5 图通过且旧档兼容，`npm run verify:chain` 9 步通过；CDP 探针 `?q=high`、`?q=low`、`?from=backhill&embed=1` 均 `ready:true`、`errorVisible:false`、console 0 / uncaught 0，资源请求全部命中 `assets/jindeng/**?v=...`。

---

### 3.6 风回原（`src/petal3d/` + 遗产 `src/petal/`）

- **定位**：独立解压飞行小游戏，**不是秘境**，不进主宣传。
- **已做（2026-12-07）**：
  - 构建：`build-petal3d.mjs` 改出 `dist/petal3d.html` + `dist/petal3d.js`；2D 遗留源码只打包 `dist/petal-2d.js`（其可运行 HTML 源早已不存在，根 `petal.html` 是跳转页），不再覆盖 `dist/petal.html`。`build:all` 同时跑 2D JS 与 3D 页面。
  - 入口：根 `petal.html`、`dist/petal.html`、`dist-share/petal.html` 统一跳 `petal3d.html`，旧书签不会自跳转或落到 2D 残留。
  - 资产：`src/petal3d/assets.js` 改脚本相对基址，与 backhill 一致，指向共享 `dist/assets/mega/glb/*.glb`；废弃未使用的 gltf 路径清单，消除三套路径并存。
  - 音效与兜底：程序化 WebAudio（首页垫音、随速度/高度的风、按钮/镜头/拾取音）已接 `?q=low` 默认静音与 `?audio=1` 覆盖；`petal3d.html` 加 `#err` 全局错误/未捕获/120s 超时提示，`hero.ready` 写 `__petalReady` 清超时。
  - 画质：`?q=low` DPR 上限 1，并关闭体积光束与 AO；高画质保持原 DPR 1.5 与后处理链。
- **未做（条件项）**：角色骨骼化暂缓。`src/petal3d/hero.js` 是有意零外部素材的程序建模（袍摆/宽袖/马尾吃风），仓库没有配套骨骼/动画资产；贸然替换会牺牲现有动态表现，等有正式绑定资源再做。
- **验收**：完整构建通过；`check-secret-realm.mjs` 43/43；`npm run regress` 5 图通过且旧档兼容，`npm run verify:chain` 9 步通过；CDP 探针 `?debug=1` 与 `?debug=1&q=low` 均 ready、console 0 / uncaught 0、错误 UI 不显示，资源请求命中 `dist/assets/mega/glb/`；失败注入探针确认 `#err` 从隐藏变可见。

---

### 3.7 3DGS 行走（`src/walk.js` / `walk.html`）

- **定位**：技术展示，不承诺主线玩法。
- **已做（2026-12-07）**：
  - 首包：默认加载约 7 MB 的 `.spz`，只有 `?q=hd` / `?q=high` 才拉 28 MB `.ply`；`walk.html` 文案与链接同步改为“默认轻量，高清可选”。
  - 兜底：`boot(hd)` 捕获点云失败，高清自动重试轻量 spz；最终失败显示 `panorama.html` 入口并写 `__walkFallback='panorama'`。
  - 碰撞：半径 15 的圆环换成由五个节点围出的五边形碰撞代理，暴露 `__walk.collision`（`poly` / `contains` / `clamp`），边界随节点形状变化。
  - 构建：`build-viewer-test.mjs` 同时更新 `dist/walk.js` 与根 `walk.js`，`build:all` 包含 viewer 构建，根/ dist 入口不再跑旧逻辑。
  - 宣称边界：`src/api/aholo.js` 仍 `USE_MOCK=true`；页面与手册不宣称“实时 AI 生成”，历史文档按 3.1 归档处理。
- **验收**：完整构建通过；`check-secret-realm.mjs` 43/43；`npm run regress` 5 图通过且旧档兼容，`npm run verify:chain` 9 步通过；CDP 探针默认 `quality:"fast"`、碰撞代理 5 顶点，clamp 北/东/南分别为 `[0,12.9]` / `[10.39,3.33]` / `[0,-8.84]`；缺世界失败探针显示全景链接；高清缺 PLY 的世界自动重试后 `quality:"fast"`、console 0 / uncaught 0。

---

### 3.8 剑狱 2D（`dungeon.html`）

- **定位**：独立 2D 游戏，不属于秘境。
- **已做（2026-12-07）**：
  - 清遗留：删除 `灵墟-剑狱.html`、`dungeon-audit-2319.html`、`_tmp-return-2d.html`，并同步清掉 `BACKHILL_SPEC.md` / `后山秘境制作手册.md` 的旧副本表述；`dungeon.html` 是唯一玩家入口。
  - 产物：`build-backhill.mjs` 把 `pfx-lite.js` 一并复制到 `dist/` 与 `dist-share/`，消除剑狱首屏 404。
  - 奖励：内联周账镜像统一 `src/reward/index.js` 的 key、周上限、物资上限与 `schemaVersion:1`，仍写 `lingxu.abyss.reward.v1`；新增 `__lxTest.rewardProbe()` 验收口，确认入账并带版本号。
  - 边界：不从秘境地图复制机制，保留“附加挑战模式”；后山 `dungeon` 门仍指向 `?map=jianzhong`。
- **验收**：完整构建通过；`check-secret-realm.mjs` 43/43；`npm run regress` 5 图通过且旧档兼容，`npm run verify:chain` 9 步通过；CDP 探针 `dist/dungeon.html?test=1`：`pfxRequested:true`、canvas 存在、`rewardProbe` 写入 `schemaVersion:1` 与灵石/悟/物资挂账，console 0 / uncaught 0。

---

### 3.9 音频与音乐（全局）

- **已做（2026-12-07）**：
  - 总线：新增 `src/audio-bus.js`，沿用 `lingxu.settings.v1` 的 `sound` / `bgm` / `volume`，新增 `musicVolume` / `sfxVolume`；主音量走 master，音乐与音效各自走独立子总线，旧存档缺新字段时按默认档补齐。
  - 设置：标题页、命簿、山门全景、后山与秘境的声音按钮统一写回同一设置键，并通过 `lingxu:audio-settings` 同页广播；三处设置面板都提供“总音量 / 音乐音量 / 音效音量”，改完即时生效。
  - 路由：主游戏合成音、文件曲库、后山脚步/环境音、全景旁白与风回原 2D/3D 接音效总线；曲库、秘境四图主题与心渊双层配乐接音乐总线，不再各自按 `volume` 二次换算。
  - 3D 音层：秘境保留四图环境分层、主题曲与 Boss 二相音乐；心渊保留探索 / 战斗 / Boss 三层与战斗强度脉冲，Boss 层走音乐总线、动作音走音效总线；风回原 3D 保留首页垫底 / 风 / 细嘶 / 短句分层，`?q=low` 仍默认静音且只在页面本地生效，`?audio=1` 可强制开声。
  - 文案：`docs/26-xiaohongshu.md:20` 改为“音效以代码现场合成为主，背景音乐与旁白用了音频文件”，不再声称没有音频文件。
- **未纳入本轮**：TTS 音色商用权与 BGM 来源台账属于暂停中的平台/合规工作，未在 3.9 处理。
- **验收**：完整构建通过；`check-secret-realm.mjs` 43/43；`npm run regress` 5 图通过且旧档兼容，`npm run verify:chain` 9 步通过；CDP 探针写入 `volume:80 / musicVolume:60 / sfxVolume:40` 后，标题页显示三档音量，风回原 3D 与秘境总线读数均为 `master:0.8 / music:0.6 / sfx:0.4`，console 0 / uncaught 0。

---

### 3.10 资产 / 美术 / 命名 / 文案

- **已做（2026-12-07）**：
  - 体积实测：`public/assets` 1564 MB、`dist/assets` 1834 MB；把未引用的 `heromask-mv.glb`、`heromask-rigged.glb`、`heromask-rigged-v1.bak.glb`、`qingjiao-test.glb`、`rider.glb`、`hero-lite.glb` 移到 `art-refs/_archive/models/`，并清掉对应 dist 旧副本。
  - 哈希去重：`realm` 与 `mega` 各有一份 104 MB 的同一 `ancient_temple_midleast_wall_relief_scan_FREE` 目录，当前代码与烬灯 manifest 均未引用；两份整体移到 `art-refs/_archive/scans/`。当前 `public/assets` 1193 MB、`dist/assets` 1403 MB，较起点减少 371 MB / 431 MB。
  - LOD / 首包：秘境三图已用 `makePropLOD`（树/石/道具），心渊环境道具已用 `InstancedMesh`，3DGS 默认 `.spz` 由 3.7 锁定，烬灯拆包由 3.5 完成；本轮未再引入新的重复模型。
  - 加载：新增 `src/loader-utils.js`，统一 GLTF / arrayBuffer 的“失败重试 + 结构化告警”；秘境继续返回占位模型，心渊跳过失败模型，风回原继续回退程序化资产，三套兜底语义不变。
  - 字体：以本机 `NotoSerifSC-VF.ttf` 子集化出 `assets/fonts/NotoSerifSC-subset.woff2`（1.1 MB），OFL 1.1 许可随包；`src/fonts.js` 按 `document.baseURI` 注入，`--serif` 与 Canvas 字体统一优先 `Lingxu Serif`，不再依赖 Windows `Songti SC`。
  - 命名：`N-01`～`N-06`、`N-08`、`N-09` 已按 `docs/naming-consistency.md` 执行；后 9 张路线卡 kicker 统一为「修行路线 · …」；`slice-contract` 补地名层级表与 `wx_ / dg_ / dc_ / ts_` 前缀表；`N-07` 内部 echo id 保留以避免旧存档断链，玩家侧已不再漏英文。
- **剩余**：`dist-share` 单一发布源、全量构建产物去重属于发布阶段，按当前平台暂缓约定未动。
- **验收**：完整构建通过；`check-secret-realm.mjs` 43/43；`npm run regress` 5 图通过且旧档兼容，`npm run verify:chain` 9 步通过；字体探针 `document.fonts` 命中 `Lingxu Serif:loaded`；风回原 3D 资产 `beech` 加载成功，秘境 `missingAssets:[]`，心渊 ready，三页 console 0 / uncaught 0。

---

## 4. 工程、构建与发布

### 4.1 脚本现状（已验证）

- `scripts/build-secret-realm.mjs`、`build-backhill.mjs`、`build-abyss.mjs`、`build-standalone.mjs`、`build-petal3d.mjs` 存在。
- `scripts/probe.mjs` **存在**（此前有文档说它不存在，是错的）；`scripts/shot.mjs` 也存在。
- `npm run build` = vite build + 三个 build 脚本；`npm run release` = `build:all` + `regress`。

### 4.2 工程问题

- **已做（2026-12-07）**：
  - 根页 bundle：`build-abyss.mjs` / `build-petal3d.mjs` / `build-viewer-test.mjs` / `build-standalone.mjs` 同步根副本；`abyss.js`、`petal3d.js`、`walk.js`、`pano.js`、`scenes.js` 与 `dist` 同哈希。
  - 烬灯：`dist/jindeng.html` 正常产出，55 个外链资产与指纹映射通过构建。
  - 产物污染：根目录 1638 个 `.tmp-*`（1.53 GB）整体移到项目外 `lingxu-artifacts/tmp-2026-12-07/`，根目录残留 0。
  - 构建命令：`npm run build` 改为 `vite build --emptyOutDir false`，`npm run build:all` 已实跑通过；新增 `build:abyss` / `build:backhill`。
  - README：按当前入口重写，dev 5173、serve 5291、单文件实测 63 KB、脚本名与子页清单已对齐。
- **剩余（平台阶段）**：
  - `dist-share/` 单一发布源与 `dist-upload/` / `dist-app/` / `out/` 中间物标记。
  - 凭证轮换与发布链改造；当前 GitHub token 轮换仍待仓库所有者。
  - Steam 封装、支付/激活/DRM 保持暂缓。

### 4.3 常用命令

```powershell
$p='C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu'
$node='C:\Users\18007\AppData\Local\node-portable\node.exe'

# 构建秘境与 hub
& $node "$p\scripts\build-secret-realm.mjs"
& $node "$p\scripts\build-backhill.mjs"

# 全量构建 + 回归
& npm --prefix "$p" run release

# 实机截图 / 控制台检查（probe.mjs 存在）
& $node "$p\scripts\probe.mjs" 'C:\Users\18007\CodeBuddy\20261128200810\check.png' --url 'http://127.0.0.1:5321/secret-realm.html?map=jianzhong' --gpu --wait 3000
```

---

## 5. QA / 性能 / 发布门禁

### 5.1 现有覆盖

- `scripts/regress.mjs`：本地起服务 + 无头 Edge CDP，跑 5 张基准图（标题、入墟、命簿、事件卡、大限页），断言 console error=0 / uncaught=0；另测旧档兼容与坏档回退。支持 `--base` / `--browser`（或 `QA_BASE` / `LX_BROWSER`）用于线上冒烟与指定浏览器。
- `scripts/perf.mjs`：标题页 FCP/DCL/load；504×896 与 390×844 两种视口入墟后各测 rAF 5 秒 FPS；同样支持 `--base` / `--browser`。
- `check-secret-realm.mjs`、`verify-main-chain.mjs` 与 Node 侧数值审计（`audit-story.mjs`、`audit-act2.mjs`、`sim-story.mjs`、`density-report.mjs`）。

### 5.2 缺失项（发售前必补）

1. 线上 URL 冒烟：参数化已就绪，实际线上地址待平台阶段提供。
2. 浏览器矩阵：浏览器路径已参数化；Chrome / Firefox / Safari / iOS 矩阵仍待执行。
3. 真机触控与性能：390×844 本地视口已覆盖主游戏与 hub；实际手机仍待补。
4. 弱网 / 资源 404：共享 loader 已有重试与失败兜底，弱网注入未做。
5. 长时间运行内存泄漏（3D 场景）：未做。
6. 存档：旧档兼容与坏档回退已自动覆盖；跨版本深迁移仍需人工用例。
7. 平台流程测试（购买/激活/退款）——延后到 Steam 阶段，当前不做。

### 5.3 发布门禁清单

- [x] P0 代码项完成（凭证改环境变量、入口、存档、引导、命名、残留）
- [x] 入口 HTTP 冒烟（jindeng/petal3d/walk/abyss 均 200）；干净档首启自动弹窗
- [ ] 已泄露 token 轮换（持有人执行）
- [x] 主游戏全链路新开一世走通（测灵根→丹→剑→秘境→渡劫→账本→轮回）：`npm run verify:chain` 9 步 + `npm run regress` UI 基准图
- [x] 旧档兼容与坏档回退由 `regress.mjs` 自动覆盖
- [x] 心渊、烬灯、风回原、剑狱入口构建产物与调试探针可达
- [x] 无 console error / uncaught（5 张基准图 + 三个 3D 子页探针）
- [x] 四张秘境图进入探针：雾林 / 药谷 / 剑冢 / 雷泽均 ready 且 `missingAssets:[]`
- [ ] 四张秘境图全测：灵龛、存档、跨图、Boss、结算
- [x] `?q=low` 全入口可运行：标题、全景、命簿、后山、秘境、心渊、风回原、剑狱、烬灯、3DGS 共 10 个入口探针通过
- [x] 移动端可进主游戏与 hub：390×844 主游戏与后山均 ready
- [ ] 单一发布源构建成功，线上冒烟通过
- [ ] 商店页、6 张截图、30–60 秒预告片、Demo 就绪

---

## 6. 阶段路线（按完成度，不绑定日期）

| 阶段 | 状态 | 交付 |
|---|---|---|
| **P0 红线** | 内容侧完成 | 入口闭合、命名统一、残留清理、存档统一与迁移、首启引导；凭证轮换仍待持有人 |
| **主游戏打磨** | 内容侧完成 | 斗法四套统一、渡劫与账本收束、基础内容触达修复、全链路 9 步通过 |
| **3D 核心** | 内容侧完成 | hub 触屏、统一画质基线、秘境敌人骨骼动画、雷泽闭环、心渊实例化 |
| **周边模块** | 内容侧完成 | 烬灯拆包并进 dist、风回原 build 冲突修复、3DGS walk 兜底、剑狱唯一入口 |
| **视听与资产** | 内容侧完成 | 音频总线与三档音层、资产哈希去重、字体统一与许可随包 |
| **QA 与发布准备** | 部分完成 | 本地基准、参数化线上冒烟、坏档回退、两种移动端视口已过；线上地址、浏览器矩阵、真机与平台包装待后续阶段 |

> **2026-12-15 晚更新**：W3 之后 → 发售级路线见 `docs/handoff/ROADMAP_W4_RELEASE.md`（W4–W8 / 差距矩阵 / W4 任务池 / Go/No-Go / 待拍板）；本表保留为 12-06 历史快照。


---

## 7. 给接手 AI 的硬约束

### 必须做

- 每次改动先读本文件第 1 节边界和 `BACKHILL_SPEC.md`。
- 每步只改一个子系统，跑一次对应构建与 probe。
- 玩家可见文本以 `docs/naming-consistency.md` 为准。
- 资产来源留档即可，不阻塞内容开发。

### 禁止做

- 不要把风回原接进秘境传送。
- 不要把剑狱 2D 当秘境地图。
- 不要为新秘境开独立 HTML/JS 页面。
- 不要在 `abyss/assets.js` 继续用 `clone(true)` 散布。
- 不要提交任何 token / keystore / `.publish-token`。
- 不要用 `git push -f` 发布。
- 不要在 `src/api/aholo.js` 仍 `USE_MOCK=true` 时宣称真 AI 接入。
- 不要用 `Get-Content` 默认编码读写中文 HTML（会破坏 UTF-8）。

---

## 8. 当前完成度判断（诚实版）

| 部分 | 完成度 | 备注 |
|---|---|---|
| 主游戏系统骨架 | 高 | 灵根/时间/账本/丹符阵/人物/斗法/渡劫/图鉴齐全 |
| 主游戏发售打磨 | 高 | 命名、入口、存档迁移、引导、时间口径、账本总览、决策面板与全链路验收已过；系统门控卡仍需真实玩法验证 |
| 后山秘境四图 | 中高 | 骨架、机制、敌人动画与雷泽闭环已过静态检查；四图全通关 QA 待补 |
| 心渊 / 烬灯 / 风回原 | 中高 | 构建、音频总线、共享 loader 与调试探针已过；真机与发布形态待平台阶段 |
| 工程与发布 | 中高 | `build:all`、根 bundle、README、临时文件清理与本地 QA 已复验；凭证轮换与 `dist-share` 待平台阶段 |
| 包装 | 低 | 商店素材缺失；平台阶段再做 |

**结论：P0 代码红线已清，入口/引导、音频、字体、命名、资产瘦身与本地 QA 已复验；剩余是 token 轮换、平台发布形态、真机/浏览器矩阵与深系统长线用例。**
