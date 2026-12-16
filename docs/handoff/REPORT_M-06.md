# REPORT_M-06 · 16 条心事补齐（R-M-06 通过后的放量版）

- 卡：M-06 ｜ 轨：M（心事）｜ 分支：`deliver/M-06`
- 放量代码提交：`cbacd0f93b97bea96780111a745b770a39a93de0`
- 可达性修正提交：`2ee7350fd06ea69dad0e61fc3b56a0e904a100aa`
- 本轮基线：已合入 `origin/main` `432bc8516c15dc54fb8c7bb6798e2a8db24fcfa0`；合并提交 `a9bc6f433d5ded4e2f14822b7a6747a1634d3981`。W3 八人均已是真 `PEOPLE` id。
- 状态：**16/16 完成，待 lead 验收**。按 `R-M-06`，「二段线」= 每人 1 条，共 **W3 新 8 人 + 旧人 8 条**，不是每人起头 + 承接两件。
- 文件：`src/data_mind_ext5.js`（336 行，16 条）＋本报告。未改人物文件、`life.js`、校验器、其他 ext 或 main；未开始 M-07。

## 1. 数量与覆盖

- `MINDS_EXT5.length = 16`；`mx5_` 唯一 id **16/16**。
- W3 新 8 人各 1：`zongzhu / lib_clerk / measure_elder / dan_granny / swordmaid / lib_scribe / fu_shopgirl / steward`。
- 旧人 8 条各 1：`fu / w_04 / shen / xiao / baitang / qingwu / jiangyi / peiqi`。
- 每条均有 `title/say/call/need/pay/due/weight/scene/hint/chain/step/after`；`step: 1` 只表示它是本人物的一条独立后续，不假装在 `mx5` 内另有起头和承接两件。
- `need.key` 全部在 §3.3 白名单；pay 为 bond 1–2、merit 6–8，无 karma、无物品；due 8–10、weight 4–7；场景含 `plaza/library/alchemy/sword/map/forest/realm`。
- 16 个 `after` 均能在当前总表中找到；标题与既有 183 条（不含本包）无重名。
- 未引用尚未合入的新卡作为前置；所有前置均来自已合 main 的旧心事 / M-03 / ext / ext2。

## 2. 目标人物 → 首轮占位 → 最终真 id（替换记录）

| 目标人物 | 首轮 `6e43ed8` 占位 | 本版最终 `npc` | 处理 |
|---|---|---|---|
| `zongzhu`（掌门） | `shen`（沈三） | **`zongzhu`** | 已按 `R-M-06` 从 `ec0f7b4` 取回掌门原稿的 `say/call/log/hint`，不是只换 id。 |
| `dan_granny`（丹房婆婆） | `xiao`（小满） | **`dan_granny`** | 已从 `ec0f7b4` 取回婆婆原稿的 `say/call/log/hint`，去掉小满转述版本。 |
| `lib_clerk` | 无（放量时 main 已有真 id） | **`lib_clerk`** | 直接写真 id，无占位。 |
| `measure_elder` | 无 | **`measure_elder`** | 直接写真 id，无占位。 |
| `swordmaid` | 无 | **`swordmaid`** | 直接写真 id，无占位。 |
| `lib_scribe` | 无 | **`lib_scribe`** | 直接写真 id，无占位。 |
| `fu_shopgirl` | 无 | **`fu_shopgirl`** | 直接写真 id，无占位。 |
| `steward` | 无 | **`steward`** | 直接写真 id，无占位。 |

**当前没有 `shen/xiao` 作为掌门/丹婆的占位残留**；`shen/xiao` 只分别出现在自己的旧人续篇 `mx5_shen_sheath_cord`、`mx5_xiao_seed_labels`。

## 3. 16 条清单与逐条对卡面

