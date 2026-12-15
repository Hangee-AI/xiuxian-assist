# 《灵墟》多助手任务板（克隆协作版）

> **2026-12-15 16:20 更新：W1/W2 共 53 张卡已交付并合并；当前派单请看 `TASKS_WAVE3.md`（45 张，基线 4523452）。本页仅保留作旧卡参考。**

> 2026-12-15 12:45 · lead
> 开工前先读：`docs/handoff/START_HERE_CLONE.md`（克隆/分支/交付）→ `docs/COLLAB_BRIEF_FOR_ASSISTANT.md`（红线/文风/报告模板）→ 本页你的任务卡。
> 所有任务都基于轻量快照（**公开只读镜像** `https://github.com/Hangee-AI/xiuxian-assist` 的 `main` 分支；私有库 `xiuxian-src` 的 `assist` 分支同内容）。
> 每个任务 = 一个助手独立负责一组文件；**互不重叠、可同时开工**。构建、实机验证、合并、发布由 lead（或用户指定的集成人）做。
> **云端长跑 / 后续全部任务**：见 `docs/handoff/BACKLOG.md`（第 2 波已解锁：C-04~C-09、E-02~E-05、M-02~M-03、N-02~N-05、S-02~S-05、A-03~A-10、P-06~P-14、K-03；K-04~K-15 待 K-01 合并后解锁）与 `docs/handoff/CLOUD_OPS.md`（每天拉最新 main → 看 `LEAD_NOTES.md` 回执 → 不等回执连做 → 交付放 `out/<ID>/`）。

## 0. 总则

- 分支与流程：`git clone -b main --depth 1 https://github.com/Hangee-AI/xiuxian-assist.git lingxu`（或私有库 `-b assist`）→ `git switch -c assistant/<ID>` → 只改你负责的文件 → 自检 → commit → 有写权限就 push `assistant/<ID>`；公开镜像没有写权限，交完整文件 + 报告给用户 → 让用户转告 lead。详见 `START_HERE_CLONE.md`。
- 报告统一写 `docs/handoff/REPORT_<ID>.md`（模板见 COLLAB_BRIEF §8）；完成后给用户 3 行话：已交什么 / 自检结果 / 需要 lead 定什么。
- **不要动**别人的文件（尤其 `src/data_ledger.js`、`src/life.js`、`src/scenes.js`、`scenes.html`、`index.html`、`src/main.js`、`scripts/publish.sh`、`scripts/release-check.mjs`、`dist*/`、`public/`、`assets/`、`art-refs/`、`android-app/`、`.publish-token`）。
- 不要跑 `publish.sh` / `build-*` / `vite` / `release-check`（clone 里没有 dist、素材、node_modules）；自检用 `node --check` + 各卡指定脚本。
- 已占用/冻结：**剑狱线**（Codex 在跑）、**后山秘境/风回原/心渊/烬灯**页面与素材（`dungeon*`、`backhill*`、`shijing*`、`petal*`、`secret-realm*`、`jindeng*`、`abyss*`、`walk*`）——只读参考，不要改。
- 内容硬规范（所有写作类任务共同遵守）：`COLLAB_BRIEF_FOR_ASSISTANT.md` §7（去 AI 味清单、短句、具体物、不升华、不写"仿佛/像是/命运/齿轮"等）；数值克制（功德 ≤8、悟 ≤2、业力 ±1、灵石 ±2~4、寿元上限 +1 极少用）；拒绝/绕开也要有代价；每张卡至少一个"只有灵墟才有"的具体细节。
- 新手/交付节奏：先交**一版可看**（1 条链 / 10 张卡 / 1 个样本），报告标注"第一版待反馈"；lead 在 `docs/handoff/LEAD_NOTES.md` 回执后再放量。若你一次交齐，也要在报告里标清哪些是"未评审"。

---

## 1. 任务总表

### 第一波（现在就能发；16 张卡，最多 16 个助手并行；人少可一人领多卡）

