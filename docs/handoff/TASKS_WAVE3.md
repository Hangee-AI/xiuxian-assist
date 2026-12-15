# 《灵墟》第 3 波任务包（W3 · 45 张卡 · 发售级主体攻坚）

> 2026-12-15 16:20 · lead · 配套阅读：`START_HERE_CLONE.md`（克隆/交付/红线）、`CLOUD_OPS.md`（每日流程）、`RULINGS_2026-12-15.md`（验收口径与拍板）、`BACKLOG.md`（全量任务池）
> **W4 已开（20:45）：见 `docs/handoff/TASKS_WAVE4.md`**；W3 已交 41/45（K-06/K-14/K-16/K-17 由 lead 本地接手），W3 内容卡照常验收/合入。
> 基线提交：`4523452`（公开镜像 `Hangee-AI/xiuxian-assist` 的 `main`/`assist` 已同步；私有 `xiuxian-src` 的 `assist` 同步；线上发布 `7947bab` · 标题页 `0.1.0`）。
> 开工先：`git clone -b main --depth 1 https://github.com/Hangee-AI/xiuxian-assist.git lingxu`（已有克隆就 `git fetch origin && git reset --hard origin/main`）。

---

## 0. 现状与 W3 目标（为什么是这些卡）

**已达成（W1/W2 合并后，截至 4523452）**

| 指标 | 现在 | 目标（deep-dive §6.1） | 状态 |
|---|---|---|---|
| `EVENTS` 事件池 | 474 | 450–550 | 达标（W3 只补高价值缺口 +68） |
| `MINDS` 心事 | 135 | 90 | 超标（W3 补长线/结局前 36） |
| 账本链（`LEDGER_OPENERS`） | 26（含章节链） | 9–12 主链 | 达标（W3 再 +6 条新链） |
| `PEOPLE` 人物 | 28 | 35–40 | **差 7–12 人**（W3 补 8 人 → 36） |
| `STORY` 主线节点 | 18 | 45–60 | **未接线**（S-02/S-05 已设计 53 节点文本，K-08 待做） |
| 结局类 | 7 | 10–12 | **未落地**（S-04 已设计 12 类，S-06 定稿 + K-07 接入） |
| 正文规模 | src ≈ 23.9 万汉字 + docs/lore 1.94 万 | 25–35 万 | 距 35 万里还差 ~11 万（W3 内容卡目标 +8 万） |
| 账本六机制 | 还 / 以物抵 / 缓 / 赖（4） | 还 / 抵 / 赖 / 转 / 替还 / 以命抵（6） | **差 2**（K-17 二阶段） |
| 首小时 / HUD / 存档 / 移动 / 无障碍 / 音频 / Steam | 无系统改造 | 发售级 | K-04..K-14 全未做 |
| 发售包装 / 试玩 / 本地化 | 部分（P-01..P-14） | 齐 | P-15..P-19 补齐 |

**W3 目标（45 张卡；占剩余工作量约 45–55%，是 W1/W2 之后最大一波）**

- 内容：+68 事件（→542）、+36 心事（→171）、+6 账本链（→18 条链）、+8 新人物（→36）、主线 2.0 第二批 + 支线/活法设计、结局 12 类定稿、W4 主题蓝本。
- 代码：K-01R（K-01 两项返工）+ K-04..K-17（14 张）＝ 首小时/HUD、存档健壮性、性能包体、结局、主线接线、多周目、移动端、无障碍、音频、新手引导、Steam、诊断、发布再工程、账本二阶段。
- 审计：A-11..A-15（D-1/D-2/D-3 前后对比、首小时脚本 v2、结局可达性、人物/心事/账本一致性 v2、1000 世压力测试）。
- 包装：P-15..P-19（措辞/入口/版本一致性、试玩方案 v2、本地化评估、Demo 清单+更新日志、社区/Devlog 落地执行包）。

---

## 1. 工作纪律（与 W1/W2 相同，务必先看 `CLOUD_OPS.md` §3 与 `START_HERE_CLONE.md` §8）

1. **只改你卡里写明的文件**；`src/data_*` 扩展包（ext）文件已建好并已接线——**写入即生效**，不要改 `src/life.js`/`src/scenes.js` 去接线（那是 K 轨和 lead 的事）。
2. **新内容不新增系统字段/新 NPC/新物品**；需要新字段的写进报告「待 lead 定」，不要自己改 `life.js`。
3. **交付**：push 分支 `deliver/<ID>` 到公开镜像（`git push https://<你的token>@github.com/Hangee-AI/xiuxian-assist.git HEAD:deliver/<ID>` 或见 `START_HERE_CLONE.md` §8；zip 交 `inbox/` 仅备选）。分支内包含**完整文件 + `docs/handoff/REPORT_<ID>.md`**（报告写清：文件清单、条数统计、自检输出、与谁有依赖、待 lead 定事项）。**不要推 `main`**。
4. **不要**跑构建/发布/实机（克隆里没有 dist/素材/依赖；实机由 lead 做）；不要碰 `dist/`、`assets/`、`public/`、`android-app/`、`.publish-token`、`keystore`、publish 脚本；不要 `git push -f`。
5. **先交样板**：内容卡先交 1 条链 / 10 张事件 / 4 条心事标「第一版待反馈」，等 lead 在报告或 `LEAD_NOTES` 反馈后再批量写，避免方向性返工。全卡交付后 lead 48 小时内回 `R-<ID>`。
6. **文风**：去 AI 味（不排比三连、不"不是…而是…"、不总结式抒情、不空喊「命运/轮回/因果」——用具体物、具体动作、具体价钱）；称谓按 `docs/naming-consistency.md`；不抢已有桥段（先 `grep` 关键词 + 看 `data_mind.js`/`data_ledger*.js`/`data_act2.js`）。
7. **自检命令**（克隆里可用）：`node --check <你改的文件>`；`node scripts/validate-content.mjs`（应 ERROR 0；WARN 2 为旧账，不必修）；`node scripts/sim-events.mjs 40`（不应崩、不应报错）；`node scripts/sim-story.mjs 200`（如你的卡影响主线/结局）。报告里贴原始输出尾部。
8. **不要与别人抢文件**：同一文件只有一个 owner；N 轨串行；K 轨按 §6 的顺序串行（除标注可并行）；内容与审计/包装可并行。
9. **W3 数量硬指标**（验收按此）：见各卡「数量」列；少 1 条也不算过（除非报告里事先说明并经 lead 同意）。

