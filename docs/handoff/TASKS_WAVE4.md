# 《灵墟》第 4 波任务包（W4 · 75 张卡 · 发售收口 + 内容冲量）

> 2026-12-15 20:45 · lead · 配套阅读：`START_HERE_CLONE.md`（克隆/交付/红线）、`CLOUD_OPS.md`（每日流程）、`RULINGS_2026-12-15.md`（验收口径与拍板）、`ROADMAP_W4_RELEASE.md`（W4–W8 路线图）、`BACKLOG.md`（全量任务池）、`TASKS_WAVE3.md`（上一波卡面与文风范例）
> 本页是**当前唯一派单表**。W3 的 45 张卡已交付 41 张（缺 K-06/K-14/K-16/K-17，由 lead 本地接手），W3 验收/合入由 lead 做；W4 可立即开工。
> **2026-12-16 21:57 更新：第四轮「80% 收口 + 可玩性大改」派单见 `DISPATCH_W4_ROUND4_80.md`（50 张，G/F/E/S/A/P/L/K 轨；当前唯一派单表）。**
> **2026-12-16 19:10 更新：第三轮派单见 `DISPATCH_W4_ROUND3.md`（F 轨修复 + 未到续派）；二轮回执见 `receipts/R-W4-ROUND2-BATCH.md`。**
> **先看 §0 的「开工前 30 秒」**；只改自己卡里写明的文件；交付走 `deliver/<ID>` 分支（见 `START_HERE_CLONE.md` §8）。
> 基线：远端公开镜像 `Hangee-AI/xiuxian-assist` 的 `main` 最新（含 W1/W2 已合内容、W3 待合内容不在内、W4 全部槽位桩 + 接线 + validator 周砚放行）。开工先：`git clone -b main --depth 1 https://github.com/Hangee-AI/xiuxian-assist.git lingxu`（已有克隆就 `git fetch origin && git reset --hard origin/main`）。

---

## 0. 开工前 30 秒

1. 克隆 → `git switch -c work/<ID>` → 只改你卡里「写哪里」的文件 → `node --check` + `node scripts/validate-content.mjs`（应 `ERROR 0 · WARN 2`）+ 相关 sim → `git add` → commit → push `HEAD:deliver/<ID>`（不要推 `main`）。
2. 每张卡交 **完整可合并文件 + `docs/handoff/REPORT_<ID>.md`**（报告模板见 §8）。
3. 内容卡先交「样板」（1 条链 / 10 张事件 / 4 条心事）标「第一版待反馈」，lead 反馈后再放量。
4. 不跑构建/发布/实机（克隆里没有 dist/素材）；不碰 `dist/`、`assets/`、`public/`、`android-app/`、`.publish-token`、`keystore`、`publish` 脚本；不要 `git push -f`。
5. 同一文件只有一个 owner；N 轨串行；K 轨按 §6 顺序串行；内容卡可并行。
6. 文风/红线见 §1 与 `TASKS_WAVE3.md` §1（去 AI 味、具体物/动作/价钱、不抢桥段、称谓按 `docs/naming-consistency.md`）。

---

## 1. 现状与 W4 目标（为什么是这些卡）

**W3 交付后（内容按已交 41 张计；代码待合）**

| 指标 | W3 前 | W3 后（预计） | W4 后目标 |
|---|---|---|---|
| `EVENTS` 事件池 | 474 | 542 | **≈ 603**（W4 +129：首小时/中段/暮年/场景/回响/情义/奇遇） |
| `MINDS` 心事 | 135 | 171 | **≈ 217**（W4 +82，含 8 新人物与长线/结局前） |
| 账本链（`LEDGER_OPENERS`） | 26 | 32 | **42**（W4 +10：新人物 6 + 旧人二链 2 + 周砚 1 + 阿婆二链 1） |
| `PEOPLE` 人物 | 28 | 36（新增 8） | **44**（W4 再 +8：`elder_su`/`herb_keeper`/`sweeper`/`smith`/`noble_lady`/`red_blade`/`painter`/`night_walker`；另 16 位旧人深化） |
| 主线节点 | 18 | 53 设计 + K-08 接线 | S-11 补到 **60–80** |
| 结局类 | 7 | 12 类 | S-16 再设计 **14 类** |
| 正文规模（src 汉字） | 23.9 万 | ≈ 31.5 万 | **≈ 38–41 万**（W4 内容 +8–9 万） |
| 发售收口 | K-04..K-15 在途 | 待合入 | W4 的 K-18..K-30 + 审计/包装/资产包 |

**W4 原则**（与 `ROADMAP_W4_RELEASE.md` §4 一致）：内容只补「缺口/质量」并做最后一轮冲量（首小时密度、中段厚度、暮年收束、新人物线、旧人深化、回响/奇遇）；主力是**审计 + 代码收口 + 商店/试玩/上线准备**。W4 后不再大面积扩写，只做接入/打磨/验证/包装。