| ID | 是谁的活 | 任务一句话 | 写哪里 | 交付 | 方式 |
|---|---|---|---|---|---|
| **C-01** | 内容·助手 1 | 守剑人 `nvzi` + 守台老人 `laozu` 三幕因果链 ×2 | `src/data_ledger_ext.js` | 文件 + `REPORT_C-01.md` | 已有 stub/接线，写入即生效 |
| **C-02** | 内容·助手 2 | 沈三 `shen` + 白棠 `baitang` 新主题三幕链 ×2 | `src/data_ledger_ext2.js` | 文件 + `REPORT_C-02.md` | 同上（ext2 已接线） |
| **C-03** | 内容·助手 3 | 青梧 `qingwu` + 小满 `xiao` 新主题三幕链 ×2 | `src/data_ledger_ext3.js` | 文件 + `REPORT_C-03.md` | 同上（ext3 已接线） |
| **E-01** | 内容·助手 4 | 事件卡放量 +40~60 张（山门日常/游历/宗门琐事/魔道/三途） | `src/data_act2.js`（追加进 `ACT2`） | 文件 + `REPORT_E-01.md` | 自动进 `EVENTS` 池 |
| **M-01** | 内容·助手 5 | 心事 +36 条（54→90），8 场景轮转、与现有不撞 | `src/data_mind.js`（追加进 `MINDS`） | 文件 + `REPORT_M-01.md` | 自动进池 |
| **N-01** | 内容·助手 6 | 人物文本补写 6 人（小传/台词/赠礼/邀约） | `src/data_people.js`（只改 6 个词条） | 文件 + `REPORT_N-01.md` | 直接生效 |
| **S-01** | 内容·助手 7 | 结局判词/章节转场/对头卡文本打磨（不改键、不改逻辑） | `src/data_fate.js` + `src/data_chapters.js` | 文件 + `REPORT_S-01.md` | 直接生效 |
| **A-01** | 审计·助手 1 | 数值/触达审计（只报不改）：300 世、频率、首小时节奏、结局覆盖 | 只写 `docs/handoff/REPORT_A-01.md` | 报告 | 只读源码 + 跑 `scripts/sim-*.mjs` |
| **A-02** | 审计·助手 2 | 文本/命名/AI 味审计（只报不改）：逐条 file:line + 改写建议 | 只写 `docs/handoff/REPORT_A-02.md` | 报告 | 只读源码/文档 |
| **P-01** | 包装·助手 1 | 发售版 `README.md` + 产品叙事（唯一 truth） | `README.md` | 文件 + `REPORT_P-01.md` | 独立文件 |
| **P-02** | 包装·助手 2 | Steam 商店页文案（短/长描述、标签、特色、FAQ、系统需求） | `docs/packaging/P-02-steam-page.md` | 文件 + `REPORT_P-02.md` | 新建文件 |
| **P-03** | 包装·助手 3 | 预告片分镜（60–90s）+ 商店截图选帧 + 胶囊素材清单 | `docs/packaging/P-03-trailer-storyboard.md` | 文件 + `REPORT_P-03.md` | 新建文件 |
| **P-04** | 包装·助手 4 | 资产台账 / AI 披露 / 授权 / 隐私 EULA 清单 | `docs/packaging/P-04-assets-ai-legal.md` | 文件 + `REPORT_P-04.md` | 新建文件 |
| **P-05** | 包装·助手 5 | 竞品/定价/发行节奏/愿望单与 Next Fest 计划 | `docs/packaging/P-05-market-pricing.md` | 文件 + `REPORT_P-05.md` | 新建文件（可联网查，标来源） |
| **K-01** | 代码·助手 1 | 账本 2.0 收尾：审查 WIP + Node 状态机测试 + 修 bug | `src/life.js`、`src/scenes.js`、`scenes.html`、`scripts/release-check.mjs`（仅这 4 个） | 分支 + `REPORT_K-01.md` | 快照已含 WIP；见卡 |
| **K-02** | 代码·助手 2 | Electron 桌面壳 + 离线打包脚本（不动 src 核心） | 新 `desktop/`、`scripts/build-desktop.mjs`、`package.json`、`docs/DESKTOP.md` | 分支 + `REPORT_K-02.md` | 独立目录，零冲突 |

### 第二波（**已解锁**；完整清单/验收/依赖见 `BACKLOG.md`，本表只是早期草案）

| ID | 任务 | 写哪里 | 备注 |
|---|---|---|---|
| **K-04** | 首小时 + HUD 精简（15+→8）+ 正文可读性（18px/行距 1.7/三档实测/引导） | `src/scenes.js`、`scenes.html`、`src/main.js`、`index.html` | 与 K-01 排队（同改 scenes.js） |
| **K-05** | 存档健壮性：多档 / 自动备份 / 导出导入 / 坏档恢复 | `src/save-keys.js` + 设置面板 | 等 K-01/K-04 合并 |
| **K-06** | 性能与包体：首屏 ≤3s、总包 ≤400MB、懒加载、清旧产物、dist 瘦身 | `vite.config.js`、`scripts/`、`index.html` | 需完整工作区素材（lead 配合） |
| **A-03** | 首小时/新手流程审计（只报不改，需能开线上试玩页或看 lead 截图） | `docs/handoff/REPORT_A-03.md` | 实机审计，依赖线上或截图 |
| **A-04** | 发售级差距审计：对照 deep-dive 目标列 P0/P1 清单 | `docs/handoff/REPORT_A-04.md` | 只读；可与 A-01 同一人分两卡 |
| **P-06** | 视听清单：BGM/音效/旁白/字幕一致性与授权补充 | `docs/packaging/P-06-audio-voice.md` | 只读+清单 |
| **S-02** | 渡劫三问/结局判定扩类（新增 3–5 类结局，代码） | `src/life.js`（`endingOf`/三问）、`src/scenes.js` 结局页 | 代码线；等 K-01 完成 |

