# REPORT_W6-04 · 文本终审（抽检 150 张 + 全量扫描）

> 卡：W6-04｜基线：`origin/main` = `d73fd8c`（docs 已到 `df151f0`）｜分支：`deliver/W6-04`
> 交付：文本补丁（51 文件 / 118 行替换）+ 问题清单 + 复跑证据
> 约束：未改 `src/life.js`、`src/scenes.js`（W6-05 热文件，只读）；未改玩法数值；未新增系统字段/人物/卡。

## 给 lead 的三行话

- 抽检 150 张（清单见 `docs/review/w6/W6-04/sample-150.txt`）+ 全量文本扫描；按问题条目计 **发现 98 条，已修 91 条，遗留待拍板 7 条**；实际改动 **51 个文件、118 行**（`+118 / -118`）。
- 重点修了：开篇重复句/重复动作与结果前置（39 张开篇）、选项文案与 fx 数值打架（13 条）、人称/称谓（5 条）、时代词与错别字（18 条）、同一对象叫法（3 条）。
- 复跑全绿：`node --check` 50 个 JS；`validate-content` **ERROR 0 · WARN 2**；`test-first-hour` **88 / 0 / 1**；`check-chain` 通过。未改 main；已核对 W6-05 分支，唯一重叠文件 `scenes.html` 与 W6-05 的 4 个 hunk 不相交。
- 推送：`deliver/W6-04` → `origin` 成功，`git ls-remote` 已核对（首次提交 `dc0e45e`；本记录回填为紧随其后的文档提交；无 403，未用 bundle 兜底）。

## 1. 基线与冲突检查

- 克隆：`git clone https://github.com/Hangee-AI/xiuxian-assist.git /workspace`；`main` = `df151f0`（代码基线 `d73fd8c`）。
- 分支：`git checkout -b deliver/W6-04`（未改 main）。
- W6-05 检查：开工时远端无 `deliver/W6-05`；交稿前 `git ls-remote --heads origin` 已出现 `deliver/W6-05`（`1771c29`）。`git diff --name-only origin/main...origin/deliver/W6-05` 显示 W6-05 改了 `src/life.js`、`src/scenes.js`、`src/main.js`、`src/codex.js`、`scenes.html`、`README.md`、`app-version.json`、包装/报告文件；与本卡改动的交集仅 **`scenes.html`**。
  - 本卡只改了 `scenes.html` 1 行（`pr-foot`「点一个人，看看他是谁」→「点一个人，看看是谁」，约 L4023），W6-05 的 4 个 hunk 在 L1030 / L3140 / L3222 / L3782 附近，不相交，预计可干净合并。
  - 本卡未碰 `src/life.js`、`src/scenes.js`；其余 49 个 JS/数据文件与 W6-05 无交集。

## 2. 范围与抽检

- 范围：事件卡 687、心事 265、账本开头 42、回响链 46（99 张回响卡）、主线文本 54 节点（`life.js` 只读）、界面文案（`index.html` / `scenes.html` / `main.js` / `legal-config.js` / `npc_pool.js` / `data_actions` / `data_goals` / `data_fates` 等）。
- 抽检 150 张构成（`sample-150.txt`）：E-14 16 / E-15 18 / E-16 16（合计 50）；C-16..25 开篇 10 + 回响 10；N-09..16 相关 15；M-06..10 20；S-11..18/主线 8；结局判词/尾声 8；首小时/界面 4；随机补足 25。
- 方法：先全量机器扫描（重复句/重复子串/人称-姓名/选项标签与 fx 数值/现代词/繁体/标点/术语），再人工复核抽检 150 张与重点开篇/回响；修正后复跑扫描与门禁。

## 3. 改动总览（按类分布）

> 计数口径：按“问题条目”计，同一卡/同一句多处替换合为 1 条；实际 diff 为 51 文件 / 118 行。

