# 《灵墟》全量任务池（BACKLOG · 云端长跑用）

> 2026-12-15 · lead · 配合 `CLOUD_OPS.md` 使用 · 第 1 波卡详情仍在 `TASKS_MULTI_AGENT.md`
> 说明：本页列出**全部**后续任务（第 1 波 + 第 2 波 + 代码线 + P2 后备）。同一轨道按 ID 顺序做；依赖未满足就跳到下一张可做的。交付/自检/红线见 `CLOUD_OPS.md`。
> 目标基线（`docs/release-grade-deep-dive.md` §6.1）：文本 10–11 万 → 25–35 万字；主线 18 → 45–60 节点；账本链 4 → 9–12（现 12+）；事件池 269 → 450–550；心事 54 → 90；人物 28 → 35–40（重点 10–12 人 2000–4000 字）；结局 7 → 10–12；单世 31 卡 → 45–60 卡；首轮 1–3h → 5–8h。

---

## 0. 图例

- **写哪里**：仓库内文件；**交付**统一另放 `out/<ID>/`（完整文件 + `REPORT_<ID>.md`）。
- 状态：`W1` = 第 1 波已发；`W2` = **现在解锁**；`W3` = 等 K-01 合并后解锁；`W4` = 等前置（标注）；`P2` = 后备/长期。
- 新内容一律不新增系统字段/新 NPC/新物品；需要新字段的写进报告「待 lead 定」。

---

## 1. 轨道 C · 账本因果链（每个 ext 一个助手独占）

**通用规范**（C-01 已详述，其余同）：每条链 = 开头卡（`once`，`ledger:1` 记在记账选项，`ledgerAdd`）+ 两次回响（第一幕 3 选项、≥2 个 `ledgerSettle + next`、1 个可「再欠着/换还法」；第二幕 ≥2 个 `ledgerSettle` 收束）；至少 1 个真实代价、1 个不按期待来的结果、拒绝有代价；数值克制（好感 +8~18 / −5~−6、功德 +6~12、灵石 ±2~4、寿元上限 +1 极少）；`log` 用 deed/omen/bond/grudge 且第三参传 who；不重名（先 grep `chain:`/`lg_`；已有链：lend、med、night、save、grudge、swordlend、herbhelp、jiangdan、coal、rub、boy、tea + 第 1 波新增）；不撞 `data_mind.js` 桥段；先交一条链标「第一版待反馈」。
**自检**：`node --check` + 临时链校验（开头→两幕→清账/分支）；`node scripts/sim-events.mjs 40`；报告 `REPORT_C-xx.md`。

| ID | 波 | 人物 / 建议链名 | 写哪里 | 主题提示 | 依赖 |
|---|---|---|---|---|---|
| C-04 | W2 | 赵阈 `zhao`（内门）/ 沈红绡 `lv_02`（江湖客） | `src/data_ledger_ext4.js`（已建/已接线） | 赵阈：师承/名额/替人顶过；沈红绡：江湖旧账/借路/带话 | 无 |
| C-05 | W2 | 绛衣 `jiangyi`（魔道）/ 卖符的人 `fu`（符摊） | `src/data_ledger_ext5.js` | 绛衣已有 `jiangdan`（还丹）→ 换新主题（魔道还情/摊牌）；卖符：符的保修/代画/赊账 | 无 |
| C-06 | W2 | 执法长老 `elder_03` / 师叔 `lv_04` | `src/data_ledger_ext6.js` | 规矩与破例、代师受过、旧案、一纸保书 | 无 |
| C-07 | W2 | 哑剑客 `w_08` / 山脚阿婆 `w_03` | `src/data_ledger_ext7.js` | 哑剑客不能说话（写字/递物/动作）；阿婆：一碗茶/替人留灯/等谁 | 无 |
| C-08 | W2 | 说书人 `w_06` / 盲厨子 `w_09` | `src/data_ledger_ext8.js` | 说书人：故事真假/借你的事编书；盲厨子：听声辨菜/欠一顿饭 | 无 |
| C-09 | W2 | 陈执事 `chen` 第二链 / 青梧 `qingwu` 第二链 | `src/data_ledger_ext9.js` | 陈执事已有 `med`、青梧已有 `herbhelp` + C-03 → 全新主题（不重复任何已有桥段） | 无 |

## 2. 轨道 E · 事件卡