### 不要派（已占用 / 冻结）
- **剑狱线**：Codex 正在做（`docs/29-剑狱发售级质量基准.md`）；不要碰 `dungeon*`、`dungeon.html` 及其素材/脚本。
- **后山秘境/风回原/心渊/烬灯**：已冻结；不要改页面、素材、脚本（用户已明确停风回原）。
- **发布/部署/密钥**：仅 lead 做（`publish.sh`、`.publish-token`、keystore）。

---

## 2. 第一波任务卡（复制给对应助手）

### C-01 · 守剑人 + 守台老人 三幕因果链 ×2 → `src/data_ledger_ext.js`
- 先读：`COLLAB_BRIEF` §5（T-01 细则，**全部硬性要求都适用**）、`src/data_ledger.js` 的 `lg_night_open` 与 `night` 回响、`data_people.js` 的 `nvzi`/`laozu`、`data_mind.js` 里 `nvzi`/`laozu` 的心事（别撞桥段）、`docs/naming-consistency.md`。
- 写：`src/data_ledger_ext.js`（现有 stub，helper `y/nm/next` 已备好）。两条新链：
  - 守剑人 `nvzi`（剑冢）：建议 chain `swordkeep`；`scenes` 含 `sword`（可加 `map`/`forest`）。
  - 守台老人 `laozu`（渡劫台）：建议 chain `taikeep`；`scenes` 含 `tribulation`（可加 `map`）。
- 硬性：每条链 = 开头卡（`lg_<chain>_open`，once/sig，3 选项，至少 1 个真实代价、1 个"不按期待来"、拒绝有代价、`ledger:1` 标在记账选项、`ledgerAdd` 记账）+ 两次回响（第一幕 3 选项，≥2 个 `ledgerSettle + next`，1 个可"再欠着/换还法"；第二幕 ≥2 选项都 `ledgerSettle` 收束，不再 `next`）。数值：好感 +8~18 / −5~−6，功德 +6~12，灵石 ±2~4，寿元上限 +1 极少；`log` 用 deed/omen/bond/grudge，第三参传 who。
- 不要：改 `data_ledger.js`；新增 NPC/物品/系统字段；重名（先 grep `chain:` 与 `lg_`；已有链：lend、med、night、save、grudge、swordlend、herbhelp、jiangdan、coal、rub、boy、tea）。
- 自检：`node --check src/data_ledger_ext.js`；写临时脚本（放 `%TEMP%` 或仓库外，不提交）参照 `scripts/check-chain.mjs`，验证开头卡 → 两幕 → 清账 + 三个选项分支；`node scripts/sim-events.mjs 40`。
- 交付：`src/data_ledger_ext.js` + `docs/handoff/REPORT_C-01.md`。可先交守剑人一条标"第一版待反馈"。

### C-02 · 沈三 + 白棠 新主题三幕链 ×2 → `src/data_ledger_ext2.js`
- 与 C-01 完全同规范；写 `src/data_ledger_ext2.js`（helper 已备好、已由 `life.js` 合并，写入即生效）。
- 注意：已有 `lend`（沈三 借粮）、`swordlend`（白棠 借剑）——本卡两条链**必须换新主题**，别重复"借—还"；建议链名 `shenkeep` / `baitangtrial` 等（自拟，小写、先 grep）。场景：沈三常在外门/舆图（`map`/`plaza`/`gate`），白棠在剑冢/舆图（`sword`/`map`）。
- 数值、去 AI 味、自检、交付同 C-01（报告 `REPORT_C-02.md`）。

### C-03 · 青梧 + 小满 新主题三幕链 ×2 → `src/data_ledger_ext3.js`
- 同规范；写 `src/data_ledger_ext3.js`（已接线）。
- 已有 `herbhelp`（青梧 采药）、`save`（小满 存坛）——换新主题（青梧：溪边/一句话/捎东西/等人；小满：扫阶/识字/灯/一件小东西）。链名自拟（先 grep）。`scenes`：青梧含 `forest` 或 `map`；小满含 `map`/`plaza`/`gate`。
- 报告 `REPORT_C-03.md`。

