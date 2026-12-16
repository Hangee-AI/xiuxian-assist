# REPORT_S-20 · 新玩法数值与界面规格（行动 / 斗法 / 丹道 / 命格 / 寻物）

- 卡：S-20 ｜ 轨：S（设计文档） ｜ 正文提交：`3c92725`（`3c92725027661be7944fdcf3bc109ecd6646b35b`）；修订提交：`0d70a4e`（`0d70a4e45d9b840d3b6de946ed52db190090e208`，补全 S-15 节令节点列举）
- 分支：`deliver/S-20` ｜ 基线：`origin/main` @ `e2a579f`（开工 `git fetch origin && git reset --hard origin/main`，最新即 `e2a579f`）
- 交付：`docs/handoff/S-20-gameplay-spec.md`（新增，940 行，**11,183 个汉字**）＋本报告
- 改动范围：只写上述两份文档；`src/`、`scripts/`、入口 HTML、构建与发布文件零改动；未碰任何热文件。
- 上游已读：S-11 `docs/lore/main-quest-2-cards-3.md`（15 节点 / 30 卡 / 75 选项）、S-15 `docs/lore/main-quest-3.md`（40 节点）、S-19 `S-19-fun-design.md`（共享盘副本，20 条；main 未合入）。

## 给用户的三行话

- 交了：`docs/handoff/S-20-gameplay-spec.md`，把行动 / 斗法 / 丹道 / 命格 / 寻物五系统的数值、状态机、API、存档字段、UI 线框、验收一次写清，并给 S-19 二十条逐条标了落点。
- 自检：`node /tmp/check-s20.mjs` PASS（五章六项齐全、6 行动 / 12 对手 / 12 丹方 / 4 火候 / 12 命格 / 12 道纹 / 5 景、引用节点缺失 0、禁用词 0）；`validate-content` ERROR 0 · WARN 2。
- 想请 lead 定：G-02 新 `duel.js`、I-05 新 `fate.js/data_fate.js` 与 main 现有文件撞名（本稿给了替代名 `trial_duel.js`、`fates.js/data_fates.js`）；G-03 火候四档名与 S19-05「正好」不一致；斗法主按钮 3 个 vs 卡面 6 动作。

## 完成内容（逐条对卡面）

| 卡面要求 | 本稿落点 | 说明 |
|---|---|---|
| 五系统数值 | §1.1、§2.2–2.3、§3.2–3.4、§4.2–4.3、§5.2–5.3 | 具体到百分比、格数、灵石、年数、成色档 |
| 状态机 | §1.3、§2.6、§3.6、§4.4、§5.4 | 每系统一段文字流程图 + 守卫条件 |
| API | §1.4、§2.6、§3.6、§4.5、§5.4 | 函数名、参数、返回结构；只读现有 helper 已列表 |
| 存档字段 | §1.5、§2.7、§3.5/3.7、§4.6、§5.5 | 只挂 `state.life.*` 六组新字段，`ensure()` 给默认，不新增存档键 |
| UI 线框 | §1.6、§2.8、§3.8、§4.7、§5.6 | 桌面 1440 与 390×844 两档；按钮写法、代价与结果文字 |
| 验收 | §1.7、§2.9、§3.9、§4.8、§5.7 | 每系统列结构/模拟/实机/截图验收线；测试脚本用例数 |
| S-19 相关条目落点 | §6 全部 20 条 | S19-01/02/15→斗法；S19-05/11→丹道；S19-13→命格；S19-17→寻物；S19-03/10/18/19→行动；S19-16→全局选项口径；S19-20→斗法 chips/演出钩子 |
| 与 S-11/S-15 不撞车 | §7.1–7.3 | 只列只读引用与避让；不重写任何 `q3_*` / `mq3_*` 正文或旗标 |
| 去 AI 味 | §0.6 + 全文 | 写物件、动作、价钱；禁用词扫描 0 |

### 五个系统的一句话口径