**通用规范**：照 `src/data_act2.js`；结构 `{ id, once:true, scenes, ageMin, ageMax, kicker, title, body, opts:[{t,res,fx}] }`；每卡至少一个真实取舍/代价；数值克制（功德 ≤8、悟 ≤2、业力 ±1、灵石 ±2~4）；`log` 用 deed/omen/bond/grudge；`mark` 可用于一次性 flag；去 AI 味；与已有卡不撞桥段（先 grep 标题/关键词/id）。
**自检**：`node --check`；`node scripts/sim-events.mjs 40`；临时脚本统计条数/id 唯一/前缀/必填字段/scenes 合法（合法值：gate/map/plaza/library/alchemy/sword/realm/forest/tribulation）；报告。

| ID | 波 | 内容 | 写哪里 | id 前缀 | 条数 | 说明 |
|---|---|---|---|---|---|---|
| E-02 | W2 | 第一幕 · 山门/外门日常/少年（16–35 岁） | `src/data_events_ext.js`（`EVENTS_EXT`，已接线） | `a2e_` | +45 | 覆盖 9 个场景；补齐 16–35 岁日常密度（首小时节奏） |
| E-03 | W2 | 游历 / 江湖 / 魔道 / 三途专属（丹/符/阵） | `src/data_events_ext2.js`（`EVENTS_EXT2`） | `a2e2_` | +45 | 每个场景 4–6 张；三途场景 `alchemy`/`library` 与魔道线兼顾 |
| E-04 | W2 | 第三幕 · 渡劫前/暮年/回响型 | `src/data_events_ext3.js`（`EVENTS_EXT3`） | `a2e3_` | +30 | 40–80 岁；回望类/交代后事/旧账上门；`tribulation`、`realm`、`map` 多 |
| E-05 | W2 | 事件池质量/去重审计（只报不改） | `docs/handoff/REPORT_E-05.md` | — | — | 全事件池（含 EARLY/MID/CHAIN/…/ext）按主题聚类找重复/撞车/低质/数值超标/年龄/场景失衡；给可执行合并去重表 |

## 3. 轨道 M · 心事

**通用规范**：照 `src/data_mind.js` 字段（`id/npc/title/say/need/cost/pay/keepsake/due/hint/when/scene/chain/step/after/weight/party`）；`need.key` 只可用 `visit_gate|visit_map|visit_plaza|visit_library|visit_alchemy|visit_sword|visit_realm|visit_tribulation|visit_forest|copy|herb|brew|craft_fu|battle`；不撞已有 57 条桥段；`pay` 克制；有「做 / 不做 / 忘」的余地；ID 前缀按表；`due` 默认 6–12。
**自检**：`node --check` + 临时统计（条数/场景分布/id 唯一/need key 合法/npc 存在）；`node scripts/sim-events.mjs 40`；报告。

| ID | 波 | 内容 | 写哪里 | id 前缀 | 条数 |
|---|---|---|---|---|---|
| M-02 | W2 | 第二/三幕 · 高级/长线/链式心事（`after` 二段；40 岁后；带旧账/代价） | `src/data_mind_ext.js`（`MINDS_EXT`，已接线） | `mx_` | +24 |
| M-03 | W2 | 人物专属心事补全（未充分覆盖人物：`fu`/`zhao`/`lv_02`/`elder_03`/`lv_04`/`w_01`/`w_04`/`w_05`/`w_06`/`w_07`/`w_08`/`w_09`/`w_10`/`w_11`/`w_12`/`w_13`/`w_14`/`w_15` 等，按现状分布补） | `src/data_mind_ext2.js`（`MINDS_EXT2`） | `mx2_` | +18 |

> 第 1 波 M-01（`data_mind.js` 追加 +36，54→90）仍有效；M-02/M-03 为在其之上的第二/三幕与补全。三者合计目标 ≥110 条（>90 已达标）。

## 4. 轨道 N · 人物文本（`src/data_people.js` · **串行**）

**通用规范**：只改分配到的词条：`intro`、`bio`（5 段，`at` 0/15/35/60/85）、`traits`、`lines`（0..4 五档）、`gift`（like/ok/hate）、`invite`、`join`、`combat`；不改键名/art/role/scene/like/hate；不新增人物；与 `data_mind.js`/`data_ledger*.js` 桥段一致、不抢戏；哑剑客不能说话；称谓按 `docs/naming-consistency.md`；每人新增/改写 300–600 字；去 AI 味。
**串行规则**：同一时间只派一个 N 卡；一人可连续做 N-02→N-05。**自检**：`node --check` + 临时脚本（字段齐全、bio 5 段、lines 5 档、key 未变）；报告附逐人摘要。