---

## 2. 任务总表（45 张；「写哪里」即你的独占文件）

### 内容线（20 张）

| ID | 轨道 | 写哪里（独占） | 数量/规格 | 依赖 |
|---|---|---|---|---|
| C-10 | 账本链 | `src/data_ledger_ext10.js` | 3 卡链 ×1：赵阈 `zhao` 新主题「名额/替人顶过/师门旧账」 | 无 |
| C-11 | 账本链 | `src/data_ledger_ext11.js` | 3 卡链 ×1：陈执事 `chen` 第二链（「药钱/旧方/炉边第三人」——**不要**再写欠药还药，用全新主题） | 无 |
| C-12 | 账本链 | `src/data_ledger_ext12.js` | 3 卡链 ×1：执法长老 `elder_03`「破例/一纸保书」 | 无 |
| C-13 | 账本链 | `src/data_ledger_ext13.js` | 3 卡链 ×1：说书人 `w_06`「借你的事编书/改口」 | 无 |
| C-14 | 账本链 | `src/data_ledger_ext14.js` | 3 卡链 ×1：盲厨子 `w_09`「欠一顿饭/替人留菜」 | 无 |
| C-15 | 账本链 | `src/data_ledger_ext15.js` | 3 卡链 ×1：魔道女子 `w_07`「歪路/还情/带路」 | 无 |
| E-06 | 事件 | `src/data_events_ext4.js` | +20 张「首小时/前三岁」（16–24 岁，gate/map/plaza 为主，每 1–2 年必有卡） | 无 |
| E-07 | 事件 | `src/data_events_ext5.js` | +24 张「场景补密」：藏经阁/丹房/剑冢/渡劫台 每景 6 张（`library`/`alchemy`/`sword`/`tribulation`） | 无 |
| E-08 | 事件 | `src/data_events_ext6.js` | +24 张「暮年/收束/回响」：50–80 岁，`map`/`realm`/`tribulation`/`forest`，旧账/旧人/交代后事/最后一件小事 | 无 |
| E-09 | 事件审计 | `docs/handoff/REPORT_E-09.md` | 去重/合并/质量 v2：全事件池 474+，聚类撞车、低质、数值超标、年龄/场景失衡；给可执行合并表（不删源码） | 无 |
| M-04 | 心事 | `src/data_mind_ext3.js` | +20 条：第二/三幕长线链式（`after` 二段；40 岁后；旧账/代价） | 无 |
| M-05 | 心事 | `src/data_mind_ext4.js` | +16 条：结局前/大限前心事（70 岁后、渡劫前、放下/托付/见最后一面） | 无 |
| N-06 | 人物 | `src/data_people_ext.js` | 新增 4 人（完整词条）：`zongzhu` 宗主（art `zongzhu.png`）、`lib_clerk` 藏经阁老执事（`lib_old_clerk.png`）、`measure_elder` 执尺长老（`elder_measure.png`）、`dan_granny` 丹房婆婆（`dan_old_woman.png`） | 无 |
| N-07 | 人物 | `src/data_people_ext2.js` | 新增 4 人：`swordmaid` 守剑婢（`sword_girl.png`）、`lib_scribe` 抄书少年（`lib_young_scholar.png`）、`fu_shopgirl` 符摊小妹（`b_02.png`）、`steward` 内门掌事·红姑（`a_05.png`） | 无（可与 N-06 并行；N-08 等两者） |
| N-08 | 人物 | `src/data_people_ext.js`、`src/data_people_ext2.js`（**只在这两文件内**） | 为 N-06/N-07 的 8 位新人物补「与账本/心事/结局的交叉引用」：每人 +2 处 `lines` 钩子与 1 条 `invite`/`join` 深化；不新增人物 | N-06、N-07 |
| S-06 | 结局定稿 | `docs/lore/endings-2-final.md` | 12 类结局**最终条件表**（对应 RULINGS Q4 口径：境界/渡劫双条件 + 年龄 ≥70 或元婴等）+ 每类 3 条判词 + 触发路径 + 给 K-07 的 `endingOf` 变量表 | 读 S-04 交付 `docs/lore/endings-2.md` |
| S-07 | 主线文本 | `docs/lore/main-quest-2-cards-2.md` | 主线 2.0 **第二批**：按 S-02 的 53 节点方案补齐剩余节点卡文本（目标再 +20–25 节点，含 id/标题/正文/选项/效果建议/触发；旧档可续） | S-02/S-05 已交 |
| S-08 | 支线/活法 | `docs/lore/sidequests-and-lives.md` | 20 条支线/「活法」分支设计（每条：触发、3 步、代价、与账本/心事/结局的钩子、无新系统实现方式） | 无 |
| S-09 | 新人物设计 | `docs/lore/new-people-2.md` | 8 位新人物（=N-06/N-07）小传+关系网+与 28 位旧人物/账本/心事交叉表；供 N 轨与 A-14 用 | 可与 N 轨并行，先于 N-08 |
| S-10 | W4 蓝图 | `docs/lore/w4-content-blueprint.md` | W4 内容主题蓝本：事件/心事/账本 主题矩阵 + 去撞车表 + 每场景密度目标（给下一波写手）；参考 A-01/E-05/A-11 数据 | 无 |
| A-11 | 审计 | `docs/handoff/REPORT_A-11.md` | D-1/D-2/D-3 改后 300 世前后对比：med 开链率/回响率、渡劫台可达/成功率、不可达卡（总数/原因分桶）、单世卡数、首小时事件数 | 读 `RULINGS` D-1/2/3；脚本可在 `scripts/` 新增或自写 `out/A-11/` |
| A-12 | 审计 | `docs/handoff/REPORT_A-12.md` | 首小时/前 60 分钟脚本 v2 + 卡点清单（用线上 `https://xiuxian1-a10.pages.dev` 或 `docs/assist-input/` 12 图 + 源码；给出 0–60 分钟逐分钟预期与现存断点 P0/P1） | 无 |
| A-13 | 审计 | `docs/handoff/REPORT_A-13.md` | 结局 12 类可达性：判定表（条件/年龄/境界/账本/三问）+ 枚举/模拟覆盖 + 死路清单（接 S-06） | S-06 交付后或按 S-04 先起 |
| A-14 | 审计 | `docs/handoff/REPORT_A-14.md` | 人物/心事/账本/结局一致性 v2：8 新人物 + 28 旧人物 × 心事 135+ × 账本 26 链的冲突/漏接/称谓不一致矩阵 | N-06/N-07 出稿后 |
| A-15 | 审计 | `docs/handoff/REPORT_A-15.md` | 数值/经济/时长 1000 世压力测试：单世 5–8h 目标评估、最优策略、通胀/寿元/道行曲线、首轮完成率、全收集时长估计 | 无 |
| P-15 | 包装 | `docs/packaging/P-15-consistency.md`（只报+替换表） | 全站措辞/口径一致性：版本 0.1.0、入口表（只列线上实有页面）、六机制→四机制+二阶段、实景/后山秘境命名、README 与 index 文案逐条对照 | 无 |
| P-16 | 包装 | `docs/packaging/P-16-playtest-plan.md` | 试玩方案 v2：30–45 分钟脚本、任务清单、观察表、问卷（含 NPS/意愿 4 问）、招募与激励；对应 deep-dive §10 Go/No-Go 指标 | 无 |
| P-17 | 包装 | `docs/packaging/P-17-localization.md` | 本地化评估：英文页优先级、UI/叙事术语表、翻译量估算、成本/风险、首批范围建议（接 P-13） | 无 |
| P-18 | 包装 | `docs/packaging/P-18-demo-and-changelog.md` | Demo 内容清单（首小时到哪、含哪些系统/结局/链）+ 更新日志 CHANGELOG v0.2（按 W1/W2/W3 归并，可直接贴商店）+ 版本号规范 | 无 |
| P-19 | 包装 | `docs/packaging/P-19-community-execution.md` | 社区/Devlog 落地执行包：3 篇 Devlog 成稿（1500–2500 字）、1 条短视频脚本（60s 镜头表）、发布素材清单与排期（接 P-07/P-12） | 无 |