- **行动（G-01）**：6 个年度行动 `rest/travel/visit/work/explore/heal`，每年 1 次；首年三张牌（测灵根推荐 / 挑水 / 扫阶）对齐 S19-18；`work` 三张纸条对齐 S19-03；`heal` 对齐 S19-19；`l.act.doneYear` 防重复结算；`ch1_coal` 19 岁不动。
- **斗法（G-02）**：12 对手、5 回合、6 动作（攻 / 守 / 借势 / 用符 / 服丹 / 退）＋报保人；退三档代价对齐 S19-02，报保人阈值 35 / 茶水钱 1 对齐 S19-15，`lg_inner_guarantor` 到期对齐 S19-01；纯状态机 API + 可注入种子。
- **丹道（G-03）**：四档火候（文火 / 武火 / 猛火 / 三煨），12 张方全指向现有 `r_*` 与 `p_*/t_*`；猛火失败逐项对齐 S19-05（−25% / +1 成色 / 伤 +1 / 悟 +1 / 有陈炉灰掉 `p_huiqi`）；卖丹沿用现有价与 `sellPills`；`extraMod` 给 S19-11 旧炉留钩子。
- **命格（G-05→I-05）**：12 命格每张 1 利 1 缺、开局三选一可跳过；12 道纹每 5 年三选一、每世最多 6 次；统一走 `fates.mod(state, key, base)`；不碰现有 `src/data_fate.js` / `l.fate`（命里人）。
- **寻物（G-04）**：五景各 4–6 步、每步 2 选；1 年寿元 / 气力 6 / 伤 0..3；三种信物不进 `bag`，3 件换 1 件、不足半份、伤 ≥2 扣 1 件，逐项对齐 S19-17；`l.shijing.run` 落盘可续；不动 `observe.js` / `l.obs`。

## 关键撞名与处置（已写进正文 §0.3）

1. **G-02 新 `src/duel.js`**：main 已有 878 行 `src/duel.js`，被 `src/dsl.js:10`、`src/scenes.js:8` 引入做大比/演武场动作斗法。本稿规定新卡牌斗法放 `src/trial_duel.js`，不覆盖旧文件；且不调用 `life.duelSettle()`（避免重复扣年），胜场写 `l.battle.wins` 保持 `swordRankOf` 生效。
2. **I-05 新 `src/fate.js` + `src/data_fate.js`**：main 已有 `src/data_fate.js`（命里人，`src/life.js:113` 引入）与状态 `l.fate`。本稿规定用 `src/fates.js` + `src/data_fates.js`，状态用 `l.mingge` / `l.daowen`。
3. **G-03 火候四档 vs 现有三档**：`data_dan.js` 是 `small/right/big`（火小/正好/火大）；本稿定 `wen/wu/meng/sanwei`（文火/武火/猛火/三煨），保留映射 `small→wen / right→wu / big→meng`，并标注 S19-05 的「正好 / 武火」读法差异，待 lead 定名。
4. **G-01 vs 现有 `YEAR_POOL`**：`life.js:9854` 已有 12 张年度牌和 `yearChoices/pickYear`。本稿保留这两个函数给旧档与现有测试，不用它们进新底栏；是否迁移进 `data_actions.js` 列为待定。
5. **G-04 主入口**：`shijing.html` 已有独立 3D 页；主游戏 `realm` 面板是另一套寻信物。本稿不新增 HTML，从 `realm` 面板/更多链过去，等 lane S。

## 计数

| 项 | 实测 |
|---|---:|
| 交付文档 | `docs/handoff/S-20-gameplay-spec.md` |
| 行数 / 汉字 / 非空白字符 | 940 / 11,183 / 39,981 |
| 五系统章节 | 5（行动 / 斗法 / 丹道 / 命格 / 寻物） |
| 每系统六项（数值 / 状态机 / API / 存档 / UI / 验收） | 5 × 6 齐全 |
| 年度行动 | 6（rest / travel / visit / work / explore / heal） |
| 斗法对手 | 12（`foe_sword_spirit` … `foe_trib`） |
| 可炼丹方 | 12（10 丹 + 2 符，全指向现有 recipe id） |
| 火候档 | 4（+ 旧三档映射 3） |
| 命格 / 道纹 | 12 / 12 |
| 后山景 / 步数 | 5 / 每景 4–6 步 |
| S-19 二十条映射 | 20 / 20 |
| 新存档字段组 | 6（`l.act`、`l.duel`、`l.alch`、`l.mingge`、`l.daowen`、`l.shijing`） |
| 新增可玩主线节点 / 物品 / NPC / 场景 / 结局 key / 存档键 | 0 / 0 / 0 / 0 / 0 / 0 |
| 只读引用 `s*` / `q3_*` / `mq3_*` / `ch*` / `lg_*` / 人物 | 9 / 8 / 11 / 4 / 4 / 19，缺失 0 |
| 禁用词命中 | 0 |

## 与既有节点的编号交叉核对表

> 正文 §7 有完整表；这里列核对口径。所有节点都只读或避让，不改正文、不写新旗标、不进 `nextBeat`。