**数量硬指标**：见 §2 每卡「数量」列；少 1 条不算过（除非报告里事先说明并经 lead 同意）。

---

## 2. 任务总表（75 张 · 立即开工 66 + 待依赖 9）

> **立即开工（66）**：C-16..C-25、E-10..E-16、M-06..M-10、N-09..N-16、S-11..S-18、A-16..A-21/A-23/A-24/A-25、P-20..P-29、L-01..L-04、K-19/K-21/K-26/K-27/K-28。
> **待依赖（9）**：A-22、K-18、K-20、K-22、K-23、K-24、K-25、K-29、K-30（依赖见各卡；依赖未到先不打，lead 会另行通知）。

### 2.1 内容线（30 张）

| ID | 轨道 | 写哪里（独占） | 数量/规格 | 依赖 |
|---|---|---|---|---|
| C-16 | 账本链 | `src/data_ledger_ext16.js` | 3 卡链 ×1：宗主 `zongzhu`「拜师 / 传位 / 试心」 | 无 |
| C-17 | 账本链 | `src/data_ledger_ext17.js` | 3 卡链 ×1：守剑婢 `swordmaid`「旧剑 / 守冢 / 拔剑」 | 无 |
| C-18 | 账本链 | `src/data_ledger_ext18.js` | 3 卡链 ×1：内门掌事·红姑 `steward`「差事 / 人情 / 内门」 | 无 |
| C-19 | 账本链 | `src/data_ledger_ext19.js` | 3 卡链 ×1：藏经阁老执事 `lib_clerk`「抄经 / 借书 / 还书」 | 无 |
| C-20 | 账本链 | `src/data_ledger_ext20.js` | 3 卡链 ×1：测灵执事 `measure_elder`「测灵 / 复测 / 改命」 | 无 |
| C-21 | 账本链 | `src/data_ledger_ext21.js` | 3 卡链 ×1：丹婆 `dan_granny`「药圃 / 旧炉 / 一炉丹」 | 无 |
| C-22 | 账本链 | `src/data_ledger_ext22.js` | 3 卡链 ×1：抄书少年 `lib_scribe`「抄书 / 代笔 / 偷书」 | 无 |
| C-23 | 账本链 | `src/data_ledger_ext23.js` | 3 卡链 ×1：守台老人 `laozu` 第二链「台前 / 问心 / 最后一问」（新主题，不重复第一链） | 无 |
| C-24 | 账本链 | `src/data_ledger_ext24.js` | 3 卡链 ×1：周砚 `zhouyan`「同门 / 对手 / 最后一课」（`who:'zhouyan'` 已放行；`zhouyan` 不在 `PEOPLE`，是 `RIVAL_ID`，不要试图加进 `PEOPLE`；账本显示用 `name`，人物跳转已支持） | 无 |
| C-25 | 账本链 | `src/data_ledger_ext25.js` | 3 卡链 ×1：山脚阿婆 `w_03` 第二链「茶摊 / 等人 / 最后一碗」 | 无 |
| E-10 | 事件 | `src/data_events_ext8.js` | +20 张「首小时 / 前三年」补密（16–26 岁；`gate/map/plaza` 为主；每 1–2 年必有卡；不与 E-06 撞） | 读 E-06 |
| E-11 | 事件 | `src/data_events_ext9.js` | +18 张「中段补密」（30–55 岁；`map/plaza/library/alchemy/sword/forest`；旧账/旧人/立身/身份焦虑） | 无 |
| E-12 | 事件 | `src/data_events_ext10.js` | +20 张「暮年 / 渡劫 / 后山」补密（60–80 岁；`map/realm/tribulation/forest`；交代后事/最后一件小事/旧账上门） | 读 E-08 |
| E-13 | 事件 | `src/data_events_ext11.js` | +21 张「场景专供」：藏经阁 / 丹房 / 剑冢 / 渡劫台 / 符山 / 阵眼 / 百宝阁 各 3 张 | 无 |
| E-14 | 事件 | `src/data_events_ext12.js` | +16 张「回响 / 前世账 / 传承」（与 K-09/K-17 回响体系呼应；`once`/跨世记忆类） | 无 |
| E-15 | 事件 | `src/data_events_ext13.js` | +18 张「情义 / 人物关系」（结伴/交心/决裂/送别；与人物/心事呼应） | 无 |
| E-16 | 事件 | `src/data_events_ext14.js` | +16 张「奇遇 / 彩蛋 / 特殊条件」（低位触发、隐藏条件、冷门场景；`when` 可用） | 无 |
| M-06 | 心事 | `src/data_mind_ext5.js` | +16 条：W3 新 8 人（`zongzhu`/`lib_clerk`/`measure_elder`/`dan_granny`/`swordmaid`/`lib_scribe`/`fu_shopgirl`/`steward`）每人 1 条二段线 + 旧人 8 条二段 | 无 |
| M-07 | 心事 | `src/data_mind_ext6.js` | +18 条：重点旧人物（小满/沈三/青梧/白棠/裴七/绛衣/赵阈/陈执事/沈红绡）二 / 三段 | 无 |
| M-08 | 心事 | `src/data_mind_ext7.js` | +16 条：长线 / 跨世 / 传承（`after` 链、前世账、把话留给下一世） | 无 |
| M-09 | 心事 | `src/data_mind_ext8.js` | +16 条：结局前 / 大限前 / 渡劫前（70 岁后、放下 / 托付 / 见最后一面） | 无 |
| M-10 | 心事 | `src/data_mind_ext9.js` | +16 条：三途 / 魔道 / 场景专供（丹/符/阵/歪路；`library`/`alchemy`/`sword`/`fu`/`zhen`/`realm`） | 无 |
| N-09 | 人物 | `src/data_people_over.js` | 深化 3 人：小满 `xiao` / 沈三 `shen` / 绛衣 `jiangyi`（各 `bioExtra` 2 段 + `lines` 2/3/4 + 1 `invite` 或 `combat` 深化） | 无 |
| N-10 | 人物 | `src/data_people_over2.js` | 深化 3 人：卖符的人 `fu` / 赵阈 `zhao` / 陈执事 `chen` | 无 |
| N-11 | 人物 | `src/data_people_over3.js` | 深化 3 人：守剑人 `nvzi` / 守台老人 `laozu` / 沈红绡 `lv_02` | 无 |
| N-12 | 人物 | `src/data_people_over4.js` | 深化 4 人：执法长老 `elder_03` / 师叔 `lv_04` / 哑剑客 `w_08` / 山脚阿婆 `w_03` | 无 |
| N-13 | 人物 | `src/data_people_over5.js` | 深化 4 人：说书人 `w_06` / 盲厨子 `w_09` / 商队女子 `w_13` / 游方老道 `w_12` | 无 |
| N-14 | 人物 | `src/data_people_pair_ext.js` | 双人关系线 3 对（`PAIR_BONDS` 扩 3 对：如 小满×陈执事、白棠×青梧、沈三×赵阈 等，写彼此牵绊/共同事件/结伴效果，各 2–3 句） | 无 |
| N-15 | 人物 | `src/data_people_ext3.js` | 新增 4 人（完整词条）：`elder_su` 戒律堂首座·苏持（`a_02.png`）/ `herb_keeper` 灵植师·姜蘅（`a_10.png`）/ `sweeper` 扫阶童·阿拾（`b_08.png`）/ `smith` 铁匠·石大壮（`b_09.png`） | 无 |
| N-16 | 人物 | `src/data_people_ext4.js` | 新增 4 人：`noble_lady` 外宗来客·洛清（`c_06.png`）/ `red_blade` 红刀·宋绫（`c_07.png`）/ `painter` 画师·顾青（`c_08.png`）/ `night_walker` 夜行·阿九（`c_09.png`） | 无（可与 N-15 并行） |