### E-01 · 事件卡 +40~60 张 → `src/data_act2.js`
- 读：`src/data_act2.js` 全文（照着 `a2_night_watch` 等结构写）、`COLLAB_BRIEF` §7、`docs/13-game-design.md`、`docs/release-grade-deep-dive.md` §6.2。
- 写：在 `src/data_act2.js` 的 `ACT2` 数组尾部追加新卡（`id: 'a2_ext_<slug>'`，全库唯一）；`once: true`；`scenes` 限定在 `gate|plaza|map|library|alchemy|sword|realm|forest|tribulation`；`ageMin/ageMax` 合理（第二幕主区间 26–52，可少量 20–60）；`kicker` 形如 `第二幕 · 夜巡`；`title` ≤8 字；`body` 70–120 字；`opts` 2–3 个，每个有 `res` 与 `fx`。
- 硬性：每张卡必须有**代价/取舍**（`spend(s,1)`、灵石、好感−、业力+、或失去机会）；数值克制（功德 ≤8、悟 ≤2、业力 ±1、灵石 ±2~4）；只用现有 import（`ensure/spend/spendLingshi/gainMerit/addLingshi`；需要时可在文件顶部追加 `addFavor` 等 `life.js` 已有导出，不改别处）；`log` 用已有四类；`mark(s,'a2_ext_...')` 按需；不新增 NPC/物品/系统字段；不要和已有 a2_ 卡及 `data_early/mid/chain` 桥段重复。
- 分布建议：山门日常 10、游历见闻 12、宗门琐事 10、人情/外门 8、魔道 6、三途专属（丹/符/阵各 2–3）8；每 10 张先自查一次去 AI 味。
- 自检：`node --check src/data_act2.js`；`node scripts/sim-events.mjs 40`；临时脚本校验 id 唯一、必填字段齐全、无新增字段名；报告 `REPORT_E-01.md` 列张数/分布/自检输出。

### M-01 · 心事 +36 条（54→90）→ `src/data_mind.js`
- 读：`src/data_mind.js` 文件头字段说明 + 现有条目、`src/data_people.js`（npc id 与性格）、`src/scenes.js` 里的 `mindDo(...)` 调用点（确认可用 need key）、`data_items.js`（如需 cost/item）。
- 写：向 `MINDS` 数组尾部追加 ≥36 条（`id: 'mx_<slug>'`，唯一）；`npc` 用现有 people id（`chen/shen/nvzi/laozu/xiao/fu/baitang/jiangyi/peiqi/zhao/qingwu/lv_02/elder_03/lv_04/w_01/w_03..w_15`）或 `null`（自己）；字段用现有：`title/say/call/need/cost/pay/keepsake/due/hint/when/scene/chain/step/after/weight/party`。
- 硬性：`need` 的 key 只能用已支持：`visit_gate|visit_map|visit_plaza|visit_library|visit_alchemy|visit_sword|visit_realm|visit_tribulation|visit_forest|copy|herb|brew|craft_fu|battle`（`n` 合理 1–3）；`pay` 数值克制（`bond` 1–3、`merit` 5–10、`karma` ±1、item 用现有物品 id；`log` 一句人话）；`scene` 只写 8 场景之一或省略（省略=自浮；要轮转覆盖 8 场景：gate/plaza/library/alchemy/sword/realm/tribulation/forest，map 至少 6 条）；`due` 5–12；`weight` 3–9；不要与现有 54 条标题/桥段/人物关系重复；不要 `chain` 撞现有链（`qingwu_*`、`chen_*` 等已有，先 grep `id:` 与 `title:`）。
- 自检：`node --check src/data_mind.js`；临时脚本统计：条数、scene 分布、need key 合法、id 唯一、weight 区间、与旧条目 title 去重；`node scripts/sim-events.mjs 40`；报告 `REPORT_M-01.md` 贴统计表。

### N-01 · 人物文本补写 6 人 → `src/data_people.js`
- 对象（只改这 6 个词条，键名/art/role/scene/like/hate 不要动）：`nvzi` 那个女子（剑冢 · 守剑人）、`laozu` 守台老人（渡劫台）、`zhao` 赵阈（内门）、`lv_02` 沈红绡（江湖客）、`w_08` 哑剑客、`w_03` 山脚阿婆（茶婆）。
- 写：把每人 `intro`（一句话）、`bio`（5 段，`at`: 0/15/35/60/85，亲疏解锁）、`traits`、`lines`（0..4 各档闲聊）、`gift`（like/ok/hate 反馈）、`invite`（need/accept/refuse）、`join`、`combat` 写丰满（每人新增/改写约 300–600 字），与 `data_mind.js`/`data_ledger*.js` 里该人物桥段一致、不抢别人的戏；「哑剑客」不能说话——文字要符合设定（手写、动作、眼神）。
- 硬性：保持导出结构/字段名/键不变；所有 `lines` 0..4 档齐全；不新增人物、不改其它 23 人；去 AI 味；人名/称谓按 `docs/naming-consistency.md`（守剑人/守台老人/赵阈/沈红绡/哑剑客/山脚阿婆，不要写"守门人"）。
- 自检：`node --check src/data_people.js`；临时脚本检查 6 人字段齐全、`bio` 5 段、`lines` 5 档、key 未变；报告 `REPORT_N-01.md` 附逐人改动摘要。