| ID | 波 | 对象 | 词条数 | 说明 |
|---|---|---|---|---|
| N-02 | W2 | 陈执事 `chen`、沈三 `shen`、卖符的人 `fu`、绛衣 `jiangyi` | 4 | 重点人物加深：把「账」写进日常台词/赠礼/邀约/战斗语音 |
| N-03 | W2 | 小满 `xiao`、裴七 `peiqi`、白棠 `baitang`、青梧 `qingwu` | 4 | 同上；小满/裴七注意已写桥段（`lg_save_xiao`、`lg_night_*`）|
| N-04 | W2 | 执法长老 `elder_03`、师叔 `lv_04`、小弟子 `w_01`、农妇 `w_04`、落魄散修 `w_05`、说书人 `w_06`、魔道女子 `w_07` | 7 | 补厚度（非重点人物提到「能记住」级别） |
| N-05 | W2 | 盲厨子 `w_09`、小童 `w_10`、妖修少年 `w_11`、游方老道 `w_12`、商队女子 `w_13`、面具客 `w_14`、游方僧 `w_15` | 7 | 同上；N-04 完成后再做 |

> 第 1 波 N-01 覆盖 `nvzi`/`laozu`/`zhao`/`lv_02`/`w_08`/`w_03`。N 轨全部完成后：28 人全部加深（覆盖 6+4+4+7+7=28）。

## 5. 轨道 S · 叙事设计与文本

| ID | 波 | 内容 | 交付 | 要点 |
|---|---|---|---|---|
| S-02 | W2 | **主线 2.0 结构设计**：四章 18 节点 → 45–60 节点 | `docs/lore/main-quest-2.md`（新建） | 每章 10–15 节点：节点名/触发/地点/冲突/代价/分支/回响；与现有 `CHAPTERS`/`STORY`/`GOALS`/`FATE_ACTS` 对齐；关键节点标 `code: 需接线` |
| S-03 | W2 | **世界设定 / 年表 / 称谓与禁忌** | `docs/lore/world-bible-2.md`（新建） | 山门—内门—山底—井口—后山—剑冢—渡劫台 的地理/势力/规矩/禁忌/年表（对齐 `data_*.js` 与 `naming-consistency.md`）；给后续写手的「事实表」 |
| S-04 | W2 | **结局 10–12 类设计**（现 7 类 → 10–12） | `docs/lore/endings-2.md`（新建） | 每类：名/判定条件（`endingOf` 变量）/3 条判词样例/达成路径/与账本/三问/结局画面；给 K-07 的接入字段建议（不写代码） |
| S-05 | W2 | **主线 2.0 扩写文本 · 第一批**（山门—内门—山底，+12–18 节点卡文本） | `docs/lore/main-quest-2-cards.md`（新建） | 按 S-02 方案写可直接转成 STORY/CHAPTER_CARDS 的卡：id/标题/正文/选项/效果建议/触发；由 K-08 接入 |
| P2 | W4 | 第二批主线卡 / 支线清单 / 传承与多周目叙事 | `docs/lore/*` | 待 S-02/S-05 反馈与 K-08 接入后 |

> S-01（第 1 波）是现有 `data_fate.js`/`data_chapters.js` 的文本打磨；S-02~S-05 是**扩量设计**，不写代码。K-07 接入结局、K-08 接入主线。

## 6. 轨道 A · 独立审计（只报不改，报告 `docs/handoff/REPORT_A-xx.md`）