### 2.2 文档 / 叙事线（8 张）

| ID | 轨道 | 写哪里（独占） | 内容/规格 | 依赖 |
|---|---|---|---|---|
| S-11 | 主线三批 + 结局润色 | `docs/lore/main-quest-2-cards-3.md` | 按 `docs/lore/main-quest-2.md` 的 53 节点补第三批卡文/演出：**+12–15 节点 / 30 张卡**（含 2 个章末节点、2 个结局前节点）；另附「12 结局判词/演出润色清单」（每结局 3–5 条替换句，给 lead 落 `data_endings`） | 无（读 `main-quest-2.md`、`endings-2.md`、`RULINGS`） |
| S-12 | Demo 脚本 | `docs/lore/demo-script.md` | 首世 20–30 分钟截取：含 3 个记忆点（陈执事 / 裴七 / 第一章回响）、1 条完整链、1 个结局钩子、首次回响位置、逐分钟节拍表（给 K-18）；标注需要裁掉/隐藏的系统 | 无 |
| S-13 | 传承 / 多周目文本 | `docs/lore/cycle-and-legacy.md` | 前世账 / 传承 / 多周目旁白 + 三问更新（配合 K-09/K-17）；转世保留/清空规则；传承结局台词 + 6 位旧人「隔世认出」台词 | 无 |
| S-14 | 首小时引导与教程 v2 | `docs/lore/first-hour-guide.md` | 0–15 分钟新手引导逐句文案 + 四章目标提示 + HUD 术语卡（年/寿元/道行/因果/心事/破境）+ 帮助手册；给 lead 落 K-04/K-10 | 无 |
| S-15 | 主线 3.0 规划 | `docs/lore/main-quest-3.md` | W5–W6 主线扩展设计：节日/传承/多周目线；8 位 W4 新人物支线大纲（每人 3–5 节点）；章末演出方案 | 无 |
| S-16 | 结局扩展（14 类） | `docs/lore/endings-3.md` | 在 12 类基础上设计 2 类新结局（传承结局 / 隐藏真结局）+ 各 20 条判词 + 达成条件与互斥表 + 旧档语义 | 无（读 `endings-2.md`） |
| S-17 | 世界观扩充 | `docs/lore/world-bible-2.md` | 后山五景 20 观景点 lore 深化（每点 +1 段历史/传说）+ 剑狱/风回原在主线世界中的位置与边界 + 年表（开山至今）+ 1 页「哪些能说、哪些是传说」口径 | 无 |
| S-18 | 关系网与交叉引用 | `docs/lore/cast-and-chains-w4.md` | W4 8 新人 + 16 深化旧人 + 10 新链的人际关系网（表）；每人「与主线/结局/心事/账本」挂接清单；提醒 lead 哪些 `lines`/`invite`/链要合并 | 无 |