| 类别 | 已修 | 典型内容 |
|---|---:|---|
| 重复 / 雷同句 / 冗余补写（去 AI 味） | 50 | 39 张开篇清理重复句/重复动作/结果前置；1 条回响正文去重；10 处事件/选项回响去重、去补写 |
| 错别字 / 异形词 / 时代词 / 标点 | 18 | 铅笔→炭条、火柴头→纸捻、玻璃罐→粗瓷罐、玻璃→琉璃、份量→分量、小童→孩子、布包→布袋、鼻梁→鞋帮、板上→车板上、双空格/空格、界面中性称呼 |
| 数值 / 规则与实现一致 | 13 | 选项 res 与 fx 的灵石/年数/退款打架；漏标 `−1 年`；标签年数与实现不符 |
| 人称 / 称谓 | 5 | 阿拾、老执事、师叔被写成「他」；小满仍称玩家「师兄」 |
| 同一对象叫法统一 | 3 | 丹婆→丹房婆婆（21 处）；宗主→掌门（npc_pool 2 处）；测灵执事→执尺长老（注释） |
| 连续性 / 语病 / 歧义 | 2 | 未选先发生的动作；指代不清 |
| **合计** | **91** | **另有 7 条遗留待拍板（见 §6）** |

## 4. 典型 before / after

1. **人称（阿拾）** `src/data_events_ext10.js:536` `e12_realm_sweep_last`
   - before：`他腿不好，蹲下去要扶膝盖。石阶一共一百二十级，他问你……`；log `你接过他的扫帚`；选项 `给他钱，让他雇个人`
   - after：`她腿不好，蹲下去要扶膝盖。石阶一共一百二十级，她问你……`；`你接过她的扫帚`；`给她钱，让她雇个人`（同卡 6 处一并改）
2. **人称（老执事）** `src/data_events_ext11.js:25` `e13_lib_paste`
   - before：`老执事举灯照了照……她把补好的册子压进木夹`
   - after：`……他把补好的册子压进木夹`
3. **人称（师叔）** `src/data_mind_ext2.js:83` `mx2_lv04_cover`、`src/data_mind_ext8.js:203/208` `mx8_lv04_badge`
   - before：`陪他走到山门`、`走到山门，他停下`、`他坐着，把腿伸直`、`他在下面仰头看着`
   - after：全部改「她」
4. **称谓（玩家）** `src/data_people_over.js:25`
   - before：`「师兄，药名我写手心里了。攥一路，字都花了。」`
   - after：`「药名我写手心里了。攥一路，字都花了。」`
5. **数值/实现（E-14）** `src/data_events_ext12.js:85` `a2e12_lib_erratum`
   - 标签 `交给老执事归档（灵石 −1）`、fx `spendLingshi(s, 1)`，原 res 却写 `又让你去柜上领一块灵石的红封`
   - after：`老执事收下纸，收了一块灵石的归档钱，用糨糊把它贴在勘误册最后一页。贴完拿手压了压，纸角还是翘着。`
6. **数值/实现（E-16）** `src/data_events_ext14.js:83` `a2e14_cloud_map_corner`
   - 标签 `拿给掌门看（灵石 −1）`、fx `spendLingshi(s, 1)`，原 res 写 `他给了你一块灵石的纸墨钱`
   - after：`……你花一块灵石买了纸墨，把残角拓了一份留底，原件收进了柜里。`
7. **数值/实现（E-15）** `src/data_events_ext13.js:466` `a2e13_aijiu_parcel`
   - 标签 `塞两块灵石（灵石 −2）`、fx `spendLingshi(s, 2)`，原 res 写 `她把灵石推回一块，只拿了一块`
   - after：`她把两块灵石收进袖里，说这趟路近，本来一块就够，多的算下回。`
8. **数值/实现（漏标年数）** `src/data_events_ext11.js:387` `e13_shop_stocktake`
   - 选项 `守到打烊，看谁来取` fx `spend(s, 1)` → 补为 `守到打烊，看谁来取（−1 年）`
9. **数值/实现（E-13 退款）** `src/data_events_ext11.js:690` `e13_trib_grass`
   - 标签 `先垫两块灵石请石匠来看（灵石 −2）`、fx `spendLingshi(s, 2)`，原 res 写 `他把两块灵石退回来`
   - after：`他收下两块灵石，说这活得执事房点头，他做不了主。`
10. **数值/实现（标签年数）** `src/data_spirit.js:443` `sp_earth_1`
    - before：`站三年桩（花两年）`；res 明写 `你在石阶上站了两年`、fx `spend(s, 2)`
    - after：`站两年桩（花两年）`