| ID | 波 | 审计对象 | 关键产出 |
|---|---|---|---|
| A-01 | W1 | 数值/触达（300 世模拟、事件/账本/心事/结局覆盖、首小时、数值曲线） | 数字表 + 问题清单 + 5–10 个改动点 |
| A-02 | W1 | 文本/命名/AI 味（file:line + 改写建议） | 逐条清单（按严重度） |
| A-03 | W2 | 首小时/新手流程实机（用线上 `https://xiuxian1-a10.pages.dev`；不能开网页就用 lead 的 `docs/screens/2026-12-15/` 截图 + 源码推演） | 前 60 分钟脚本对照、卡点/困惑点、P0/P1 清单 |
| A-04 | W2 | 发售级差距审计（对照 deep-dive §6.1/§10 目标） | 差距表（已做/未做/估计工作量/优先级） |
| A-05 | W2 | 因果链 / 账本 2.0 专项（12+ 条链的桥段撞车、长度/密度、结算感；账本 2.0 六机制覆盖） | 链清单 + 重复表 + 缺口 |
| A-06 | W2 | 人物 / 心事 / 关系网一致性（28 人、PEOPLE、pair、minds、ledger 桥段互相矛盾/漏接） | 一致性矩阵 + 冲突清单 |
| A-07 | W2 | 数值/经济审计（功德/悟/业力/灵石/寿元的来源与消耗、通胀、最优策略） | 曲线 + 失衡点 + 建议参数 |
| A-08 | W2 | 多周目 / 结局覆盖 / 传承（三问+结局可达性、存档字段、重复游玩动力） | 覆盖表 + 死路清单 |
| A-09 | W2 | 存档/回归/故障演练（坏档/迁移/兼容/旧档；`save-keys.js` + `life.ensure`） | 故障矩阵 + 复现步骤 |
| A-10 | W2 | 可读性 / 触控 / 无障碍 / 键位（正文/对比/字号/移动 390×844/键盘可达/提示） | 检查表 + P0/P1 |

## 7. 轨道 P · 包装与发行

| ID | 波 | 内容 | 交付 | 要点 |
|---|---|---|---|---|
| P-06 | W2 | 视听清单：BGM/音效/旁白/字幕一致性与授权 | `docs/packaging/P-06-audio-voice.md` | 现有音频盘点、缺口、授权/来源、旁白与字幕规范 |
| P-07 | W2 | 社媒/Devlog/内容日历/愿望单增长计划 | `docs/packaging/P-07-social-devlog.md` | 12 周内容日历、5 条 Devlog 选题、平台策略（B站/小黑盒/微博/Reddit/Discord…）、可复制文案模板 |
| P-08 | W2 | 媒体包 / 评测指南 / 创作者邮件模板 | `docs/packaging/P-08-press-kit.md` | 事实表、卖点、FAQ、联系模板、素材清单、禁令（勿夸大/勿称实机未做） |
| P-09 | W2 | 上线 runbook / 发布检查清单 / 回滚预案 | `docs/packaging/P-09-launch-runbook.md` | 发布前 7 天/1 天/当天/后 7 天检查项；回滚与热修流程；Steam 页与 demo 检查 |
| P-10 | W2 | 社区运营与活动方案（Next Fest / 试玩招募 / 反馈收集） | `docs/packaging/P-10-community.md` | 试玩表单、反馈分类、KPI、活动排期 |
| P-11 | W2 | 商店素材文案：截图配文、capsule 短句、成就名、标签 | `docs/packaging/P-11-store-copy.md` | 与 P-02 一致；每张截图一句；10–15 个成就名+描述；不夸大 |
| P-12 | W2 | 预告片分镜落实：字幕/旁白稿/镜头时间表（接 P-03） | `docs/packaging/P-12-trailer-script.md` | 60–90s；逐镜：画面/字幕/旁白/音效/时长；标「实机/立绘/过场」 |
| P-13 | W2 | 术语表 / 命名规范更新 / 中英对照（供 Steam 英文页用） | `docs/packaging/P-13-glossary.md` | 专名表（灵墟/一世的账本/后山秘境/心渊/剑狱/烬灯/渡劫…）、禁用译法、UI 文本表 |
| P-14 | W2 | 全站 UI/文案校对（错别字、标点、语气、前后不一致；只报+给替换表） | `docs/handoff/REPORT_P-14.md` | 按文件/位置逐条；不改源码；重要项标 P0 |
| P2 | W4 | Steam 页面最终稿 / 多语言页 / 发行合同与法务清单 / 实体周边 | `docs/packaging/*` | 等 P 轨反馈与定档后 |

## 8. 轨道 K · 代码线

> K-01/K-02 已在第 1 波。其余按依赖解锁；同改 `src/scenes.js` 的卡要排队（K-04 → K-05 → K-07 → K-09 → K-10 → K-11 → K-12 → K-13）。**K-04 之前不要动 `scenes.js`**（K-01 先合）。
> 所有 K 卡：`node --check`；`git diff` 只含你负责的文件；交付 `out/<ID>/` 完整文件 + `REPORT_<ID>.md`；不能跑构建/实机（clone 无 dist/素材），实机由 lead 做；卡里若写「与 lead 配对」则先出方案+代码，lead 在工作区验证。