### 2.3 审计线（10 张；只报不改，输出 `docs/handoff/REPORT_A-<ID>.md`）

| ID | 内容 | 输入/命令 | 输出/验收 |
|---|---|---|---|
| A-16 | 首小时 / 前 60 分钟体验走查（无引导） | 线上 0.2.0 实机 + `docs/assist-input/` 12 图 | 卡点 top10（P0/P1）+ 术语理解 + HUD 使用 + 首次回响时间 + 修复建议（逐条可执行） |
| A-17 | 3000 世可达性 / 经济 / 时长压力测试 | 克隆源码 + `scripts/sim-events.mjs`/`sim-story.mjs`/`check-chain.mjs`（自写统计脚本入报告附录） | 基线指标表（不可达卡数、med 开链率、渡劫台到达率/成功率、单世卡数、结局分布、时长）；W3 合入后 lead 复跑 |
| A-18 | 性能 / 兼容 / 移动 / 长时审计 | 线上实测 + 静态包体表（clone 无 dist 时给测量脚本 + 检查表；lead 复跑） | 首屏 / 包体 / 60fps / 1h 内存预算表 + 浏览器/分辨率/移动/离线矩阵 + 阻断清单 + 修复建议 |
| A-19 | 12 结局 + 三问 + 判词通审 | `docs/lore/endings-2.md`、`data_endings.js`（若在 clone）或 `main-quest-2.md` + 现有结局逻辑 | 判定表、死路清单、旧档语义、判词/演出缺口（逐条给修改对象） |
| A-20 | 商店页 / README / 口径一致性 v2 | 线上实况 + `README.md` + 入口表 + 六机制措辞 | 不一致清单 + 替换表（标「没做/将做」；逐句给 old→new） |
| A-21 | 授权 / 合规 / 资产台账 | 仓库可见文档 + `docs/packaging/` + 许可证/字体/音频/AI 图台账现状 | 100% 台账（字体/音频/AI 图/代码/素材）+ 未确认项 + 风险等级 + 修复动作 |
| A-22 | 试玩反馈分析 | 首轮问卷/访谈（lead 提供后） | top10 问题、按指标归类、修复优先级、是否达 Go/No-Go | 依赖：P-21 + 试玩数据 |
| A-23 | 人物 / 心事 / 链 / 结局可达性矩阵 v2 | 克隆源码（PEOPLE/MINDS/OPENERS/EVENTS/结局） | 44 人 × 亲疏/心事/链/结局 矩阵；「只出场一次」名单；8 新人覆盖缺口；给 lead 的补线建议 |
| A-24 | 数值 / 经济平衡审计 | `src/life.js` 公式 + 10 世抽样（`sim-events` 输出） | 道行/寿元/丹药/灵石/符/阵/渡劫率复核表 + 异常项 + 调整建议（给具体常量） |
| A-25 | 全站文案校对 v2 | 克隆源码全部文本 + 文档 | 错别字/称谓/时间线/数字不一致清单（文件:行 + old→new）；只报不改 |

### 2.4 包装线（10 张；只写文档/素材清单，不改源码；输出 `docs/packaging/`）