### S-01 · 结局判词 / 章节转场 / 对头卡文本 → `src/data_fate.js` + `src/data_chapters.js`
- 读：`src/data_fate.js`（`ENDINGS` 的 `name/verdict`、`FATE_ACTS`、`fateVerdict` 等）、`src/data_chapters.js`（`CHAPTERS` 四章、`RIVAL_DEF`、`RIVAL_CARDS`、`CHAPTER_CARDS`、`chapterLine`）、`docs/release-grade-deep-dive.md` §6.3 结局设计、§6.2 质量清单。
- 写：在不改键、不改函数签名/逻辑的前提下：① `ENDINGS` 每个结局的 `name` 与 `verdict` 重写得更有层次（7 类 → 文案上做出 8–12 类的"命数感"，不新增 key；若确认某结局 verdict 过于单薄可重写）；② `FATE_ACTS`/`FATE_ACTS` 各幕名与文案；③ `CHAPTERS` 四章名/引言/目标句、`chapterLine` 转场句；④ `RIVAL_CARDS`、`CHAPTER_CARDS` 的文本质量打磨（标题/正文/选项，不改 id/once/scenes/年龄/效果）。
- 硬性：导出名与键不增不减；`verdict` 接收参数签名不变（`(f)=>string` 等按现有）；不改 `scenes.js`/`life.js` 的判定；不与 `data_mind`/`data_ledger` 已写的桥段矛盾；去 AI 味（不写"命运/齿轮/仿佛/宿命"堆砌；判词要短、有画面）；单条 verdict ≤ 60 字左右。
- 自检：`node --check src/data_fate.js src/data_chapters.js`；临时脚本遍历 `ENDINGS` 调 `verdict`（传最小 fake/真实结构）确认不抛错、返回非空字符串；大纲：`RIVAL_CARDS`/`CHAPTER_CARDS` id 数量不变；报告 `REPORT_S-01.md` 附前后对照。

### A-01 · 数值/触达审计（只报不改）→ `docs/handoff/REPORT_A-01.md`
- 任务：克隆后先跑通 `scripts/sim-events.mjs 40`、`scripts/sim-story.mjs`、`scripts/sim-life.mjs`、`scripts/density-report.mjs`、`scripts/audit-story.mjs` 等（看 `package.json`/脚本头确认用法；跑不动的在报告里写清原因）；能自写模拟的话，跑 ≥300 世，统计：各事件池触达率/重复率、账本链触发与两幕到达率、心事/人物触达、结局分布、首小时（前 60 分钟/前 30 年）事件密度与节奏、数值曲线（道行/寿元/战力/业力）。
- 输出：只写 `REPORT_A-01.md`：① 跑了什么（命令+环境）② 关键数字表 ③ 问题清单（按严重度，带 file:line/数据）④ 建议的 5–10 个改动点（不改代码）。**不改任何源码/数据**。
- 提示：目标参照 `docs/release-grade-deep-dive.md` §6.1（文本 25–35 万、事件 450–550、链 9–12、结局 10–12、首轮 5–8h 等）。

### A-02 · 文本/命名/AI 味审计（只报不改）→ `docs/handoff/REPORT_A-02.md`
- 通读 `src/data_*.js` 的主要叙事文件（early/mid/chain/chain2/ledger/mind/people/chapters/fate/act2/road/way/origin/spirit/trial/dark…，按优先级读，不用逐字 10 万字）＋ `docs/naming-consistency.md`＋ `docs/ART_DIRECTION.md`。
- 输出：Top 20–30 问题，每条 = `file:line` + 原文摘录（≤30 字）+ 问题类型（AI 味/重复/称呼错/事实矛盾/视角/节奏/错别字）+ 建议改法（1 句）；另列：高频套话 Top 10、称呼不一致清单、与 `naming-consistency.md` 的偏差、可删/可并的弱卡清单。**不改源码**。
- 方法与尺度：参照 `COLLAB_BRIEF` §7；不要用"我看整体不错"式结论；要有可核对的行号。