| ID | 波 | 内容 | 写哪里 | 依赖 | 验收要点 |
|---|---|---|---|---|---|
| K-01 | W1 | 账本 2.0 收尾：审查 WIP（`wip(账本2.0)`）+ Node 状态机测试 + 修 bug | `src/life.js`、`src/scenes.js`、`scenes.html`、`scripts/release-check.mjs` | 无 | 六机制可用（还/抵/赖/转/替还/以物抵）；`node --check`；自写 Node 测试（`out/K-01/test.mjs`）覆盖 `ledgerMood/ledgerOffers/ledgerAct` 全分支；`sim-events`、`check-chain` 仍过；报告列 WIP 已知问题与修复 |
| K-02 | W1 | Electron 桌面壳 + 离线打包脚本 | 新 `desktop/`、`scripts/build-desktop.mjs`、`package.json`、`docs/DESKTOP.md` | 无 | 不引 Electron 进运行时依赖；`npm run` 用法文档；离线可玩（相对路径/文件协议/存档路径）；`out/K-02/` 交付 |
| K-03 | W2 | **内容校验工具** `scripts/validate-content.mjs` + `docs/handoff/VALIDATE.md` | 新建 `scripts/validate-content.mjs`；`docs/handoff/VALIDATE.md` | 无 | 用 Node 直接 import `src/life.js`/各 data 文件；校验：EVENTS/MINDS/LEDGER 链/PEOPLE 的 id 唯一、必填字段、scenes 合法、need key 合法、npc 存在、数值阈值、链闭合（open→2 回响→settle）、id 前缀；`--json` 可选；全绿退出码 0；报告附真实输出。**这是后续所有内容卡的统一自检工具** |
| K-04 | W3 | 首小时 + HUD 精简（15+→8）+ 正文可读性（18px/行距 1.7/三档实测）+ 引导 | `src/scenes.js`、`scenes.html`、`src/main.js`、`index.html` | K-01 合并 | 首屏 60 秒内可完成第一次因果记忆点；HUD 按钮 ≤8；字号/对比/换行；不改数据语义；`node --check`；lead 实机验收 |
| K-05 | W3 | 存档健壮性：多档存档 / 自动备份 / 导出导入 / 坏档恢复 | `src/save-keys.js`、`src/scenes.js`、`scenes.html`、`src/main.js` | K-01、K-04 | 旧档迁移不丢；`lingxu.save.v1` 兼容；导出/导入 JSON；破坏测试通过 |
| K-06 | W3 | 性能与包体：首屏 ≤3s、总包 ≤400MB、懒加载、清旧产物、dist 瘦身 | `vite.config.js`、`scripts/`、`index.html`、`src/main.js` | **与 lead 配对**（需完整工作区素材/dist） | 方案 + 可合入 patch；lead 跑体积/首屏/加载实测；列前后对比 |
| K-07 | W4 | 结局/三问扩类代码：按 S-04 方案落地 10–12 类结局 | `src/life.js`（`endingOf`/三问）、`src/scenes.js` 结局页 | K-01、S-04 | 不改旧存档语义；所有结局可达（写 Node 枚举测试）；`sim-story` 覆盖；报告列判定表 |
| K-08 | W4 | 内容扩容接线 / 主线 2.0 接入：按 S-05 卡文本接进 `data_chapters.js`/`data_goals.js`/`STORY` | `src/data_chapters.js`、`src/life.js`、`src/scenes.js`（按需） | K-01、S-05、S-02 | 节点 18→≥30（第一批）；旧档能续；`sim-story` + `check-chain`；lead 实机 |
| K-09 | W4 | 多周目 / 传承 / 前世账 2.0 | `src/life.js`、`src/scenes.js`、`src/data_ledger.js` | K-01 | 前世账可读、跨世影响可见；不破坏现有多周目字段；Node 测试 |
| K-10 | W4 | 移动端 / 触控 / 窄屏布局（390×844 实测项清单 + 修） | `scenes.html`、`src/scenes.js`、`src/pano.js`、`src/petal/main.js`（只读参考除 scenes） | K-04 | 390/768/1024/1440/1920 断点；触控目标 ≥40px；无横向滚动 |
| K-11 | W4 | 无障碍 / 设置 / 键位：字号档、减少动效、对比、键位重绑、读屏语义 | `scenes.html`、`src/scenes.js`、`src/main.js`、`index.html` | K-04 | 设置持久化；键盘可达全流程；对照组可切换 |
| K-12 | W4 | 音频系统：BGM 切换/音量/静音/字幕/旁白管理（`src/bgm.js`） | `src/bgm.js`、`src/scenes.js`、`src/main.js`、`scenes.html` | K-04 | 设置项持久化；自动播放策略；不卡主线程；lead 实机 |
| K-13 | W4 | 新手引导 / 教程：首 10 分钟步骤、提示、卡片（取代旧 guide 逻辑） | `src/scenes.js`、`scenes.html`、`src/main.js`、`index.html` | K-04 | 可跳过/重看；不阻塞主流程；lead 实机走查 |
| K-14 | W4 | Steam 集成与成就 / 云存档适配（桌面壳 + 可选本地 fallback） | 新 `desktop/steam*`、`scripts/`、`DESKTOP.md` | K-02 | 无 Steam 时优雅降级；成就清单来自 P-11；离线可用 |
| K-15 | W4 | 错误捕获 / 诊断面板 / 本地日志导出 | `src/main.js`、`src/scenes.js`、`scenes.html`、新 `src/diag.js` | K-02 | 捕获 unhandledrejection/error；设置里导出日志；不改数据；lead 实机 |