### 代码线（14 张 + K-01R）

| ID | 写哪里（独占） | 目标 | 依赖/顺序 |
|---|---|---|---|
| K-01R | `src/life.js`、`src/scenes.js`、`scripts/test-ledger.mjs`（新） | K-01 两项返工：Q6 推掉好感 −3→**−8**（`src/life.js:4350` note、`ledgerAct` refuse 支 `src/life.js:4418-4422` 的 `addFavor(...,-3)`、注释 L4311-4312）；Q7 链账保护（回响卡露面之前不得被「提前了结/缓/推」吃掉——按 `REPORT_K-01.md` 与 `RULINGS` Q7；加：链账在 `ledgerOffers`/`ledgerAct` 里提前处理需先弹出该链回响卡或置 `e.chainSettled` 后再允许）；把 K-01 的 149 条用例整理进 `scripts/test-ledger.mjs`（`node scripts/test-ledger.mjs` 退出 0） | **先做**（K 轨第一张） |
| K-04 | `src/scenes.js`、`scenes.html`、`src/main.js`、`index.html` | 首小时 + HUD 精简（15+ 按钮→≤8 主入口：人物/心事/因果/袋子/破境/更多 + 后山秘境/回舆图）+ 正文可读性（≥18px / 行距 1.7 / 对比 / 三档实测）+ 首 60 秒内可完成第一次因果记忆点（引导） | 等 K-01R 合并 |
| K-05 | `src/save-keys.js`、`src/scenes.js`、`scenes.html`、`src/main.js` | 存档健壮性：多档位/自动备份/导出导入 JSON/坏档恢复；旧 `lingxu.save.v1` 兼容；改写 `flushSaveFromDisk` 要保留现有外部写入同步行为 | K-04 合并后 |
| K-06 | `vite.config.js`、`scripts/`、`index.html`、`src/main.js` | 性能与包体：首屏 ≤3s、总包 ≤400MB、懒加载、清旧产物、dist 瘦身；**与 lead 配对**（需完整素材/dist）；只出方案+可合入 patch+前后对比表 | 独立；与 lead 约时间 |
| K-07 | `src/life.js`、`src/scenes.js`、`src/data_fate.js`（按需） | 结局扩类代码：按 S-06 定稿落地 12 类结局（`endingOf`/三问/结局页/判词/图鉴）；不改旧存档语义；写 Node 枚举测试（12 类全部可达） | S-06 + K-01R 合并后；排在 K-08 前 |
| K-08 | `src/data_chapters.js`、`src/life.js`、`src/scenes.js` | 主线 2.0 接线：按 S-02/S-05/S-07 卡文本接进 `CHAPTER_CARDS`/`STORY`/`GOALS`；节点 18→≥45；旧档能续；`sim-story`/`check-chain` 过；lead 实机 | S-07 + K-07 后 |
| K-09 | `src/life.js`、`src/scenes.js`、`src/data_ledger.js` | 多周目/传承/前世账 2.0：前世账可读、跨世影响可见（前世账进命簿/因果账/三问）；不破坏现有多周目字段；Node 测试 | 可与 K-07/K-08 并行（不同文件冲突要按序） |
| K-10 | `scenes.html`、`src/scenes.js`、`src/pano.js` | 移动端/触控/窄屏：390/768/1024 断点实测清单+修；触控目标 ≥40px；无横向滚动；HUD 不压内容（现 390 宽顶部块与人物卡重叠） | K-04 后 |
| K-11 | `scenes.html`、`src/scenes.js`、`src/main.js`、`index.html` | 无障碍/设置/键位：字号档、减少动效、对比、键位重绑、读屏语义；设置持久化；键盘全流程可达 | K-04 后 |
| K-12 | `src/bgm.js`、`src/scenes.js`、`src/main.js`、`scenes.html` | 音频系统：BGM 切换/音量/静音/字幕/旁白管理；设置持久化；遵守自动播放策略；不卡主线程 | K-04 后 |
| K-13 | `src/scenes.js`、`scenes.html`、`src/main.js`、`index.html` | 新手引导/教程：首 10 分钟步骤、提示、卡片（取代旧 guide 逻辑）；可跳过/重看；不阻塞主流程 | K-04 后 |
| K-14 | `desktop/`、`scripts/build-desktop.mjs`、`docs/DESKTOP.md`（按 K-02 交付现状） | Steam 集成与成就/云存档适配：无 Steam 时优雅降级；成就清单来自 P-11；离线可用；沙箱内可写 Node 自测 | 独立（K-02 已交） |
| K-15 | `src/main.js`、`src/scenes.js`、`scenes.html`、新 `src/diag.js` | 错误捕获/诊断面板/本地日志导出：`unhandledrejection`/`error` 收集、设置里导出日志、不写数据语义 | K-04 后 |
| K-16 | `scripts/publish.sh`、`scripts/` | 发布脚本再工程：增量发布/回滚/灰度（保留现 5 步安全门；**与 lead 配对**，不直接改线上；交付 patch + dry-run 方案） | 独立；lead 审核合并 |
| K-17 | `src/life.js`、`src/scenes.js`、`scenes.html`、`src/data_ledger.js` | 账本 2.0 二阶段：**转**（转给别人/转成别类）、**替还**（他人代还）、**以命抵**（寿元/业力换清账）三机制 + 面板选项 + Node 测试；数值走 RULINGS 口径；旧档兼容 | K-01R 合并后、K-07/K-08 之后（避免撞 `life.js`） |

