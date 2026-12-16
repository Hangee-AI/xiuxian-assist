# W4 第二轮派单（2026-12-16 13:00）· 给团队助理 / 分配者

> lead · 基线 `main` = W4 合入后最新（含 C-16 最终 / C-17 / N-15 4/4 / S-11..S-18；见 `LEAD_NOTES.md` 顶部）
> 先说结论：**W4 还有 27 张内容卡 + 8 张审计 + 9 张包装 + 3 张资产 + 11 张已解锁 K 卡可派**。按 §3 的六批派；每批 6–9 人并行，别一次开 30 个会话（额度容易 4042/3003）。上一批已验收的卡**不要重派**（§1）。

## 0. 开工 3 步（每次派单前）

1. 更新镜像：`git fetch origin && git reset --hard origin/main`（最新 main 应含 `data_ledger_ext18..25.js`、`data_events_ext9..14.js`、`data_mind_ext6..9.js`、`data_people_ext4/over..over5/pair_ext` 桩与接线；`zongzhu`/`dan_granny`/`swordmaid`/`steward`/`lib_clerk`/`measure_elder`/`lib_scribe`/`fu_shopgirl` 全部是**真 id**，不再用占位）。
2. 基线自检：`node scripts/validate-content.mjs` 应 ERROR 0 · WARN 2；`node scripts/test-ledger.mjs` 应 222 PASS。
3. 读 `TASKS_WAVE4.md` §3（内容）/§4（审计包装资产）/§6（K 轨）里对应卡的细则；模板与红线见 `START_HERE_CLONE.md`。

## 1. 已验收并合入（不要重派）

- W4 样板批：C-16（已换回真 `zongzhu`）、C-17（`oldblade` 守剑婢链）、N-15 4/4、S-11..S-18 全 8 篇 → 全部通过并已合入 main。
- 回执：`docs/handoff/receipts/R-C-16.md`（最终）、`R-C-17.md`、`R-N-15.md`（最终）、`R-S-11-18.md`、`R-E-10.md`、`R-M-06.md`。
- 上一批进行中（不重派，等回执/收口）：A-16、P-20、L-01、K-19（3003 失败，见 §3 批 6）、E-10（放量中）、M-06（补齐中）。

## 2. 内容轨 · 立即开工（27 张）

### 2.1 账本链 8 张（C-18..C-25，每张 3 卡链 ×3 选项，约 1,200–1,600 汉字）

| 卡 | 文件 | 链 / 人物 | 要点 |
|---|---|---|---|
| C-18 | `src/data_ledger_ext18.js` | 内门掌事·红姑 `steward`「差事 / 人情 / 内门」 | 新人物；真实 id |
| C-19 | `src/data_ledger_ext19.js` | 藏经阁老执事 `lib_clerk`「抄经 / 借书 / 还书」 | 与 K-08 抄经、A-15 抄书少年不撞 |
| C-20 | `src/data_ledger_ext20.js` | 测灵执事 `measure_elder`「测灵 / 复测 / 改命」 | 接灵根/测灵根设定（别改判定数值） |
| C-21 | `src/data_ledger_ext21.js` | 丹婆 `dan_granny`「药圃 / 旧炉 / 一炉丹」 | 与炼丹房/药圃既有文本一致 |
| C-22 | `src/data_ledger_ext22.js` | 抄书少年 `lib_scribe`「抄书 / 代笔 / 偷书」 | 与 N-16 顾青/画师区分 |
| C-23 | `src/data_ledger_ext23.js` | 守台老人 `laozu` 第二链「台前 / 问心 / 最后一问」 | **新主题**，不重复第一链（第一链在 `data_ledger_ext*` 既有文件里） |
| C-24 | `src/data_ledger_ext24.js` | 周砚 `zhouyan`「同门 / 对手 / 最后一课」 | **`who:'zhouyan'` 已放行**（validator 允许 RIVAL_ID）；`zhouyan` 不在 `PEOPLE`，**不要**加进 PEOPLE；账本显示用 `name`，人物跳转已支持 |
| C-25 | `src/data_ledger_ext25.js` | 山脚阿婆 `w_03` 第二链「茶摊 / 等人 / 最后一碗」 | 新主题，不重复第一链 |

要求同 C-16/C-17：`once:true, sig:true` 开头（首次必触发）、3 选项都有代价（不白给）、`ledgerAdd/next()` 与既有 `lg_lend_*` 同构、账 id 稳定（`lg_<chain>_<who>` 风格）、不新增系统字段。

### 2.2 事件 6 张（E-11..E-16，共 109 张）