| ID | 内容 | 输出文件 | 验收 |
|---|---|---|---|
| P-20 | 商店素材 v1：胶囊 2 尺寸、6–8 截图清单 + 实机截取脚本（从真实运行截）、短/长描述初稿、标签、定价建议、AI 披露初稿 | `docs/packaging/P-20-store-assets-v1.md` | 逐项可执行；截图清单标「实机状态/文件名/尺寸/构图」 |
| P-21 | 试玩执行包：招募文案、知情同意、30–45 分钟脚本、观察表、问卷（NPS/意愿/愿付/再开/推荐）、访谈提纲 | `docs/packaging/P-21-playtest-kit.md` | 可直接发给 8 人试玩；含数据汇总表模板 |
| P-22 | 商店页终稿：EULA、隐私、客服、系统需求、定价页、审核清单 | `docs/packaging/P-22-store-final.md` | 可直接复制到 Steam 后台 |
| P-23 | 预告片/短视频终版：60–90s 分镜 + 实机录屏镜头表（**只用实机**，不用 AI 渲染） | `docs/packaging/P-23-trailer-final.md` | 分镜有镜头/时长/画面/字幕；标实机来源 |
| P-24 | 授权台账 + 版权清单：字体/音频/AI 图/代码/素材 100% 来源与许可 | `docs/packaging/P-24-rights-ledger.md` | 能对每个资产回答「哪来的、能不能商用、要不要署名」 |
| P-25 | 媒体包 / press kit：一句话、事实表、截图包、Logo、团队、联系方式、新闻稿 | `docs/packaging/P-25-press-kit.md` | 可直接发媒体/UP 主；含 2 版新闻稿 |
| P-26 | 社区 / Devlog 执行包：首月 4 篇 Devlog 选题/大纲/截图位 + 社区回复模板 + 危机口径 | `docs/packaging/P-26-community-devlog.md` | 每篇 600–1000 字大纲 + 配图清单；模板覆盖好评/差评/退款/剧透 |
| P-27 | 商店页视觉设计：页面分区/首屏卖点/截图顺序/胶囊/头图 + 与 L-02 对齐 | `docs/packaging/P-27-store-page-design.md` | 给 P-20 的素材位定稿 + 版式草图（文字化布局） |
| P-28 | 音频方案：BGM 8–10 段规格（时长/情绪/循环点/命名）+ 授权来源 + 接入映射 + 音量/循环规范 | `docs/packaging/P-28-audio-plan.md` | 每段可直接搜索/生成/采购；含回退方案（现有曲目复用表） |
| P-29 | 上线 / 发布日检查清单：发布前 72h/24h/当天/后 48h + 回滚预案 + 客服/退款/差评响应 | `docs/packaging/P-29-launch-checklist.md` | 逐项可打勾；每条带负责人角色与回退动作 |

### 2.5 资产包（4 张；只写规格/提示词/清单，不出图不出声）

| ID | 内容 | 输出文件 | 验收 |
|---|---|---|---|
| L-01 | 结局 CG 资产包：7 个新增结局 CG 的「画面描述 + 生图提示词 + 文件名/尺寸/压缩规范 + 回退占位（无图时用哪张现有 CG + 文案）」 | `docs/packaging/L-01-ending-cg-pack.md` | 7 套齐全；与 S-16 结局一一对应；回退方案可落地 |
| L-02 | 商店视觉素材规格：Keyart 3 版概念 + 胶囊 616×353 / 460×215 / 1232×706 + 截图 15–20 张构图/状态/文件名/尺寸 | `docs/packaging/L-02-store-visual-spec.md` | 与 P-20/P-27 对齐；每张标「实机可截 / 需合成」 |
| L-03 | 音效 / 环境音清单：40 条 SFX + 12 条环境音（触发点/时长/优先级/来源/授权/命名） | `docs/packaging/L-03-sfx-list.md` | 每条有触发位置（界面/事件/斗法/渡劫/后山/风回原/结局）；标可合成/可采购/可复用 |
| L-04 | 人物 / UI 视觉资产清单：8 新人物 + 16 深化人物头像/立绘缺口、14 结局徽记、图标/字体清单 + 命名/尺寸/导出规范 | `docs/packaging/L-04-visual-assets.md` | 缺口 100% 列出；能按清单补齐或确认复用 |

### 2.6 代码线（13 张；K 轨；按 §6 顺序串行合并）