> K-16（可选，P2）：发布脚本再工程（增量发布/回滚/灰度）；由 lead 按需定义。

---

## 9. 当前解锁与建议派单（2026-12-15 16:20 · W3 已发布）

> **2026-12-15 晚更新**：W3 之后（W4→发售）的路线与任务池见 `docs/handoff/ROADMAP_W4_RELEASE.md`；本清单保留为历史派单与后备池。

- **W1/W2 已交付并合入**（`be83722`；K-01 上线 `7947bab`）：C-01~C-09、E-01~E-05、M-01~M-03、N-01~N-05、S-01~S-05、A-01~A-10、P-01~P-14、K-01~K-03。
- **W3 现在可发**（45 张；**详情/数量/依赖/验收全部见 `TASKS_WAVE3.md`**）：C-10~C-15、E-06~E-09、M-04~M-05、N-06~N-08、S-06~S-10、A-11~A-15、P-15~P-19、K-01R + K-04~K-17。
  - W3 新增文件已建好并接线：`src/data_ledger_ext10..15.js`、`src/data_events_ext4..7.js`、`src/data_mind_ext3/4.js`、`src/data_people_ext.js`、`src/data_people_ext2.js`。
  - 32 张互不依赖可立即发；其余等前置/等 K 轨合并（见 `TASKS_WAVE3.md` §7）。
- **不派**：剑狱线（Codex）、冻结页面/素材、发布/密钥；K-06/K-16 与 lead 配对。
- **给用户的派单建议**：8–12 个助手按 `TASKS_WAVE3.md` §7 分串；先交样板；交付走 `deliver/<ID>` 分支；每日一次检查。

## 10. 验收标准速查（lead 用）

- 内容：条数足、id 唯一且前缀对、必填字段齐、scenes/need/people 合法、数值在阈值内、无撞车、去 AI 味、有具体物/代价/不按期待来；`node --check` + `validate-content` 全绿。
- 设计/包装：结构完整、可执行（谁在什么时候拿它做什么）、与现项目事实一致（不写没做的东西）、不夸大、有清单/模板可直接用。
- 审计：有命令/数据、按严重度排序、给可执行建议、不改代码。
- 代码：只改负责文件、`node --check`、自测脚本、兼容旧存档、不引入新依赖（除注明）、lead 实机通过。

## 11. P2 后备（W4 之后/空档期可做）

> **2026-12-15 晚更新**：W4 及之后的正式路线见 `docs/handoff/ROADMAP_W4_RELEASE.md`（W4 任务池 §4：内容 10 / 审计 7 / 包装 6 / 代码 8）。本节保留为后备池；与路线图冲突时以路线图为准。

- 主 quest 第二批扩写（S-05 续）；支线/活法分支设计；新结局接入后文本润色。
- 新人物设计（N-05 之后）：仅提案 `docs/lore/new-people.md`，不直接进 `PEOPLE`（需 lead 接线）。
- 数值再平衡第二版（A-07 反馈后）；经济系统压力测试（1000 世）。
- 内容日历/Devlog 二期；Demo 试玩反馈分析；本地化评估（英文页/UI）；Steam 成就美术与集换式卡牌提案。
- `docs/content-audit-v2.md` §11「还差什么」逐项关闭。