> `src/data_events_ext7.js` 为 W3 备用槽位（E-07 若超量可续写）；`src/data_people_ext*.js` 由 N-06/N-07 独占；所有 ext 已接线，写入即生效。校验工具 `scripts/validate-content.mjs` 已含全部 W3 前缀族（见 `VALIDATE.md`）。
> **K 轨合入顺序（lead 侧串行）**：K-01R → K-04 → K-05 → K-13 → K-10 → K-11 → K-12 → K-07 → K-08 → K-09 → K-15 → K-17（K-14、K-16、K-06 可并行）。你领到哪张就做哪张；leader 合并一张后 `git fetch` 再开下一张，避免同文件冲突。

---

## 3. 内容卡细则

### 3.1 C-10 ~ C-15（账本链，每人一个 ext 文件）

**读**：`src/data_ledger_ext9.js`（最新范式，含 helper：`y(s)`、`next(s,e,patch)`、`addFavor` 等）、`src/data_ledger.js`（`LEDGER_RETURNS` 结构）、`docs/handoff/REPORT_C-04.md`（验收反馈）。

**每条链必须**：
- 开头卡：`once` + `ledger:1`（记账选项调用 `ledgerAdd(state, {...})`）+ `log(..., who)`；`id` 前缀 `lg_`、唯一；`chain` 名唯一（见 `BACKLOG` 列表 + 现有 26 个 `openers`：`lend med night save grudge swordlend herbhelp jiangdan swordkeep taikeep shenquit duelstand parcel sweep shicheng daihua qizhi fuzhang baoshu jiuan yajian liudeng huaben yifan fuxu dongshou` + W1/W2 链名，先 grep `chain:`）。
- 两次回响（`LEDGER_RETURNS`）：第一幕 3 选项、≥2 个 `ledgerSettle + next`、1 个可再欠/换还法；第二幕 ≥2 个 `ledgerSettle` 收束。
- 至少 1 个真实代价、1 个不按期待来的结果、拒绝有代价；数值克制（好感 +8~18 / −5~−6；功德 +6~12；灵石 ±2~4；寿元上限 +1 极少）；`log` 用 deed/omen/bond/grudge 且第三参传 `who`。
- 不撞 `data_mind.js` 桥段；不重名；每链约 1,600–2,200 汉字。
- **主题分配**见总表；陈执事链（C-11）不要再用「欠药/还药/丹钱」，换全新主题；说书人（C-13）可用「借你的事编书」但不要复刻现有 `lg_huaben` 桥段。

**自检**：`node --check src/data_ledger_ext10.js`…；写临时脚本枚举你的链：开链→第一回响→第二回响（settle 后 `ledgerDone` 有 id、`ledger` 中移除）；`node scripts/validate-content.mjs`；`node scripts/sim-events.mjs 40`。报告 `REPORT_C-10.md`…（含条数、链名、桥段一句话、自检输出）。