### P-01 · 发售版 README + 产品叙事 → `README.md`（可另附 `docs/packaging/P-01-product-truth.md` 作为依据）
- 读：`docs/release-grade-deep-dive.md` §7.1（产品叙事三件套）、§8（发行包装）、`GAME_RELEASE_OPTIMIZATION.md` §3.1、线上试玩页与现有 `README.md`。
- 写 `README.md`（英文/中文？以中文为主，可附英文 Abstract 一段）：一句话钩子、三分钟讲清（是什么/怎么玩/为什么值得玩）、核心特色 5–6 条（只写**现在真实存在**的：事件卡、命簿、因果账本、三途、渡劫、后山秘境五景、后山见闻、心事/人物、图鉴、多周目；不写"已完成 25 万字"等未达目标）、如何开始（线上地址 + 本地 dev 命令，标注仅开发者用）、操作、技术结构（2D 账本 + three.js 纯代码场景 + 存档 `lingxu.save.v1`）、路线与现状（诚实：Demo/EA 计划，不夸）、致谢/授权（不写未确认的许可）、联系方式占位。
- 硬性：不虚构（数字用实际可查的，如"十万字级/百张级"并注明口径）；不写未实现功能；保留必要品牌调性（残卷/因果/山风）；结构清晰、可作 Steam 页与媒体包底稿。
- 自检：对照 `docs/` 与 `src/` 核对每个数字/功能；报告 `REPORT_P-01.md` 列「宣称→依据」对照表与删掉的夸大句。

### P-02 · Steam 商店页文案 → `docs/packaging/P-02-steam-page.md`
- 交付：① 短描述（≤300 字符，中/英各一版）② 长描述（含钩子/世界/玩法四段/特色/路线/EA 或正式版说明）③ 标签 15–20 个 ④ "特色"五条（每条 ≤20 字 + 一行展开）⑤ FAQ 8–12 条（含 AI 辅助披露口径、平台/配置、时长、存档、是否含微交易=无、语言）⑥ 系统需求（最小/推荐；基于 Chromium/Electron 与现有资源体积，标注为暂定）⑦ 版本/定价策略占位（与 P-05 对齐，可写区间）。
- 硬性：真实可兑现；不写"开放世界/联机/多语言"；不抄竞品原句；中文文案按 §7 去 AI 味；英文版自然、不要机翻味；涉及 AI 生成美术/配音处如实披露（与 P-04 口径一致，先写"部分美术与语音为 AI 辅助生成"的事实表述，最终口径见 P-04/lead）。
- 自检：字符数检查短描述；与 P-01 的宣称一致；报告 `REPORT_P-02.md`。

### P-03 · 预告片分镜 + 截图/胶囊素材清单 → `docs/packaging/P-03-trailer-storyboard.md`
- 读：`docs/ART_DIRECTION.md`、`docs/review/`（不在 clone；可看线上试玩/文案描述）、`GAME_RELEASE_OPTIMIZATION.md` §3.1、deep-dive §7.1/§8。
- 交付：① 60–90 秒预告片分镜表（时间码/画面/字幕/音效/节奏/来源注明：现有 CG、线上实机、2D 账本、后山秘境 3D、剑狱、风回原；**实机画面要标"实机"**，不冒充满屏 CG；无素材的镜头标"需补拍/需新录"）；② 12–16 张商店截图选帧清单（画面内容/亮点/需补拍项，按"首图—玩法—氛围—系统—结局"排序）；③ 胶囊（Header 920×430 / Small 462×174 / Main 1232×706）构图与文案、素材来源（现有 `assets/cg`/`docs` 或新绘）；④ 每个镜头/截图的优先度 P0/P1/P2。
- 硬性：分镜里的素材来源必须真实存在或标"需制作"；不虚构已有素材；字幕短（≤16 字/行）；调性对（残卷/因果/山风/墨青暖金）。
- 自检：与线上实际画面/现有文案对照；报告 `REPORT_P-03.md`（含"缺素材清单"）。

### P-04 · 资产台账 / AI 披露 / 授权 / 隐私 EULA → `docs/packaging/P-04-assets-ai-legal.md`
- 读：`docs/34-asset-inventory.md`、`docs/ART_DIRECTION.md`、`GAME_RELEASE_OPTIMIZATION.md` §7/§8、`scripts`/`package.json` 依赖、`docs/` 里关于美术/音频来源的记录（搜 Meowa、Lux3D、豆包、MiniMax、字体、BGM）。
- 交付：① 资产来源台账（美术：AI 生成工具/批次、3D 资产来源、字体 Noto Serif SC 子集及许可、BGM/音效/旁白来源、代码库依赖及 license 列表）——每项：文件/目录、来源、许可/授权状态、风险、需补的动作（保留凭证/购买正版/替换）；② Steam **AI 生成内容披露** 建议口径（哪些算预生成美术/音频；哪些是运行时 AI——目前无；是否含真人配音/语音克隆，如实写）；③ 第三方依赖与许可清单（three.js MIT、esbuild MIT、Vite MIT、Electron MIT 等，按 package.json 实际列）；④ 隐私/数据说明（本地存档 localStorage、无账号、无服务器收集、无遥测；若 Electron 上线后有更新检查需说明）→ 可并入 EULA/隐私政策要点；⑤ 风险清单（字体/语音克隆/音乐版权/素材二次分发限制）+ 上线前必须做的 5 件事。
- 注意：**不碰 `.publish-token`/keystore**；不要写具体 token；素材路径可以对（不必在此文档泄露密钥）。
- 自检：结论尽量对应仓库中可查证据（file/目录/包名）；报告 `REPORT_P-04.md`。