11. **结果前置（开篇）** `src/data_ledger.js:47` `lg_lend_open`
    - before：正文在选项前就写 `沈三接过灵石……塞进怀里`、并一路写到 `往山下走`，与「说手头也紧」「把手里的都给他」冲突
    - after：正文收在 `远处丹房的钟敲了一声，他抬头看了你一眼，等你答话。`（选项后再发生给钱/离开）
12. **重复句（开篇）** `src/data_ledger_ext21.js:39` `lg_yaopu_open`
    - before：结尾重复 `丹房婆婆把火钳插进土里，脚边的竹牌被风掀了一下，露出底下的石头。`（前句已写她把火钳插进土里）
    - after：删除重复尾句；同类清理共 39 张开篇（如 `lg_tongmen_open` 炭盆推半尺重复、`lg_oldblade_open` 翻名册重复、`lg_chatan_open` 铜钱/壶盖重复且「解下围裙→又系紧围裙带」矛盾）
13. **连续性（主线章节卡）** `src/data_chapters.js:258` `ch3_boy`
    - before：正文先写 `你把他往背上托了托`，但选项含「给他留几块灵石」「绕过去」
    - after：`他手里的药囊蹭在你脚边，里头有半块硬饼。`
14. **时代词/错字** `src/data_events_ext3.js:544/586`
    - `半截火柴头` → `半截纸捻`；`背面用铅笔写了几个小字` → `背面用炭条写了几个小字`
    - 同类：`src/data_events_ext9.js:365` 铅笔→炭笔；`src/data_events_ext13.js:30` 玻璃罐→粗瓷罐；`src/data_events_ext6.js:113` 盘面玻璃→盘面琉璃；`src/data_paths.js:353` 断口是玻璃样的→断口亮得像琉璃；`src/data_early.js:434` 份量→分量。
15. **叫法统一**
    - `src/data_events_ext9.js` / `src/data_events_ext11.js`：丹婆 → 丹房婆婆（21 处，与 `PEOPLE.dan_granny.name` 一致）
    - `src/npc_pool.js:33/67`：宗主 → 掌门
    - `src/data_events_ext12.js:635` `a2e12_kitchen_step`：泛称「小童」→「孩子」（避免与 PEOPLE 里的「小童」重名）
16. **数值/实现（剑修卡）** `src/data_way.js:1067` `wx_sword_3`
    - fx `addLingshi(s, 4)`、原 res 写 `你留下的灵石，她转手扔进了门里`
    - after：`她数出四块灵石塞给你，说这钱拿去喝茶，下回别空手来。`
17. **数值/实现（符账）** `src/data_ledger_ext5.js:224` `fuzhang` opt0
    - 标签 `认了，把符钱还上（−3 灵石）`、fx `spendLingshi(s, 3)`，原 res 写 `他把灵石推回来一半`
    - after：`他把三块灵石收下，说：符没救过你的命，本不该收全价。这回认了，下回别赊。`
18. **数值/实现（开篇）** `src/data_ledger.js` `lg_yifan_open` / `lg_yazhang_open`、`src/data_ledger_ext11.js` `lg_yazhang_open` 等：原 res 写「钱推回/塞回你手里」但 fx 仍扣灵石，已改为「塞进灶边旧罐 / 你又推回去压在账本下」，使动作与扣款一致。

## 5. 复跑命令与结果

```bash
cd /workspace
# 1) 语法（改动的 50 个 JS）
for f in $(git diff --name-only -- 'src/*.js'); do node --check "$f" || exit 1; done
# 2) 内容校验
node scripts/validate-content.mjs        # ERROR 0 · WARN 2
# 3) 首小时
node scripts/test-first-hour.mjs         # PASS 88 · FAIL 0 · WARN 1
# 4) 链
node scripts/check-chain.mjs             # 通过（exit 0）
# 5) 回归 grep（均应为 0）
grep -rn '丹婆\|铅笔\|玻璃罐\|火柴头' src/data_*.js
grep -rnP '(?<![A-Za-z_])TA(?![A-Za-z_])' src/data_*.js
grep -rn '师兄' src/data_people_over*.js
grep -rn '阿拾' src/data_events_ext10.js | grep '他'
grep -rn '师叔' src/data_mind_ext2.js src/data_mind_ext8.js | grep '他'
grep -rn '宗主' src/npc_pool.js
grep -rn '份量' src/data_early.js
grep -rn '站三年桩' src/data_spirit.js
```