| 卡 | 文件 | 数量 | 要点 |
|---|---|---:|---|
| E-11 | `src/data_events_ext9.js` | +18 | 中段 30–55 岁；map/plaza/library/alchemy/sword/forest；旧账/旧人/立身/身份焦虑 |
| E-12 | `src/data_events_ext10.js` | +20 | 暮年 60–80 岁；map/realm/tribulation/forest；交代后事/最后一件小事/旧账上门 |
| E-13 | `src/data_events_ext11.js` | +21 | 场景专供：藏经阁/丹房/剑冢/渡劫台/符山/阵眼/百宝阁 各 3 张 |
| E-14 | `src/data_events_ext12.js` | +16 | 回响/前世账/传承（与 K-09/K-17 呼应；`once`/跨世记忆；不要重复既有回响文案） |
| E-15 | `src/data_events_ext13.js` | +18 | 情义/人物关系（结伴/交心/决裂/送别；与人物与心事呼应；npc 用现有 id） |
| E-16 | `src/data_events_ext14.js` | +16 | 奇遇/彩蛋/特殊条件（`when` 可用、低位触发、冷门场景） |

口径：id 前缀 `a2e9_`..`a2e14_`（或按文件既有约定）；`ageMin/ageMax` 必填；不与 E-06/E-10 撞题材；`text` 两句以内一屏；奖励/代价走既有字段（`addLingshi/gainMerit/addItem/addFavor` 等）；标题不许重名。

### 2.3 心事 / 人物收口与放量（10 张）

| 卡 | 文件 | 数量 | 要点 |
|---|---|---:|---|
| M-06（收口） | `src/data_mind_ext5.js` | 补齐 16 条 | 8 新人（`zongzhu`/`lib_clerk`/`measure_elder`/`dan_granny`/`swordmaid`/`lib_scribe`/`fu_shopgirl`/`steward`）每人 1 条二段线 + 旧人 8 条二段；**把占位 `shen`/`xiao` 换成真 id**（原稿保留在分支 `ec0f7b4`）；"二段线"口径=每人 1 条 |
| M-07 | `src/data_mind_ext6.js` | +18 | 重点旧人（小满/沈三/青梧/白棠/裴七/绛衣/赵阈/陈执事/沈红绡）二/三段 |
| M-08 | `src/data_mind_ext7.js` | +16 | 长线/跨世/传承（`after` 链、前世账、把话留给下一世） |
| M-09 | `src/data_mind_ext8.js` | +16 | 结局前/大限前/渡劫前（70 岁后；放下/托付/见最后一面） |
| M-10 | `src/data_mind_ext9.js` | +16 | 三途/魔道/场景专供（丹/符/阵/歪路；library/alchemy/sword/fu/zhen/realm） |
| N-16 | `src/data_people_ext4.js` | 4 人 | `noble_lady` 洛清（c_06）、`red_blade` 宋绫（c_07）、`painter` 顾青（c_08）、`night_walker` 阿九（c_09）；字段同 N-15（bio 5 段/lines 5 档/gift/invite/join/combat） |
| N-09 | `src/data_people_over.js` | 3 人 | 小满 `xiao`/沈三 `shen`/绛衣 `jiangyi`：各 `bioExtra` 2 段 + `lines` 2/3/4 + 1 处 invite 或 combat 深化 |
| N-10 | `src/data_people_over2.js` | 3 人 | 卖符的人 `fu`/赵阈 `zhao`/陈执事 `chen` |
| N-11 | `src/data_people_over3.js` | 3 人 | 守剑人 `nvzi`/守台老人 `laozu`/沈红绡 `lv_02` |
| N-12 | `src/data_people_over4.js` | 4 人 | 执法长老 `elder_03`/师叔 `lv_04`/哑剑客 `w_08`/山脚阿婆 `w_03` |
| N-13 | `src/data_people_over5.js` | 4 人 | 说书人 `w_06`/盲厨子 `w_09`/商队女子 `w_13`/游方老道 `w_12` |
| N-14 | `src/data_people_pair_ext.js` | 3 对 | `PAIR_BONDS` 扩 3 对（如 小满×陈执事、白棠×青梧、沈三×赵阈）；写彼此牵绊/共同事件/结伴效果，各 2–3 句 |

注：N-09..N-13 用 `bioExtra`/`lines` 叠加字段（`data_people.js` 末尾 over 合并已接线）；**不要**改原 `data_people.js` 或整个 `PEOPLE` 对象，只写对应 over 文件。E-10 放量（`src/data_events_ext8.js` 10→20 张）继续；`early:true` 只留 2–4 张山脚小事类，窗口可拉到 16–26，`chain:true` 只 1 张。

## 3. 六批派单建议（6–9 人并行 / 批；优先内容）