| 来源 | 总数 | 本稿引用 / 避让的 id | 核对结果 |
|---|---:|---|---|
| `src/life.js` `STORY` | 54（`q2_*` 35 + 19 个 `s*`） | `s01_gate`、`s04_bigmeet`、`s08_chen`、`s13_truth`、`s15_after`、`s16_names`、`s17_well`、`s18_last`、`s19_heir` | 9 个均在 `src/life.js` 找到；只读 / 避让；`s19_heir` 与任务号 S-20 无关，已单列提醒 |
| S-11 第三批 | 15 节点 / 30 卡 / 75 选项（`q3_01_errand`..`q3_15_emptyplace`） | `q3_02_aftermeet`、`q3_04_medicine`、`q3_05_chenkeys`、`q3_07_ashgrass`、`q3_14_debtpages`、`q3_15_emptyplace` 等 8 个 | 均在 S-11 原文找到；不重写、不写旗标；周砚斗法避让 `q3_02_done` 同年 |
| S-15 第三波 | 40 节点（节令 4 + 传承 4 + 八人 32） | 节令 `mq3_fes_01_dongzhi`、`mq3_fes_02_qingming`、`mq3_fes_03_zhongyuan`、`mq3_fes_04_chuxi`；传承 `mq3_cycle_03_page`、`mq3_cycle_04_lastthing`；人物链 `mq3_herb_02_ash`、`mq3_herb_03_rescue`、`mq3_sweep_04_broom`、`mq3_gu_01_liveface`、`mq3_noble_02_calendar`（共 11 个 id） | 11 个均在 S-15 找到；只避让：不抢节令、八人台词、不写 `mq3_*` 旗标 |
| 章节签名卡 | 4 | `ch1_coal`（19 岁）、`ch2_rub`、`ch3_boy`、`ch4_tea` | 均在 `src/data_chapters.js`；`ch1_coal` 19 岁作为硬约束写进 §1、§1.7、§7.3 |
| 因果账 | 现有 + 新增测试 id | `lg_med_open`、`lg_night_open`、`lg_coal_sun_give`、`lg_inner_guarantor`；新增短账 `lg_duel_debt_<year>` 仅斗法退下用 | 4 个旧账 id 均在 `src/` 找到；不重写 `q3_14_debtpages` 的核账夜；新短账 id 带年份防冲突 |
| 人物档 | 现有 PEOPLE + W4 八人 + `zhouyan` | `chen`、`shen`、`zhao`、`zhouyan`、`baitang`、`xiao`、`laozu`、`nvzi`、`w_01`、`w_03`、`elder_03` 与 W4 八人 id（共 19 个检查点） | 19 个均在 `src/data_people*.js` 或 `src/life.js` 的 `NPCS` / `RIVAL_ID`；八人与 `zhouyan` 按 S-11/S-15 口径写，不新增 NPC 姓名 |
| S-19 | 20 条 | S19-01..S19-20 全部 | §6 表逐条给落点；与本卡五系统直接相关的 11 条写明节号 |

## 自检原始输出

校验脚本在仓库外 `/tmp/check-s20.mjs`，未提交。它直接读本稿、`src/`、S-11、S-15 与共享盘 S-19 原文。

```text
$ node --check /tmp/check-s20.mjs && node /tmp/check-s20.mjs
✓ 章节存在：1. 年度行动
✓ 章节存在：2. 试炼·斗法
✓ 章节存在：3. 丹道
✓ 章节存在：4. 命格与道纹
✓ 章节存在：5. 后山寻物
✓ §1 六项齐全
✓ §2 六项齐全
✓ §3 六项齐全
✓ §4 六项齐全
✓ §5 六项齐全
✓ 行动 6 个
✓ 首年三张牌
✓ 斗法对手 12 个 — 实测 12: foe_sword_spirit,foe_outer,foe_zhouyan,foe_zhao,foe_shen,foe_baitang,foe_rogue,foe_grudge,foe_shadow,foe_gatekeeper,foe_demon,foe_trib
✓ 可炼丹方 12 张 — 实测 12: r_huiqi,r_ninglu,r_quhan,r_xisui,r_pozhang,r_guyuan,r_ranxue,r_xuming,r_pojing,r_yinlei,r_fu_pingan,r_fu_chiyan
✓ 火候 4 档
✓ 命格 12 张 — 前 12 行 jian_gu,yao_ren,shou_cai,tian_sha,fu_yuan,can_juan,zao_hui,wan_cheng,gu_zhu,ren_yuan,gua_yan,qi_xue
✓ 道纹 12 条 — 实测 12
✓ 后山五景
✓ S-19 二十条全部映射
✓ S-19 原文可读
✓ 引用 s* 节点 9 个，缺失 0
✓ 引用 q3_* 节点 8 个，缺失 0
✓ 引用 mq3_* 节点 11 个，缺失 0
✓ 引用 ch* 卡 4 个，缺失 0
✓ 引用 lg_* 账 4 个，缺失 0
✓ 引用人物 19 个，缺失 0
✓ 禁用词 0
✓ 只读源码 node --check 9 个
行数 940；汉字 11183；非空白字符 39981
结果：PASS
check_exit=0
```