| # | id | npc / 人物 | 标题 | 前置 `after` | need | due / weight / scene |
|---:|---|---|---|---|---|---|
| 1 | `mx5_zongzhu_name_page` | `zongzhu` / 掌门 | 除名那一页 | `mx_shen_roll` | `copy×2` | 10 / 7 / `plaza` |
| 2 | `mx5_dan_granny_dregs` | `dan_granny` / 丹房婆婆 | 半罐废丹 | `chen_brew` | `brew×1` | 8 / 6 / `alchemy` |
| 3 | `mx5_lib_clerk_missing_page` | `lib_clerk` / 老执事 | 缺的那一页 | `mx2_lv04_cover` | `copy×2` | 10 / 6 / `library` |
| 4 | `mx5_measure_old_verdict` | `measure_elder` / 执尺长老 | 旧判词 | `zhao_copy` | `copy×1` | 9 / 5 / `plaza` |
| 5 | `mx5_swordmaid_name_tags` | `swordmaid` / 守剑婢 | 剑鞘上的名字 | `mx_nvzi_count` | `copy×1 + visit_sword×1` | 10 / 6 / `sword` |
| 6 | `mx5_lib_scribe_ending` | `lib_scribe` / 抄书人 | 缺的结尾 | `mx2_w06_book` | `visit_plaza×1 + copy×1` | 9 / 5 / `library` |
| 7 | `mx5_fu_shopgirl_wet_tally` | `fu_shopgirl` / 符摊小妹 | 怕湿的纸 | `mx_fu_tally` | `copy×1 + visit_plaza×1` | 8 / 5 / `plaza` |
| 8 | `mx5_steward_door_tag` | `steward` / 红姑 | 空着的门牌 | `mx2_lv04_cover` | `visit_plaza×1` | 8 / 5 / `plaza` |
| 9 | `mx5_fu_interest` | `fu` / 卖符的人 | 多出来的利钱 | `mx_fu_tally` | `visit_map×1` | 9 / 5 / `library` |
| 10 | `mx5_w04_new_cake` | `w_04` / 农妇 | 新蒸的饼 | `mx2_w04_cake` | `visit_plaza×1` | 8 / 4 / `map` |
| 11 | `mx5_shen_sheath_cord` | `shen` / 沈三 | 鞘上的旧绳 | `mx3_shen_sheath` | `visit_map×1` | 8 / 5 / `map` |
| 12 | `mx5_xiao_seed_labels` | `xiao` / 小满 | 药签上的名 | `mx3_xiao_makeup` | `copy×1 + visit_forest×1` | 9 / 5 / `forest` |
| 13 | `mx5_baitang_whetstone` | `baitang` / 白棠 | 一块磨刀石 | `baitang_after` | `visit_map×1` | 9 / 5 / `plaza` |
| 14 | `mx5_qingwu_jar_sand` | `qingwu` / 青梧 | 罐底的沙 | `mx3_qingwu_half` | `visit_map×1` | 8 / 4 / `map` |
| 15 | `mx5_jiangyi_tile_mark` | `jiangyi` / 绛衣 | 碎瓦上的字 | `mx3_jiangyi_balance` | `visit_realm×1 + copy×1` | 10 / 4 / `realm` |
| 16 | `mx5_peiqi_straw_shoes` | `peiqi` / 裴七 | 一双草鞋 | `mx_peiqi_flint` | `visit_map×1` | 8 / 4 / `forest` |

### 题材与边界

- 新人八条：除名旧册、废丹罐、缺页《引气》、赵阈旧判词、无名剑牌、话本结尾、淋湿赊条、师叔门牌；均使用人物词条中的既有物件/职责，不改判词、灵根、剑冢名单或月俸结果。
- 旧人八条：赊账多给的利钱、再送一篮饼、鞘上旧绳、新药签、溪边磨刀石、洗旧罐、井底瓦印、草鞋；都是旧事之后的一件具体小事。
- 避开了 M-04/M-05 已写的收束：没有再写白棠最后一餐、青梧送罐到海、绛衣封门灯位、裴七埋火镰、小满药圃钥匙等。
- 执尺长老原接 `zhao_newstele`，复核发现赵阈 33 岁离场且该前置偏晚，已改为较早的 `zhao_copy`；文案同步去掉「新碑已立」。
- 掌门条接 `mx_shen_roll`，仍是有意保留的 45 岁后长线门槛；其余前置也各有年龄/链深，未宣称每条在首年即可接取。

## 4. 自检原始输出（最新 main 合并后的真实人物环境）

### 4.1 `node --check src/data_mind_ext5.js`

```text
（无输出，退出码 0）
```

### 4.2 `node scripts/validate-content.mjs`

```text
事件 550 · 心事 199 · 账本开头 34 · 回响链 38 · 人物 40

-- 2. 心事 MINDS --
   [PASS] 199 项 · id 唯一 199 · 错误 0 · 提示 0
...
-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
...
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

退出码 **0**。两个 WARN 均为基线旧账，本包未新增 WARN。

### 4.3 `node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 77，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

退出码 **0**。`sim-events` 是事件模拟，不会自动完成所有心事前置，因此另做了下面的逐条流程测试。

### 4.4 16 条接取 / 计数 / 交差流程（临时脚本，未入库）

每条均在隔离状态验证：前置未完成不能接 → 写入 `mindDone[after]` 后可接 → 条件未满不能交 → `mindDo` 做满 need → `mindFinish` 成功并写入 `mindDone[id]`。测试把年份设为 50，以覆盖本包 `when`；不是完整一生的自然可达性模拟。