| ID | 目标 | 写哪里（独占/主要） | 依赖 / 备注 |
|---|---|---|---|
| K-18 | Demo 打包/独立入口：`demo.html` 或 `?demo=1`；独立存档键（`lingxu.demo.save.v1`）；首世 20–30 分钟（按 S-12 截取）；`scripts/build-demo.mjs`；与 lead 配对 | `src/main.js`、`index.html`、新 `demo.html`、`scripts/build-demo.mjs`、`src/save-keys.js` | **S-12 后**；与 lead 配对 |
| K-19 | 一键发布门禁 `scripts/verify-release.mjs`：串起 validate-content + sim-events + check-chain + test-ledger + test-endings + release-check（分段/`--skip-dist`）；可读、退出码可靠 | 新 `scripts/verify-release.mjs`、`scripts/test-endings.mjs`、`scripts/test-save.mjs`、`package.json` | clone 可跑前半段；release-check 需 dist → `--skip-dist` 或分段；lead 合入后接发布流程 |
| K-20 | 试玩数据 / 遥测：本地 JSON 导出（会话时长、首次回响时间、选路、到达节点、结局、卡点事件）；**不联网**；设置里入口；隐私友好 | `src/diag.js`（或 `src/telemetry.js`）、`src/scenes.js`、`src/main.js`、`scenes.html` | **K-15 后**；与 lead 配对 |
| K-21 | 首小时脚本化验收 `scripts/test-first-hour.mjs`：用真实函数模拟前 60 分钟，断言 3 个记忆点 / 首次回响 / 主线入口 / HUD 关键状态 | 新 `scripts/test-first-hour.mjs` | 只读引用 `src/`；clone 可跑；lead 合入后复跑 |
| K-22 | 桌面打包收官：Electron 安装包 / 绿色版 / 离线 / 文件协议 / 升级覆盖；`docs/DESKTOP.md` 更新；与 lead 配对 | `desktop/`、`scripts/build-desktop.mjs`、`docs/DESKTOP.md` | **K-02 后**（若 clone 无 `desktop/` 则等 lead 合入） |
| K-23 | 首屏性能与包体收口：懒加载/预加载/清旧产物/dist 瘦身；给前后对比表；与 lead 配对 | `vite.config.js`、`scripts/`、`index.html`、`src/main.js`、`docs/PERF.md` | **K-06 后** |
| K-24 | 试玩反馈修复集群（S1/S2 缺陷；不新增系统；每项改后回归） | 视反馈文件（lead 派） | **A-16/A-22 后** |
| K-25 | 本地化 POC（**仅当拍板英文/繁中**）：UI 文案抽取、术语表、英文页/UI 开关 | `src/i18n*`、入口 HTML、`docs/packaging/P-17` | 需用户拍板；默认不派 |
| K-26 | 成就系统：30+ 成就（定义 `src/data_achievements.js` + 逻辑 `src/achievements.js`：解锁/本地存档键 `lingxu.ach.v1`/提示/面板入口）+ Steam 成就映射表（`docs/packaging/K-26-achievements.md`） | 新 `src/achievements.js`、新 `src/data_achievements.js`、`src/scenes.js`（仅入口）、`scenes.html`（样式/挂载）、`docs/packaging/K-26-achievements.md` | 无；不改 `lingxu.save.v1` 语义；不改 W3 ext 文件 |
| K-27 | 多档存档 / 自动备份 / 导出导入：3 档位 + 自动备份 + JSON 导出/导入 + 坏档恢复；标题/设置入口；不改 `lingxu.save.v1` 语义 | 新 `src/saves.js`、`src/main.js`、`src/scenes.js`、`index.html`、`scenes.html`、`docs/SAVES.md` | 无；与 K-26 分文件，合并由 lead 串行 |
| K-28 | 无障碍 / 键位 / 字号：字号三档（标准/大/特大）、高对比度、减少动效、键位重绑（交互/返回/确认/数字键）+ 设置持久化 | 新 `src/settings.js`（或扩 `src/settings` 既有实现）、`src/scenes.js`、`src/pano.js`、`scenes.html`、`index.html`、`docs/ACCESSIBILITY.md` | 无；与 K-27 同改 `main.js` 时以先合入者为准（lead 处理冲突） |
| K-29 | 移动端 / 触屏收口：390×844 真机；HUD 重叠（vitalcard vs hud-right）、触屏拖动/点按、safe-area、面板全屏、横竖屏提示 | `src/scenes.js`、`scenes.html`、`src/pano.js`、`src/main.js` | **K-12 后** |
| K-30 | Steam 集成实装：Electron 侧 Steamworks（云存档、成就同步、启动参数、Rich Presence）；`docs/STEAM.md`；密钥不进库；POC 可跑 + 设计 | `desktop/`、`scripts/`、`docs/STEAM.md` | **K-14 / K-22 / K-26 后** |

> K 轨合入顺序（lead 侧串行）：W3 的 K-07 → K-08 → K-09 → K-15 → K-17（lead 本地补齐 K-06/14/16）；再 W4：K-19 → K-21 → K-26 → K-27 → K-28 → K-18 → K-20 → K-22 → K-23 → K-29 → K-30 → K-24（K-25 拍板后再开）。

---

## 3. 内容卡细则（C / E / M / N）

> 通用：文件模板与注释已写好（打开对应 ext 文件看头部注释）；`validate-content` 会检查 id 前缀、字段、need key、who/amount/note、链的 3 段结构等。写完先 `node scripts/validate-content.mjs` 过再交。
> 数值克制：功德 ≤ 12、悟 ≤ 2、业力 ±1、灵石 ±2–4、寿元上限 +1 极少；好感单次 +8~18 / −5~8；`amount` 1–12。

### 3.1 账本链（C-16..C-25；每条 = 开头卡 + 第一幕回响 + 第二幕回响）

- 开头卡：`once: 1, sig: 1`；3 选项，至少 1 个真实代价、1 个「不按期待来」、拒绝也有代价；要记账的选项 `ledger: 1`，并在 `fx` 里 `ledgerAdd(state, {...})`（`kind: 'debt'|'pact'|'grudge'|'favor'`、`who`、`name`、`amount`、`note`、`due`、`scene`、`openYear` 按现有写法）。
- 回响 1 / 回响 2：各 3 选项，至少 2 个 `ledgerSettle(state, id, '...')` + `next: 'done'` 类收束；第三幕可留「不还/赖」分支（有代价）。
- `who` 可用：`PEOPLE` 全部 36 人（W3 后）、`NPC_IDS` 11 人、以及 `zhouyan`（周砚，`RIVAL_ID`，已放行；**不要**把周砚加进 `PEOPLE`）。
- 每链 ~1,500–2,000 字；C-16..C-18 与 C-19..C-22 分两批交样板（先各交 1 条链）。