### 3.2 E-06 ~ E-08（事件卡，ext4/5/6）

**读**：`src/data_act2.js`、`src/data_events_ext3.js`（最新范式）、`EVENTS` 现有 474 条（先 `grep` 主题/标题，避免撞车）。

**结构**：`{ id, once:true, scenes, ageMin, ageMax, kicker, title, body, opts:[{t,res,fx}] }`；`id` 前缀 `a2e4_`/`a2e5_`/`a2e6_`；每卡至少一个真实取舍/代价；数值克制（功德 ≤8、悟 ≤2、业力 ±1、灵石 ±2~4）；`log` 用 deed/omen/bond/grudge；`mark` 可用于一次性 flag；去 AI 味；每卡 180–280 汉字。
- **E-06（20 张，16–24 岁）**：山门/宗门广场/舆图为主；「首小时每 1–2 年必有卡」；至少 5 张与第一次因果/第一次测灵根/第一件心事相关（不重复既有桥段）；`ageMin/ageMax` 覆盖 16–24。
- **E-07（24 张，场景补密）**：`library`（藏经阁）6、`alchemy`（丹房）6、`sword`（剑冢）6、`tribulation`（渡劫台）6；每张场景感强、有具体物；不撞同类。
- **E-08（24 张，暮年/收束）**：50–80 岁；`map`/`realm`/`tribulation`/`forest`；旧账上门、旧人最后一面、交代后事、把一件小事做完；避免重复 `a2e3_` 的回望卡。

**自检**：`node --check` + 临时统计（条数/id 唯一/前缀/字段齐/scenes 合法：`gate|map|plaza|library|alchemy|sword|realm|forest|tribulation`）；`node scripts/validate-content.mjs`；`node scripts/sim-events.mjs 40`。报告 `REPORT_E-06.md` 等。

### 3.3 E-09（审计，只报不改）

全事件池（474 + W3 新增）：按主题聚类找重复/撞车/低质/数值超标/年龄-场景失衡/一次性卡过多；给**可执行合并与改写表**（file + 原 id → 建议动作/合并到哪个 id）；标 P0/P1/P2。报告 `REPORT_E-09.md`；数据用脚本产出（在 `out/E-09/` 放脚本，命令写进报告）。

### 3.4 M-04 / M-05（心事，ext3/ext4）

**读**：`src/data_mind.js` 字段（`id/npc/title/say/need/cost/pay/keepsake/due/hint/when/scene/chain/step/after/weight/party`）、`MINDS_EXT`/`MINDS_EXT2` 现有 135 条（先 grep 桥段）。

**规范**：`need.key` 只可用 `visit_gate|visit_map|visit_plaza|visit_library|visit_alchemy|visit_sword|visit_realm|visit_tribulation|visit_forest|copy|herb|brew|craft_fu|battle`；`pay` 克制；有「做/不做/忘」的余地；`due` 默认 6–12；`id` 前缀 `mx3_`（M-04）/`mx4_`（M-05）；npc 用现有 36 人 id（含 N-06/N-07 新人——若使用新 NPC，须等 N-06/N-07 交付并写清依赖）；不撞已有桥段；每条约 120–200 汉字 `say` + 正文。
- **M-04（20 条）**：第二/三幕长线链式（`after` 二段：先一条起头，再 `after: 前一条 id` 一条）；40 岁后；带旧账/代价；尽量覆盖新人物与旧人物。
- **M-05（16 条）**：70 岁后/渡劫前；放下、托付、见最后一面、把东西还给谁；`when` 可用 `ageMin` 用法见现有条目。

**自检**：`node --check`；临时统计（条数/场景分布/id 唯一/need key/npc 存在）；`validate-content`；`sim-events 40`。报告 `REPORT_M-04.md` 等。

### 3.5 N-06 / N-07 / N-08（新人物，串行）

**读**：`src/data_people.js` 词条结构（`name,title,role,scene,art,intro,meet,bio,traits,like,hate,lines,gift,invite,join,combat`；`bio` 5 段 `at` 0/15/35/60/85；`lines` 0..4 五档；`gift` like/ok/hate；`invite` need/accept/refuse；`join`；`combat` role/power/atk/win/cover）；`docs/lore/new-people.md`（若有）与 `docs/naming-consistency.md`。

**N-06（4 人，`src/data_people_ext.js`）**：`PEOPLE_EXT`（对象：4 键）+ `PEOPLE_ORDER_EXT`（4 键顺序）。id/art 按总表；`role`/`scene` 自拟（scene 用现有合法场景）；每人 600–900 汉字（intro 40–70、bio 5 段含具体事、lines 5 档、gift/invite 各 3 句）；`combat` 数值与现有同档（参考 `PEOPLE` 现有条目，power 相称）；不得复用别人的 `art`；不得与旧人物关系抢戏；不写新系统字段。
**N-07（4 人，`src/data_people_ext2.js`）**：`PEOPLE_EXT2`/`PEOPLE_ORDER_EXT2`；同上规范。
**N-08（深化 8 人）**：只在 `data_people_ext.js`/`ext2.js` 内改这 8 人：每人 +2 处 `lines` 钩子（与账本/心事/结局呼应）与 1 条 `invite`/`join` 深化；不新增人物、不改 key/art。
**自检**：`node --check`；`node --input-type=module -e "import * as life from './src/life.js'; console.log(Object.keys(life.PEOPLE).length, life.PEOPLE_ORDER.length)"`（应 36 / 15）；`validate-content`；`sim-events 40`。报告 `REPORT_N-06.md` 等，含每人摘要与「与旧人物关系」。

### 3.6 S-06 ~ S-10（叙事设计/文本）