```text
PASS mx5_zongzhu_name_page | zongzhu | after=mx_shen_roll | copy×2
PASS mx5_dan_granny_dregs | dan_granny | after=chen_brew | brew×1
PASS mx5_lib_clerk_missing_page | lib_clerk | after=mx2_lv04_cover | copy×2
PASS mx5_measure_old_verdict | measure_elder | after=zhao_copy | copy×1
PASS mx5_swordmaid_name_tags | swordmaid | after=mx_nvzi_count | copy×1+visit_sword×1
PASS mx5_lib_scribe_ending | lib_scribe | after=mx2_w06_book | visit_plaza×1+copy×1
PASS mx5_fu_shopgirl_wet_tally | fu_shopgirl | after=mx_fu_tally | copy×1+visit_plaza×1
PASS mx5_steward_door_tag | steward | after=mx2_lv04_cover | visit_plaza×1
PASS mx5_fu_interest | fu | after=mx_fu_tally | visit_map×1
PASS mx5_w04_new_cake | w_04 | after=mx2_w04_cake | visit_plaza×1
PASS mx5_shen_sheath_cord | shen | after=mx3_shen_sheath | visit_map×1
PASS mx5_xiao_seed_labels | xiao | after=mx3_xiao_makeup | copy×1+visit_forest×1
PASS mx5_baitang_whetstone | baitang | after=baitang_after | visit_map×1
PASS mx5_qingwu_jar_sand | qingwu | after=mx3_qingwu_half | visit_map×1
PASS mx5_jiangyi_tile_mark | jiangyi | after=mx3_jiangyi_balance | visit_realm×1+copy×1
PASS mx5_peiqi_straw_shoes | peiqi | after=mx_peiqi_flint | visit_map×1
COUNT_OK=16 NEW8=8 OLD8=8 ALL_16_MIND_FLOWS_OK
FLOW_EXIT=0
```

另用 `personDefOf` 检查，16 个 npc 均能解析为中文人物名。

## 5. 历史记录：裸 fced33a 的 ERROR 2 与占位修正

- 初版 `ec0f7b4` 在裸 `fced33a` 上因 `zongzhu/dan_granny` 未注册而报 `ERROR 2`。
- `0fa5340` 曾按当时指令改为 `shen/xiao` 占位；`6e43ed8` 在裸 main 达到 `ERROR 0 · WARN 2`。
- 随后 lead 合入 N-06/N-07/N-08，并在 `R-M-06` 要求新 main 后换回真 id。本版已完成替换，因此**当前验收环境是合并后的 `432bc85`，不再使用裸 `fced33a` 或临时人物叠加**。

历史裸基线输出（仅作记录，不是本版结果）：

```text
[ERROR] MINDS:mx5_zongzhu_name_page — npc 不存在：'zongzhu'
[ERROR] MINDS:mx5_dan_granny_dregs — npc 不存在：'dan_granny'
汇总：ERROR 2 · WARN 2
未通过：先修 ERROR（退出码 1）
```

## 6. 已知不足 / 待 lead 定

1. **旧取名函数仍有回显 id 的风险**：`personDefOf` 能解析全部 16 人，但 `src/life.js` 的 `mindWho()` 仍只查固定的 11 个 `NPCS`，没有回退到 `personDefOf/PEOPLE`。因此 8 位新人和 `w_04` 在「挂起/可交差/逾期」等调用 `mindWho` 的旧 UI 文案中可能显示 id。按本卡边界未改 `life.js`，建议 lead 在 K 轨统一修；接取日志使用 `NPCS[...]`，同样可能为空。
2. **自然可达性未做 3000 世统计**：本次验证了 after 门槛和任务流程，没有统计完整一生中每条前置的实际完成率。掌门、沈三、青梧、绛衣等链深条目可能偏稀；若 A-23/A-17 后续报稀疏，可再下调 after 或年龄。
3. **跨场景 need**：多条采用「抄/采 + 到访」或在 A 场景接取、去 B 场景完成，沿用现有心事写法；没有新增计数键。
4. **未跑浏览器实机**：按 §0 只做 Node 校验、事件模拟和流程测试，未构建/发布/打开 UI。

## 7. 边界 / 下一步

- 相对最新 main，本卡自有改动只有 `src/data_mind_ext5.js` 与 `docs/handoff/REPORT_M-06.md`；合并提交带来的 main 既有内容不属于本卡修改。
- 推送仅 `HEAD:deliver/M-06`，不推 main、不 force。
- **M-07 等下一句再开。**