证据：`docs/review/w6/W6-04/gates.log`（逐项输出）、`docs/review/w6/W6-04/sample-150.txt`（150 张清单）。

## 6. 残留待拍板（未改，均为只读文件或口径题）

| # | 位置 | 问题 | 建议 / 去向 |
|---|---|---|---|
| 1 | `src/life.js:10475-10500,11470-11528` | 道侣/双修文案仍有 **22 处 `TA`**（F-03 已报，life.js 只读） | 由 W6-05/后续在 `life.js` 消费点按 `f.gender` 取词，或统一改「对方」 |
| 2 | `src/life.js:7869,7980,7998,8001` | 小满/执法长老仍被写成「他」共 **6 处**（q2_22_trade / q2_60_pill / q2_62_fire） | W6-05 合入后一并改「她」 |
| 3 | `src/life.js:3973,4713` | 玩家仍被固定称作「师兄」**2 处**（女玩家不显示「师姐」） | F-03 建议的取词点，等 W6-05/后续 |
| 4 | `src/scenes.js:251,1493,1588,10938` | 界面口径：`寿元`/`寿元剩` 混用、`宗主 · 掌门`、`回响卡`（P-13 口径为「回声」） | scenes.js 只读；W6-05 或后续统一 |
| 5 | `src/data_events_ext6.js:413-468` | 秘境门口「守门人」8 处，与剑冢「守剑人」近名但非同一对象 | A-25 P1-07 建议单开改名卡统一（如「守境人/看门人」） |
| 6 | `data_actions.js:401/425`、`data_goals.js`、`data_echo.js` | `gainMerit` 收益提示有时写「道行 +N」，事件选项多写「功德 +N」；两词有定义差异（道行 = 功德 + 悟×4 − 业×5 + 器物） | 待 lead 定统一口径；本卡未批量改 |
| 7 | `src/life.js:6764,6492` / `data_dsl` | A-25 P0-10 大比时间线（q2_02 19 岁 vs s04 23 岁 vs DSL 首次 22 岁） | 代码在 life.js，待 W6-05/lead 拍板 |

## 7. 局限 / 未做

- 未改 `src/life.js`、`src/scenes.js`（按要求只读），故 `life.js` 内主线 STORY、ECHOES、道侣双修文本只做了扫描与清单，未落补丁。
- 未改玩法数值、未新增字段/人物/卡；所有 `fx` 数值保持原样，仅调整文案与标签使其与实现一致。
- 未重写全部 W4/W5 加厚正文的长段景物描写（保留具体物/动作/价钱）；只清理了重复句、重复动作、结果前置与明显 AI 式补写。
- 未跑 `npm run build:all` / `release-check`（本卡只改文本，未改构建入口；如需可在合入后统一跑）。
- 未做 W6-05 的结局 CG/图鉴收口；本卡只核了结局判词/尾声相关文本的存在与明显错字，未改 `data_fate.js`/`gallery-data.js` 以避免与 W6-05 冲突。

## 8. 逐项问题清单（按类）

### 8.1 重复 / 雷同句 / 冗余补写（50）

- 开篇 39 张（去重复尾句/重复动作/结果前置/截断 AI 式补写）：`lg_lend_open`、`lg_med_open`、`lg_night_open`、`lg_grudge_open`、`lg_swordlend_open`、`lg_herbhelp_open`、`lg_jiangdan_open`、`lg_swordkeep_open`、`lg_taikeep_open`、`lg_shenquit_open`、`lg_duelstand_open`、`lg_parcel_open`、`lg_sweep_open`、`lg_shicheng_open`、`lg_daihua_open`、`lg_qizhi_open`、`lg_fuzhang_open`、`lg_baoshu_open`、`lg_liudeng_open`、`lg_huaben_open`、`lg_yifan_open`、`lg_fuxu_open`、`lg_dongshou_open`、`lg_dingming_open`、`lg_yazhang_open`、`lg_pojie_open`、`lg_gaikou_open`、`lg_liuhua_open`、`lg_wailu_open`、`lg_baishi_open`、`lg_oldblade_open`、`lg_roomkey_open`、`lg_inkcopy_open`、`lg_lingce_open`、`lg_yaopu_open`、`lg_libscribe_open`、`lg_taimu_open`、`lg_tongmen_open`、`lg_chatan_open`。
- 回响 1 条：`LR:pojie[1]`（「檐水在阶石上溅开」重复）。
- 事件/选项回响 10 处：`a2e2_old_magic`（「墨色深浅不一」重复）、`a2e3_sell_tools`（「你把剑」重复）、`a2e6_map_teach_way`（「站在旁边等」「在纸上停着」重复）、`e12_map_twelfth_key`（铜面发黑/发亮矛盾、res 重复挂钥匙）、`e12_map_sealed_jar`（res 重复「第二年你再」）、`e12_forest_broken_bow`（res 重复收弓动作）、`e12_map_last_horse`（res 重复弯腰捡钉）、`e13_alc_furnace_brick`（第五天/第三天时间倒置、重复拿铁钩）、`e13_alc_gutter`（正文长段补写截断）、`e13_lib_water_vat`（res 重复拆绳结）。