### 3.2 事件（E-10..E-16）

- 字段参照 `src/data_events_ext7.js`：`{ id: 'a2e8_<slug>', once, scenes: [...], ageMin, ageMax, kicker, title, body, opts: [{ t, res, fx }] }`；id 前缀按文件：ext8→`a2e8_`、ext9→`a2e9_`、ext10→`a2e10_`、ext11→`a2e11_`、ext12→`a2e12_`、ext13→`a2e13_`、ext14→`a2e14_`。
- 每卡：2–3 个选项，至少一个有代价/有后续；`res` 写 2–4 句具体结果；`fx` 用现有 helper（`spend/addLingshi/gainMerit/addFavor/addItem/bond/log/karma/...`，见 ext7 顶部 import 与 §3.1 的 `ledgerAdd` 用法）；`log` kind 只用 `deed/omen/bond/evil`。
- 场景名只用：`gate/map/plaza/library/alchemy/sword/realm/forest/tribulation/fu/zhen/shop`；年龄窗口合理；`once` 慎用（多数可重复，设置 `seen` 冷却）；避免与已有事件标题/桥段撞车（写前 `grep` 关键词）。
- 数量：见 §2 每卡；E-10 先交 10 张样板。

### 3.3 心事（M-06..M-10）

- 字段参照 `src/data_mind_ext4.js`：`{ id: 'mx5_<slug>' ... }`（ext5→`mx5_`、ext6→`mx6_`、ext7→`mx7_`、ext8→`mx8_`、ext9→`mx9_`），`npc`、`title`、`say`、`call`、`need: [{key, n, text}]`、`pay: { bond, merit, karma, log }`、`due`、`weight`、`scene`、可选 `after/next/chain`。
- need.key 仅：`visit_gate/visit_map/visit_plaza/visit_library/visit_alchemy/visit_sword/visit_realm/visit_tribulation/visit_forest/copy/herb/brew/craft_fu/battle`；`npc` 必须是 `PEOPLE` 或 `NPC_IDS` 之一。
- 数量见 §2；M-06 先交 6 条样板。

### 3.4 人物（N-09..N-16）

- 新人物（N-15/N-16）完整档案字段：`name,title,role,scene,art,intro,meet,bio,traits,like,hate,lines,gift,invite,join,combat,dsl(可选)`；`bio` 5 段（`at: 0/15/35/60/85`）；`lines` 五档 `{0..4}`；`gift {like,ok,hate}`；`invite {need,accept,refuse}`；`join` 一句；`combat {role,power,atk,win,cover}`；`art` 已指定（勿改）；`scene` 用合法场景名。参考现有 `src/data_people.js` 里 `peiqi`/`qingwu`/`chen` 的写法。
- 深化（N-09..N-13）：只写覆盖字段：`bioExtra`（2 段，`at` 用新年龄如 45/70）、`lines: {2:...,3:...,4:...}`、`invite`/`join`/`combat`/`gift` 可选；不改 `art`/`name`；必须 `Object` 内以人物 id 为 key。
- 双人（N-14）：`PAIR_BONDS_EXT = { pairKey(...): { ... } }` 照现有 `PAIR_BONDS` 结构（看 `src/data_people.js` 的 pairDef/pairKey 与现有对）；3 对。
- N-15/N-16 先各交 2 人样板。

---

## 4. 审计、包装与资产卡细则

- 审计卡：**只报不改**；每份报告：摘要（≤5 行）→ 表（问题/位置/证据/影响/建议/优先级）→ top10 → 附录原始输出。位置用「文件:行」或「功能路径」；证据贴命令输出/截图文件名；不确定的标「待核」。
- 包装卡：面向发售可直接复制使用；与现有 `docs/packaging/P-01..P-19` 不重复、可引用；数字/表述与游戏实际一致（口径以 `RULINGS` 与实况为准）。
- 资产卡：**写规格/提示词/清单，不出图不出声**；文件名/尺寸/命名统一规范；每个资产给「来源/授权/回退」三列。

---

## 5. 数量核对表（交付前自查；少 1 条不算过）