### P-05 · 竞品 / 定价 / 发行节奏 / 愿望单计划 → `docs/packaging/P-05-market-pricing.md`
- 交付：① 竞品/参照 8–12 个（国产修仙/叙事/多周目/类魂独立，如《鬼谷八荒》《觅长生》《太吾绘卷》《大侠立志传》《逸剑风云决》《活侠传》《暖雪》《黑神话》仅作上限参照等——自行调研，标日期与来源链接）；表格：类型/价格/评价量/预估销量/核心卖点/与灵墟的差异；② 定位与目标用户（谁买/为什么买/同类玩家会拿什么比较）；③ 定价建议（人民币区/美元区、首发折扣、EA vs 正式版、DLC/免费更新策略）；④ 发行节奏：Demo 上线、Steam Next Fest、Devlog/短视频、愿望单目标（deep-dive §10 的 ≥7000 为内部目标）与节点（对齐 §9 90 天路线，但按现状重排）；⑤ KPI 与验证方法（愿望单/试玩转化/首周销量预估三档情景）；⑥ 渠道（Steam；国内 TapTap/4399/移动端是否同步——只提建议）。
- 硬性：数字标来源与日期；不确定用区间+假设；不瞎编"已联系发行商"；结论可执行（每个渠道给"下一步做/不做"）。
- 自检：来源可点；与 P-01/P-02 口径一致；报告 `REPORT_P-05.md`。

### K-01 · 账本 2.0 收尾（代码）→ 4 个文件
- 背景：`assist` 快照里已含 lead 的**未验收**账本 2.0 改动（`git log -1 --stat` 看 `wip(账本2.0)` 之前基线；快照工作树即 WIP）：`src/life.js`（`ledgerMood`/`ledgerOffers`/`ledgerAct`、`tribScore` 业力项、`endingOf` 判词）、`src/scenes.js`（账本行按钮 `data-lg-act`、`panelLedger` 问心行与页脚、`bindLedger` 动作、`panelBio` 问心、渡劫面板问心）、`scenes.html`（`.lg-*` CSS）、`scripts/release-check.mjs`（三项新检查）。已通过 `node --check`、`build-viewer-test`、`release-check`（lead 本地），**未实机点过**。
- 任务：审查 + 修复 + 写 Node 级状态机测试（临时脚本放仓库外，不提交或放 `docs/handoff/` 附在报告里）：
  1. 读改动的 diff 与相关函数（`ledgerAdd/ledgerActive/ledgerLeft/ledgerIsDue/ledgerSettled`、`ledgerMood`、`ledgerOffers`、`ledgerAct`、`ledgerEventFor`、`panelLedger`、`bindLedger`），检查边界：`amount`/`stage`/`due` 越界、`ledger` 为 `{}`、旧档缺字段、`tribScore` 越界/NaN、`endingOf` 判词方向、多账同屏（`?panel=ledger` 的 `data-ledger-jump`）、与 `memory-debts` 兼容。
  2. 用 Node 脚本（`import('./src/life.js')`）构造状态，跑：`ledgerOffers` 各 kind（favor/debt/grudge/pact/barter）选项生成、`ledgerAct` 各 action（pay/repay/settle/snooze/refuse…以代码为准）后的账/业力/道行/好感/寿元变化；到期/过期/拒绝/再欠；`ledgerMood` 在多次结清/赖账后的取值与上限；`tribScore` 业力项变化；`endingOf` 各分支不抛错。
  3. 修掉真实 bug（只改这 4 个文件；若必须改别处，先写进报告说明）；补 `scripts/release-check.mjs` 若缺。
  4. 实机：若你能 `npm i` 且本机有 Chrome/Edge，可 `vite build`+`build-viewer-test` 起本地验证；否则在报告写「未实机」并给 lead 一份「实机验收清单」（点哪里、期望什么）。
- 交付：`git switch -c assistant/k-01`，commit，push（或交 diff + 文件）；`REPORT_K-01.md`：改动说明、测试输出、已知风险、未验证项。
- 注意：**不要**动别人的账本/事件/数据文件；`src/data_ledger*.js` 由 C-01/02/03 负责，别改。