- **S-06**：读 `docs/lore/endings-2.md`（S-04 交付）与 `RULINGS` Q4；产出 12 类结局最终条件表 + 判词（每类 3 条，风格对齐 `data_fate.js` 现有判词）+ 达成路径 + 给 K-07 的变量表（`endingOf` 可用的 state 字段：`realm`、`tribulation.ok`、`age`、账本 `ledgerMood`、三问结果、`karma`、`way`、`fate` 等）；s14/s15/s16 改为境界/渡劫 + 年龄双条件（不再只靠 56/58/63 岁）。`docs/lore/endings-2-final.md`。
- **S-07**：读 `docs/lore/main-quest-2.md`（S-02）、`docs/lore/main-quest-2-cards.md`（S-05 第一批）；产出第二批 +20–25 节点卡（id/title/body/options/effects/trigger/所属章；可直接被 K-08 转成 `CHAPTER_CARDS`/`STORY`）；与现有 18 节点衔接、旧档能续。`docs/lore/main-quest-2-cards-2.md`。
- **S-08**：20 条支线/活法分支（每条：触发、3 步、代价、钩子、**不写新系统**——用现有事件/账本/心事/结局表达）。`docs/lore/sidequests-and-lives.md`。
- **S-09**：8 位新人物小传+关系网+与 28 位旧人物/账本/心事交叉表（含 1–2 个「关系冲突」预警给 N-08/A-14）。`docs/lore/new-people-2.md`。
- **S-10**：W4 内容主题蓝本（事件/心事/账本主题矩阵 + 去撞车表 + 每场景密度目标 + 每类目标条数）；参考 A-01/E-05/A-11 数据。`docs/lore/w4-content-blueprint.md`。
- 自检：结构完整、每个 ID/条件可落地、与现有事实不矛盾；报告 `REPORT_S-06.md` 等。

---

## 4. 审计卡（A-11 ~ A-15，只报不改）

- 报告 `docs/handoff/REPORT_A-<ID>.md`；必须含**命令 + 原始数据**（脚本放 `out/<ID>/` 或 `scripts/` 新增且不覆盖现有）；按 P0/P1/P2 排序；给可执行建议；**不改 `src/`**。
- **A-11**：读 `RULINGS_2026-12-15.md` D-1/D-2/D-3；在 `scripts/sim-events.mjs` 基础上自写 `out/A-11/sim.mjs`（或 `scripts/sim-reach.mjs` 新文件）跑 300 世，输出：med 开链率/回响率、渡劫台到达率/成功率、不可达卡（总数+按原因分桶）、单世卡数分布、首小时事件数；并给「改前（RULINGS 数字）→ 改后」对比表（改前数字来自 A-01 报告/RULINGS；改后用当前 `src`）。
- **A-12**：首小时/前 60 分钟脚本 v2 + 卡点清单；用线上站（`https://xiuxian1-a10.pages.dev`）或 `docs/assist-input/` 12 张实机截图 + 源码推演；产出 0–60 分钟逐分钟预期（每个节点/事件/选项数）、现存断点 P0/P1、以及给 K-04/K-13 的可执行建议。
- **A-13**：12 类结局可达性：判定表（条件/年龄/境界/账本/三问/变量）、枚举/模拟覆盖、死路清单；接 S-06 定稿表（S-06 未到就先按 S-04 报，标「待 S-06 定稿复核」）。
- **A-14**：人物/心事/账本/结局一致性 v2：`PEOPLE` 36（含 8 新人）× `PEOPLE_ORDER` 15 × `MINDS` 171 × 26 链 × 结局；输出冲突/漏接/称谓不一致矩阵与修复建议；N-06/N-07 出稿后再做。
- **A-15**：数值/经济/时长 1000 世压力测试：单世卡数/时长（目标 5–8h）、最优策略、通胀/寿元/道行曲线、首轮完成率、全收集时长（目标 10–15h）、建议参数；报告附表格。

---

## 5. 包装卡（P-15 ~ P-19，只写文档，不改源码/README 正文可给替换表）

- **P-15**：全站措辞/口径一致性表（version 0.1.0 vs README 入口表 vs 六机制/四机制+a 二阶段 vs 实景/后山秘境命名 vs 线上实有页面清单）；逐条 file:line + 建议替换；**不改源码**。`docs/packaging/P-15-consistency.md`。
- **P-16**：试玩方案 v2：30–45 分钟脚本、任务清单、观察表、问卷（含「愿再开一世/愿推荐/愿望单/价格心理」）、招募与激励；对齐 deep-dive §10 Go/No-Go 指标；`docs/packaging/P-16-playtest-plan.md`。
- **P-17**：本地化评估：英文页优先级、术语表、翻译量估算、成本/风险、首批范围建议（接 P-13）；`docs/packaging/P-17-localization.md`。
- **P-18**：Demo 内容清单（首小时到哪、含哪些系统/链/结局/心事）+ CHANGELOG v0.2 归并（按 W1/W2/W3 分组，可直接贴商店）+ 版本号规范；`docs/packaging/P-18-demo-and-changelog.md`。
- **P-19**：社区/Devlog 落地执行包：3 篇 Devlog 成稿（1500–2500 字/篇）+ 1 条 60s 短视频镜头表 + 发布素材清单与排期（接 P-07/P-12）；`docs/packaging/P-19-community-execution.md`。
- 自检：与现项目事实一致（不写没做的）；引用文件名/数字对得上；报告 `REPORT_P-15.md` 等。

---

## 6. 代码卡细则（K 轨）