- **批 1（8 人）**：C-18、C-19、C-20、C-21、C-22、C-23、C-24、C-25（各 1 链）。
- **批 2（7 人）**：E-11、E-12、E-13、E-14、E-15、E-16；N-16（4 新人）。
- **批 3（9 人）**：M-07、M-08、M-09、M-10；N-09、N-10、N-11、N-12、N-13。
- **批 4（8 人）**：A-17（3000 世可达性/经济/时长，基于当前 main 与 `scripts/sim-*`；W3 内容与 K 轨已合，跑的是最新基线）、A-18（性能/兼容/移动/长时；可线上实测 + 静态包体表）、A-19（12 结局+三问+判词通审）、A-20（商店/README 口径 v2）、A-21（授权/合规/资产台账）、A-23（人物/心事/链/结局可达性矩阵 v2）、A-24（数值/经济平衡审计）、A-25（全站文案校对 v2）。
- **批 5（9 人）**：P-21、P-22、P-23、P-24、P-25、P-26、P-27、P-28、P-29；L-02、L-03、L-04（可与 P 并行，各 1 人）。
- **批 6（K 轨，1–2 人按序 + 可并行）**：K-21（首小时脚本验收，独立）→ K-26（成就）→ K-27（多档存档）→ K-28（无障碍/键位/字号）；可并行的：K-18（Demo 打包；S-12 已交、`?demo=1` 方案）、K-20（试玩 JSON 导出；K-15 已合）、K-22（桌面收官；K-02 已合，`desktop/` 在镜像里）、K-29（移动端收口；K-12 已合）；W3 遗留：K-14（Steam 接入）、K-16（发布脚本再工程）可另起 2 人。**未解锁不要派**：K-23（等 K-06/lead）、K-24（等试玩）、K-25（等用户拍板）、K-30（等 K-14/K-22/K-26）。
- 收口项（不占新会话）：E-10 放量、M-06 补齐 → 由原负责人继续，若原会话已断则新开 1 人接（附旧分支 sha）。

## 4. 给团队助理的转发消息（可直接贴）

> 灵墟 W4 二轮派单已发，见 `xiuxian-assist` 的 `docs/handoff/DISPATCH_W4_ROUND2.md`（先 `git fetch origin && git reset --hard origin/main`）。上一批 C-16/C-17/N-15/S-11..18 已验收合入，不要重派。请按六批派：
> ① 内容链 8：C-18..C-25（各 1 人；C-24 周砚用 `who:'zhouyan'` 真值）；
> ② 事件 6：E-11..E-16 + N-16；
> ③ 心事/人物：M-07..M-10、N-09..N-13；
> ④ 审计 8：A-17、A-18、A-19、A-20、A-21、A-23、A-24、A-25（A-16 若已断可重派 1 人）；
> ⑤ 包装/资产：P-21..P-29、L-02..L-04（P-20/L-01 若已断可重派）；
> ⑥ K 轨：K-21→K-26→K-27→K-28，以及并行 K-18、K-20、K-22、K-29、K-14、K-16；
> 收口项：E-10 放量到 20、M-06 补齐 16 条（真 id，换掉占位）。
> 每张仍走 `deliver/<ID>` + `REPORT_<ID>.md`，自检 `node --check` + `validate-content`（ERROR 0）后交付；样板卡先交第一版等 R 再放量。额度 4042/3003 就停、保留已交付分支，回报「已交清单+未交卡号」给用户/lead，不要自动重试。基线：`main` 最新；校验基线 ERROR 0 · WARN 2、test-ledger 222 PASS。

## 5. 验收与回执

- 回执文件：`docs/handoff/receipts/R-<ID>.md`；报告：`docs/handoff/REPORT_<ID>.md`；分支名：`deliver/<ID>`（不要用别的名字）。
- 只改自己卡对应的独占文件 + 自己的 REPORT（见 `TASKS_WAVE4.md` 各表）；不要动 `src/life.js`/`src/scenes.js`/别的 ext 文件；不要写 `dist/`。
- 占位政策：C 轨/内容轨一律用真 id；若依赖未到，先在报告写「占位方案 + 替换清单」，不要硬等。
- 每张交付报告需含：逐条对卡面、条数统计、自检原始输出（`node --check`/`validate-content`/`sim-events` 等尾部）、依赖/待 lead 定事项、已知不足。
- 我（lead）会在 24–48h 内回 `R-<ID>`；合入后统一推 main 并更新 `LEAD_NOTES.md`。

## 6. 当前状态（12-16 13:00 快照）

- 线上：0.2.0（发布树 `9fc8ab8`，`index-K3gwI_Uh.js`）。
- main：W3 全并入 + K-17 + W4 样板（C-16 最终/C-17/N-15 4/4/S-11..18）已合入；镜像 main/assist 同步中。
- 未交付：C-18..C-25、E-11..E-16、M-07..M-10、N-09..N-14/N-16、A-17..A-25（A-16 进行中）、P-21..P-29（P-20 进行中）、L-02..L-04（L-01 进行中）、K 轨已解锁 11 张；W3 遗留 K-14/K-16（K-06 由 lead 本地做）。
- 下一步由 lead 做：W4 后续卡验收/合入、K-06、0.3.0 发布、试玩与包装收口。