### K-02 · Electron 桌面壳 + 离线打包 → 新 `desktop/` + `scripts/build-desktop.mjs` + `package.json` + `docs/DESKTOP.md`
- 背景：游戏现在是静态站点（`dist/` 由 `vite build` + `scripts/build-viewer-test.mjs` 等产出；线上 Cloudflare Pages）。目标：Win10/11 x64 桌面版，离线可玩，存档留在本机，不暴露 `file://` 权限问题。
- 交付：① `desktop/main.cjs`（或 `.mjs`）：创建 BrowserWindow 加载本地 `dist/index.html`（或自定义 `app://` 协议以兼容 fetch/module，说明选择）；单实例锁；窗口尺寸/全屏/最小化；外链用系统浏览器；禁止新窗口；菜单精简；优雅退出；`app.setPath('userData')` 说明存档位置（localStorage 落在 userData）；② `desktop/preload.cjs`：最小暴露（如版本号/打开存档文件夹），不开 `nodeIntegration`；③ `scripts/build-desktop.mjs`：构建前置检查（`dist/index.html` 存在）+ electron-builder 配置/打包（portable+nsis 二选一或都说明），产物到 `release/`；不复制任何 token/keystore/`art-refs`/`docs/review`；④ `package.json` 加 `devDependencies`（electron/electron-builder，版本锁定）与 scripts（`desktop:dev`/`desktop:build`），不破坏现有 scripts；⑤ `docs/DESKTOP.md`：如何构建、体积预期、存档位置、已知限制（如 WebGL/音频需实测）、与网页版差异、验收清单。
- 硬性：不修改 `src/`、`index.html`、`scenes.html`、`vite.config.js`（除非报告里说明必须且最小）；不提交 `node_modules`/`release/`；不碰 token/keystore；`contextIsolation:true`、`nodeIntegration:false`、`sandbox` 尽量开；不联网检查更新（可选：留开关，默认关）；不绕过任何安全校验（如 `webSecurity:false` 禁止，写明原因）。
- 自检：`node --check desktop/*.cjs scripts/build-desktop.mjs`；若环境能 `npm i` 则实际构建一次（报告贴命令/产物大小/是否能启动）；不能就写清未验证项。报告 `REPORT_K-02.md`。

### 第二波卡片（先不要发；等 lead 在 `LEAD_NOTES.md` 写"解锁"）
- **K-04**（首小时/HUD 精简/可读性）：`src/scenes.js`、`scenes.html`、`src/main.js`、`index.html`；目标：HUD 顶部控件 15+ → 8 以内（更多收纳/合并）、正文 ≥18px 行距 ≥1.7、三档实测 1920×1080 / 1440×900 / 390×844、新手前 10 分钟路线（测灵根→择路→第一笔账→第一个心事→出门）无死路；不改玩法数值；与 K-01 合并后开工。
- **K-05**（存档健壮性）：`src/save-keys.js` + 设置面板（scenes.html/scenes.js 小幅）：多档/自动备份/导出导入/坏档回退；保持 `lingxu.save.v1` 兼容。
- **K-06**（性能/包体）：首屏 ≤3s、总包 ≤400MB、懒加载、清理旧 dist 产物、`publish.sh` 瘦身（需 lead 配合素材）。
- **A-03**（首小时流程审计，实机）：先点线上试玩或看 lead 截图 → 报告首 30 分钟卡点/引导/信息密度。
- **A-04**（发售级差距审计）：对照 deep-dive §6/§10 与现状（可读源码+文档），输出 P0/P1 清单。
- **P-06**（视听清单）：BGM/音效/旁白/字幕一致性与缺口清单（`assets/music`、`voice`、`sfx` 在完整工作区；clone 里可读 `src/bgm.js`、`data_*` 里的旁白文本与 docs）。
- **S-02**（三问/结局扩类，代码）：`src/life.js` `endingOf`/三问 + `src/scenes.js` 结局页，扩到 10–12 类真实可达结局；等 K-01 完成。

---

## 3. 验收与回执（lead 侧）

- 助手交回后，lead 验收：静态门禁（`node --check`、`build-viewer-test`、`release-check`）+ 内容抽检（抽卡/两幕/选项/数值/去 AI 味）+ 实机（CDP 跑流程 + 截图）+ 必要时回执要改的点（写 `docs/handoff/LEAD_NOTES.md`）。
- 通过的合并顺序：内容数据文件（互相独立）→ 账本 2.0（K-01）→ UI/首小时（K-04）→ 其余。合并后统一 `vite build` + `build-viewer-test` + `clean-dist-hashes` + `release-check` + 实机回归 → `publish.sh` → 线上复核。
- 验收不通过 = 退回重写（lead 在 `LEAD_NOTES.md` 写清哪条不过、原句、改法），不直接接第二版。
- 助手不要自行修改验收结论/发布；`LEAD_NOTES.md` 与 `TASKS_MULTI_AGENT.md` 由 lead 维护（除非你的卡是 P-01 改 README）。