**通用**：只改卡里列的 `文件`；先读 `docs/handoff/REPORT_K-01.md`、`R-K-01.md`、`RULINGS`、`CLOUD_OPS` §3；克隆里**不能构建/实机** → 交付：完整文件 + 改动说明（锚点 file:line、改前/改后行为、回滚方法）+ 可在 Node 里跑的测试脚本 + `node --check`；实机验收由 lead 做；报告 `REPORT_K-xx.md`。**不要引入新依赖**（除 K-14 桌面/Steam 线注明且不引运行时依赖）。改 `src/life.js`/`src/scenes.js` 的卡**必须按顺序**；每次只交一张，等 lead 合并且 `git fetch` 后再开下一张。
**每张 K 卡报告至少写**：目标、改动文件清单（含行号区间）、行为变化（用户可见）、自测命令与输出、已知风险/回滚、需要 lead 实机确认的点。

- **K-01R**（先做）：① Q6 推掉好感 −3→−8：`src/life.js:4350` note 文案、`src/life.js:4418-4422` `addFavor(state, e.who, -3)`→`-8`、注释 L4311-4312 同步、`src/scenes.js` 账本选项提示/文案（`data-lg-act` 处）同步、`scripts/release-check.mjs` 若有无需改；② Q7 链账保护：按 `REPORT_K-01.md` 与 `RULINGS §七 Q7`，链账在回响卡露面之前不得被「提前了结/缓/推」吃掉——建议：在 `ledgerOffers` 对 `e.chain && !e.chainSeen`（或等价的「链回响未露面」标记）把 `settle/roll/refuse` 置 `ok:false` 并给 note（只留「等它找上门」/或允许保留不动），`ledgerAct` 同步校验；`ledgerEventFor`/`ledgerAdd` 里在有链回响被触发时置 `chainSeen`（或已有机制）；③ `scripts/test-ledger.mjs` 入库（K-01 的 149 条用例可整理为 Node 断言，`node scripts/test-ledger.mjs` 退出 0），报告附输出。锚点：`src/life.js:4314 ledgerMood`、`:4326 ledgerOffers`、`:4355 ledgerAct`、`:4428 ledgerEventFor`；`src/scenes.js` 搜 `data-lg-act`；`RULINGS_2026-12-15.md` Q6/Q7。
- **K-04**：首小时 + HUD 精简 + 可读性 + 引导。现状：`#hud-btns` 6 个 + `#hud-more` 8 个 + 顶栏；目标 ≤8 主入口（人物/心事/因果/袋子/破境/更多 + 回舆图/后山秘境收进「更多」）；正文 ≥18px/行距 1.7；`?guide=1` 可重看；首 60 秒内第一次因果记忆点（提示/必出桥段由 lead 数据侧配合，先做 UI/引导）；用 `docs/assist-input/` 截图对照。改文件：`scenes.html`、`src/scenes.js`、`src/main.js`、`index.html`。报告列改动前后布局/尺寸。
- **K-05**：存档健壮性（`src/save-keys.js` 现有 `flushSaveFromDisk/readSave` 被外部写入调用，改时保留语义）；多档/自动备份/导出导入/坏档恢复；破坏测试脚本；旧档迁移不丢。改文件：`src/save-keys.js`、`src/scenes.js`、`scenes.html`、`src/main.js`。
- **K-06**：性能与包体（与 lead 配对）：`vite.config.js`/`scripts/`/`index.html`/`src/main.js`；先看 `scripts/release-check.mjs` 与 `docs/release-grade-deep-dive.md` §7.5；给方案+patch+前后对比（文件体积/首屏请求数/懒加载表）。不直接改线上。
- **K-07**：结局 12 类（S-06 定稿后）：`endingOf`/`tribScore`/结局页/判词/图鉴；旧存档语义不变；枚举测试 12 类可达。改文件：`src/life.js`、`src/scenes.js`、`src/data_fate.js`（按需）。
- **K-08**：主线 2.0 接线（S-07 后）：`src/data_chapters.js`、`src/life.js`、`src/scenes.js`；节点 18→≥45；`sim-story 200`、`check-chain` 过；旧档能续。
- **K-09**：多周目/传承/前世账 2.0：`src/life.js`、`src/scenes.js`、`src/data_ledger.js`；Node 测试。
- **K-10**：移动端/触控/窄屏：`scenes.html`、`src/scenes.js`、`src/pano.js`；390/768/1024 断点；触控 ≥40px；无横向滚动；报告列测试矩阵（lead 实机）。
- **K-11**：无障碍/设置/键位：`scenes.html`、`src/scenes.js`、`src/main.js`、`index.html`；设置持久化；键盘全流程；字号档/减少动效/对比。
- **K-12**：音频系统：`src/bgm.js`、`src/scenes.js`、`src/main.js`、`scenes.html`；音量/静音/切换/自动播放策略/字幕旁白；不卡主线程。
- **K-13**：新手引导/教程：`src/scenes.js`、`scenes.html`、`src/main.js`、`index.html`；首 10 分钟步骤、可跳过/重看、不阻塞主流程。
- **K-14**：Steam 集成/成就/云存档适配：`desktop/`、`scripts/build-desktop.mjs`、`docs/DESKTOP.md`（按 K-02 现状）；无 Steam 优雅降级；成就清单用 P-11；离线可用。
- **K-15**：错误捕获/诊断面板/日志导出：`src/main.js`、`src/scenes.js`、`scenes.html`、新 `src/diag.js`。
- **K-16**：发布脚本再工程（与 lead 配对）：`scripts/publish.sh`/`scripts/`；增量/回滚/灰度；保留安全门；交付 patch + dry-run 方案，lead 审核后合并。
- **K-17**：账本二阶段（转/替还/以命抵）：`src/life.js`、`src/scenes.js`、`scenes.html`、`src/data_ledger.js`；选项与面板接入，Node 测试（含旧档兼容）；数值按 RULINGS 口径；K-07/K-08 之后做。

---

## 7. 派单建议（把 45 张卡分给 8–12 个云端助手；每人一串，按顺序做）