| 轨道 | 卡数 | 数量要求 |
|---|---|---|
| C | 10 | 每链 3 卡；开头 3 选项；回响各 ≥3 选项、≥2 个 settle；每链 ≥1,500 字 |
| E | 7 | +129 张（20/18/20/21/16/18/16）；每卡 ≥2 选项 + res；id 前缀对应 |
| M | 5 | +82 条（16/18/16/16/16）；need/pay/due/weight/scene 齐 |
| N | 8 | 新 8 人完整档（5 段 bio/5 档 lines/gift/invite/join/combat）；深化 16 人各 2 段 bioExtra + 2 档 lines；3 对双人 |
| S | 8 | 每篇 ≥1,500 字（S-11/S-13/S-15/S-16 为 ≥3,000 字）；带标题层级与给 lead 的落点 |
| A | 10 | 报告模板齐；问题 ≥15 条或覆盖清单 100%；按优先级排序 |
| P | 10 | 每篇可直接用；无占位符（TBD 不超过 2 处且标明） |
| L | 4 | 每篇 7/3/40+12/100% 清单齐全 |
| K | 13 | 每卡：`node --check` 过 + 自测输出 + 改了什么/没改什么/风险/回归清单 |

---

## 6. 派单建议（团队助理侧；6–10 个并行助手）

按波次派，避免同文件/依赖冲突：

- **第 1 批（立即，可全并行）**：C-16..C-25（10）、E-10..E-16（7）、M-06..M-10（5）、N-09..N-16（8）→ 共 30 张内容卡（互相独立文件，N 轨无串行依赖；N-09..N-16 全部可并行）。
- **第 2 批（立即，与第 1 批并行）**：S-11..S-18（8）、A-16..A-21 + A-23..A-25（9）、P-20..P-29（10）、L-01..L-04（4）→ 31 张文档/审计卡。
- **第 3 批（立即）**：K-19、K-21、K-26、K-27、K-28（5）→ 建议 1–2 个 K 助手按序做，或各 1 个（同改 `main.js`/`scenes.js` 时以 lead 合并为准，先合者优先）。
- **第 4 批（待依赖）**：A-22、K-18、K-20、K-22、K-23、K-24、K-25、K-29、K-30（9）→ 等 lead 通知或依赖到达后再派；其中 K-18 可先读 S-12 设计文档写骨架（标「待 S-12 定稿后对齐」）。
- 每人 1 张卡；同轨道内容（C/E/M/N）可各配 1–2 人。每卡交付 `deliver/<ID>` 分支；lead 48 小时内回 `R-<ID>`。

---

## 7. 验收与回执

- lead 每日看 `deliver/*` → 抽检 + `node --check` + `validate-content` + `sim-events`（内容卡）→ 合入 → 跑门禁与实机 → `docs/handoff/RECEIPTS.md` 回 `R-<ID>`（pass / 需返工+清单）。
- 必须返工的典型：数量不足、id 前缀错、who/amount/note 违规、预算超（功德/悟/业力/灵石）、与已有桥段撞车、选项没有真代价、`report` 缺文件清单/自检输出。
- **W4 出口 Gate**（全过才进 W5，详见 `ROADMAP_W4_RELEASE.md` §4.6）：W3 余项 K-06/14/16/17 收口或顺延；K-07..K-17 实机；主线 ≥45 节点实机可走完；12 类结局可达（A-13/A-19）；A-17 指标（不可达卡 ≤10、med 开链 ≥35%/回响 ≥20%、渡劫台 ≥60%/成功 ≥45%、单世 ≥45 卡、结局无单一类 >60%）；A-16 无 P0 卡点；A-18 无阻断；`0.3.0` 上线；P-21 试玩包就绪 + 首轮试玩启动（8 人）。

---

## 8. 报告模板（`docs/handoff/REPORT_<ID>.md`）

```
# REPORT_<ID> · <一句话标题>
- 卡：<ID> ｜ 轨：<C/E/M/N/S/A/P/L/K> ｜ 提交：<commit>
- 交付文件：<文件清单 + 行数/条数>
## 完成内容（逐条对卡面）
- ...
## 条数统计 / 自检输出（贴原始输出尾部）
- node --check：...
- validate-content：ERROR 0 · WARN 2（贴尾部）
## 与谁有依赖 / 待 lead 定事项
- ...
## 已知不足 / 下一步
- ...
```

---

## 9. 与 W3、路线图的关系

- W3（41/45 已交）验收/合入由 lead 做；W4 卡不依赖 W3 代码（W4 内容卡直接写 W4 ext 文件；`docs/lore` 只读 W1/W2 已合文档 + `ROADMAP`/`RULINGS`）。
- W4 内容增量在 W3 合入后为：`EVENTS` 603、`MINDS` 217、`PEOPLE` 44、`LEDGER_OPENERS` 42、结局 14 类（S-16 设计 + lead 落代码）、主线 60–80 节点（S-11 设计 + lead 接线）。
- W4 之后（W5/W6/W7）见 `ROADMAP_W4_RELEASE.md` §5；W4 出口 Gate 见 §4.6；拍板清单见 §6.2（1.0 范围、定价/语言、试玩组织、token 轮换、外包、1.0 后 DLC）。

---

> **进度（12-16 13:00）**：C-16 最终 / C-17 / N-15 4/4 / S-11..S-18 已验收合入；下一轮派单见 `docs/handoff/DISPATCH_W4_ROUND2.md`（含剩余卡清单、六批拆法、转发话术）。