```text
$ node scripts/validate-content.mjs
...（前略）
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
validate_exit=0
```

```text
$ for f in src/life.js src/scenes.js src/craft.js src/duel.js src/shijing.js src/observe.js src/vitals.js src/items.js src/codex.js; do node --check $f; done
node --check src/life.js OK
node --check src/scenes.js OK
node --check src/craft.js OK
node --check src/duel.js OK
node --check src/shijing.js OK
node --check src/observe.js OK
node --check src/vitals.js OK
node --check src/items.js OK
node --check src/codex.js OK
```

> 本卡只写文档，没有改 JS，所以 `node --check` 跑的是文中只读引用的 9 个基线源码文件，确认引用它们时基线语法无误。自检脚本对旧 id 的判定：`s*`/`ch*`/`lg_*` 在 `src/` 找，`q3_*` 在 S-11 找、`mq3_*` 在 S-15 找；唯一放行的 `lg_duel_debt` 是本稿新定义的短账前缀（带 `<year>`），不是旧 id。

## 复跑命令

```bash
node --check /tmp/check-s20.mjs && node /tmp/check-s20.mjs
node scripts/validate-content.mjs
git bundle verify /trae/shared/agv2_e15135d0fa62c74c826e680ef039b5451927c42d/S-20/S-20.bundle
```

（`/tmp/check-s20.mjs` 为一次性自检脚本，未入库；核心断言：五章六项齐全、计数 6/12/12/4/12/12/5、S-19 20 条全映射、引用节点与人物缺失 0、禁用词 0。）

## 待 lead 定

1. **G-02 文件撞名**：main 已有 `src/duel.js`（被 `dsl.js` / `scenes.js` 引用于大比）。本稿定新模块 `src/trial_duel.js`；若必须按卡面叫 `duel.js`，请拍板是否改旧模块导出。
2. **I-05 命格文件/字段撞名**：main 已有 `src/data_fate.js`（命里人，`life.js:113` 引入）与 `l.fate`。本稿定 `src/fates.js` + `src/data_fates.js` + `l.mingge` / `l.daowen`；若坚持卡面名，需先重命名旧模块（动 `life.js` import）。
3. **G-03 火候档名**：本稿四档 `文火/武火/猛火/三煨`，旧三档映射 `small→wen / right→wu / big→meng`；S19-05 写了「正好」，是否统一为 `文火/正好/武火/猛火`，请定。
4. **斗法按钮数**：本稿主选 3（攻 / 守 / 借势）+ 辅助 3（用符 / 服丹 / 退·报保人），对应 I 轨「最多 3 选项」的折中；若 I 轨要严格 3 键，需把用符/服丹并入借势二级。
5. **G-01 与 `YEAR_POOL`**：本稿保留 `yearChoices/pickYear` 兼容旧档/旧测试，新底栏走 `data_actions.js`；是否把 12 张旧牌迁入新文件请定。
6. **命格/道纹/寻物进图鉴**：本稿只写 `codex.record` 口径，`CATS` 加 `fates` / `daowen` 两类归 G-10，需与 G-10 对齐。
7. **寻物主入口**：默认在 `realm` 面板底部加一行链到 `shijing.html`（不新增 HTML），也可收进「更多」；等 lane S 定。
8. **炼炉限制**：每年 1 炉 + 猛火/三煨各 ≤3 次 + 同方 ≤5 次，是否过紧需 F-06/F-12 模拟后调。

## 改动文件清单

- 新增 `docs/handoff/S-20-gameplay-spec.md`
- 新增 `docs/handoff/REPORT_S-20.md`

## 未做 / 下一张

- 未写任何 `src/`、`scripts/`、HTML 代码；未跑 build / vite / release-check / publish（按规则归 lead）。
- 未改 `src/life.js` / `src/scenes.js` / `src/shijing.js` / 任何 `src/data_*.js` 与旧 lore 文档。
- 未新增可玩节点、NPC、物品、场景、结局 key 或存档键。
- `gh` push 未做：环境无 GitHub 可写凭据；交付走共享盘 bundle（见 `BUNDLE.txt`）。