| 助手 | 卡片串（按顺序） | 说明 |
|---|---|---|
| 1 | C-10 → C-11 → C-12 | 账本链 3 条（3 个 ext 文件，互不重叠） |
| 2 | C-13 → C-14 → C-15 | 账本链 3 条 |
| 3 | E-06 → E-07 → E-08 | 事件 68 张（3 个 ext 文件）；先交 10 张样板 |
| 4 | M-04 → M-05 → E-09 | 心事 36 条 + 事件审计 |
| 5 | N-06 → N-07 → N-08 | 人物串行（N-06/N-07 可拆给两人并行，N-08 后做） |
| 6 | S-06 → S-07 → S-08 | 结局定稿 → 主线第二批 → 支线设计 |
| 7 | S-09 → S-10 | 新人物设计 → W4 蓝本（S-09 可与助手 5 并行） |
| 8 | A-11 → A-12 → A-13 | 审计 3 连（A-13 等 S-06 或按 S-04 先报） |
| 9 | A-14 → A-15 | 一致性审计（等 N 轨出稿）+ 1000 世压力测试 |
| 10 | P-15 → P-16 → P-17 | 包装 3 张 |
| 11 | P-18 → P-19 | 包装 2 张（另可接 A-04 类审计） |
| 12 | K 轨串行：K-01R → K-04 → K-05 → K-13 → K-10 → K-11 → K-12 → K-07 → K-08 → K-09 → K-15 → K-17（K-14、K-16、K-06 另派或 L 轨自己） | 代码线最慢，建议 2 人接力（一人 K-01R/K-04/K-05/K-13/K-10/K-11/K-12；一人 K-14/K-16/K-06，等前者合并后接 K-07/K-08/K-09/K-15/K-17） |

- **首日就能发**：C-10..C-15、E-06..E-08、M-04、M-05、N-06、N-07、S-06..S-10、A-11、A-12、A-15、P-15..P-19、K-01R、K-04、K-06、K-14、K-16（共 32 张互不依赖）。
- **等前置/等合并**：N-08（N-06/07 后）、E-09（可早做，含 W3 新卡后补一版）、A-13（S-06 后）、A-14（N-06/07 后）、K-05/K-13/K-10/K-11/K-12（K-04 后）、K-07（S-06 + K-01R）、K-08（S-07 + K-07）、K-09/K-15/K-17（K-01R 后，按序）。
- **给助手的话术**：把 `START_HERE_CLONE.md` + `TASKS_WAVE3.md` 里对应卡片 + 「只做你的卡、先交样板、推 deliver/<ID> 分支、报告写清」发给它即可；不需要它看别的内容。

---

## 8. 验收与回执（lead）

- 内容卡：条数足 + `validate-content` ERROR 0 + `sim-events 40` 不崩 + 数值/桥段/文风达标 + 报告齐；样板先反馈。
- 设计/包装卡：结构完整、可执行、与项目事实一致、不夸大、有模板/清单；引用数字对得上。
- 审计卡：有命令/原始数据、按严重度、可执行建议、不改源码。
- 代码卡：只改负责文件、`node --check`、自测脚本全过、旧档兼容、锚点/回滚说明齐、lead 实机通过后写 `R-<ID>`。
- lead 每日 10:00 检查（`CLOUD_OPS` §7）：`git ls-remote` 看 `deliver/*` 分支 / `inbox/`；合并→构建→`validate-content`/`sim-events`/`release-check`→实机（必要时）→发布→回执 `docs/handoff/receipts/R-<ID>.md` + `LEAD_NOTES.md`；返工卡记 `R-<ID>`（写清必改项）。
- 回执与下一波：W3 全部/大部分验收后，lead 在 `LEAD_NOTES` 写 W4（剩余 K、主线第三批、多语言、Demo 试玩反馈）派单。

---

## 9. 数量核对（W3 完成后目标）

| 指标 | 现在 | W3 增量 | 完成后 | 目标 |
|---|---|---|---|---|
| 事件 `EVENTS` | 474 | +68 | 542 | 450–550 ✅ |
| 心事 `MINDS` | 135 | +36 | 171 | ≥90 ✅ |
| 人物 `PEOPLE` | 28 | +8 | 36 | 35–40 ✅ |
| 账本链（openers） | 26 | +6 | 32 | 9–12 主链（18 链）✅ |
| 主线节点接线 | 18 | 按 S-07 后 K-08 | ≥45 | 45–60（K-08 后达标）|
| 结局类 | 7 | 12 类（S-06+K-07） | 12 | 10–12 ✅ |
| 正文规模（src 汉字） | ≈23.9 万 | ≈+8 万 | ≈32 万 | 25–35 万 ✅ |
| 账本机制 | 4 | +2（K-17） | 6 | 6 ✅ |
| 代码线 K-04..K-17 | 0 | 14 张 | 14 | 发售级缺口补齐 |

> 合计 W3 约占剩余 backlog 工作量的 45–55%；W4 余项为：主线第三批/新结局润色、多语言、Demo 试玩反馈迭代、Steam 页最终稿、K-06 实测收尾、K-16 灰度/回滚实测等。

---

## 10. W3 之后（W4 → 发售）

- W3 收尾后，路线与 W4 任务池见 **`docs/handoff/ROADMAP_W4_RELEASE.md`**（W4–W8 阶段、差距矩阵、W4 任务池、Go/No-Go、待拍板）；W4 正式卡 `TASKS_WAVE4.md` 由 lead 在 W3 验收后发布，先不要派 W4。
- W3 出口：45 卡验收/合入（19:35 复核：41/45 已见；缺 K-06/K-14/K-16/K-17）→ K-07/K-08/K-09/K-15/K-17 实机 → 0.2.0 上线。