### 8.2 错别字 / 异形词 / 时代词 / 标点（18）

`data_events_ext3.js:544` 火柴头→纸捻；`data_events_ext3.js:586` 铅笔→炭条；`data_events_ext9.js:365` 铅笔→炭笔；`data_events_ext13.js:30` 玻璃罐→粗瓷罐；`data_events_ext6.js:113` 盘面玻璃→盘面琉璃；`data_paths.js:353` 断口是玻璃样的→断口亮得像琉璃；`data_early.js:434` 份量→分量；`data_echo.js:65` 同一條→同一条；`data_events_ext12.js:635` 小童→孩子（body/label/res/log 共 7 处）；`data_events_ext13.js:668` 布包→布袋；`data_events_ext14.js:540` 鼻梁处→鞋帮处；`data_events_ext10.js:110` 板上→车板上；`data_people_over2..5.js:3` 双空格；`data_events_ext11.js:809`「赔柜台 灵石」空格；`scenes.html:4023`「看看他是谁」→「看看是谁」。

### 8.3 数值 / 规则与实现一致（13）

`a2e12_lib_erratum`、`a2e14_cloud_map_corner`、`a2e13_aijiu_parcel`、`a2e2_farewell`、`a2e9_catalog`、`e13_trib_grass`、`e13_shop_stocktake`、`lg_yifan_open`（opt1）、`lg_yazhang_open`（opt2）、`e12_map_drum_night`（opt1）、`fuzhang`（opt0）、`wx_sword_3`（opt1）、`sp_earth_1`。

### 8.4 人称 / 称谓（5）

`e12_realm_sweep_last`（阿拾 6 处）、`e13_lib_paste`（老执事 1 处）、`mx2_lv04_cover`（师叔 2 处）、`mx8_lv04_badge`（师叔 2 处）、`data_people_over.js:25`（小满称玩家「师兄」）。

### 8.5 同一对象叫法统一（3）

`丹婆→丹房婆婆`（`data_events_ext9.js` 5 处、`data_events_ext11.js` 16 处）；`宗主→掌门`（`npc_pool.js:33/67`）；`测灵执事→执尺长老`（`data_ledger_ext20.js:1` 注释）。

### 8.6 连续性 / 语病 / 歧义（2）

`ch3_boy`（`data_chapters.js:258` 未选先背人）；`e13_lib_by_weight`（`data_events_ext11.js:86`「他把扁担换了个肩」指代不清→「收废纸的」）。

## 9. 改动文件清单（51 个源码/文案文件 + 3 个交付文件）

`scenes.html`；`src/data_chapters.js`、`data_early.js`、`data_echo.js`、`data_events_ext2/3/6/9/10/11/12/13/14.js`、`data_ledger.js`、`data_ledger_ext.js`、`data_ledger_ext2..25.js`（其中 ext2..16、ext17..25 多数各 1-2 行）、`data_mind_ext2/5/8.js`、`data_paths.js`、`data_people_over.js`、`data_people_over2..5.js`、`data_spirit.js`、`data_way.js`、`npc_pool.js`；新增 `docs/handoff/REPORT_W6-04.md`、`docs/review/w6/W6-04/gates.log`、`docs/review/w6/W6-04/sample-150.txt`。
