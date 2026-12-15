# REPORT_E-03 · 游历 / 江湖 / 魔道 / 三途事件卡 +45

> 交付：`out/E-03/src/data_events_ext2.js`（镜像仓库路径 `src/data_events_ext2.js`）
> 自检原始输出：`out/E-03/SELFTEST.txt`；校验脚本：`out/E-02/check-events.mjs`（E-02 那张卡里写的通用脚本，参数化复用）
> 状态：第一版 10 张已先交并自检（见 §2.1），其余 35 张同手感补齐

## 给用户的三行话

- 交了：`src/data_events_ext2.js` 45 张（`a2e2_`），9 场景各 5 张（gate/plaza/map/library/alchemy/sword/realm/forest/tribulation），年龄 20–64。
- 自检：`node --check` 通过；校验脚本 45/45、选项 135 项实跑、id 全库无重、9/9 场景、0 错误 0 提醒；`sim-events 40` 输出「一生 80 年平均 0.80 次/年，共 64.0 次」。
- 想请 lead 定：江湖/魔道/三途这几块与 E-01 的 54 张「游历 12 / 魔道 6 / 三途 8」最可能撞车，要 E-01 的标题清单我做撞车表。

## 1. 清单（45 张，每场景 5 张）

| id | 场景 | 年龄 | 标题 | 选项 | 代价/收益类型 |
|---|---|---|---|---|---|
| a2e2_leave_register | gate | 20–40 | 去处写什么 | 3 | 功德 悟 寿元−1 亲疏 |
| a2e2_cart_wait | gate | 20–38 | 车要两块灵石 | 3 | 灵石− 功德 寿元−1 悟 |
| a2e2_water_ask | gate | 20–42 | 一碗水 | 3 | 寿元−1 功德 |
| a2e2_wounded_back | gate | 22–45 | 邻门的伤者 | 3 | 寿元−1 功德 业+ |
| a2e2_farewell | gate | 22–45 | 他下山了 | 3 | 寿元−1 功德 亲疏 灵石− 悟 |
| a2e2_wager | plaza | 22–50 | 押哪一边 | 3 | 灵石− 业+ 寿元−1 悟 |
| a2e2_credit_slip | plaza | 24–50 | 签个押 | 3 | 灵石+ 功德 灵石− 亲疏 寿元−1 悟 |
| a2e2_letter_write | plaza | 22–48 | 写一封信 | 3 | 寿元−1 功德 灵石+ |
| a2e2_street_show | plaza | 22–46 | 耍刀的人 | 3 | 灵石− 功德 业+ |
| a2e2_old_note | plaza | 26–55 | 一张旧欠条 | 3 | 灵石− 功德 寿元−1 悟 |
| a2e2_road_inn | map | 22–55 | 只剩一间 | 3 | 寿元−1 悟 亲疏 功德 灵石− |
| a2e2_river_cross | map | 22–52 | 船家涨价 | 3 | 灵石− 功德 寿元−1 悟 |
| a2e2_rain_shelter | map | 20–45 | 主人不在 | 3 | 寿元−1 灵石+ 功德 灵石− 业+ |
| a2e2_two_roads | map | 22–50 | 近的那条 | 3 | 寿元−1 悟 业+ 功德 |
| a2e2_escort | map | 24–52 | 镖队缺人 | 3 | 寿元−1 灵石+ 功德 悟 |
| a2e2_copy_for_money | library | 20–45 | 千字两块 | 3 | 寿元−1 灵石+ 悟 功德 业+ |
| a2e2_old_map | library | 22–50 | 改过的地名 | 3 | 寿元−1 悟 功德 |
| a2e2_page_torn | library | 20–46 | 少了一页 | 3 | 寿元−1 功德 亲疏 悟 |
| a2e2_fu_warranty | library | 22–50 | 符保三年 | 3 | 灵石+ 功德 悟 亲疏 寿元−1 |
| a2e2_wall_formula | library | 20–44 | 墙上写的 | 3 | 寿元−1 功德 悟 业+ |
| a2e2_brew_for_other | alchemy | 24–55 | 代炼一炉 | 3 | 灵石+ 功德 灵石− |
| a2e2_test_pill | alchemy | 24–52 | 谁来试 | 3 | 寿元−1 灵石+ 悟 功德 灵石− |
| a2e2_dan_market | alchemy | 22–50 | 隔壁便宜两块 | 3 | 灵石+ 功德 业+ 悟 |
| a2e2_borrow_furnace | alchemy | 24–55 | 炉子排到明年 | 3 | 灵石− 功德 业+ 寿元−1 悟 亲疏 |
| a2e2_bad_pill | alchemy | 24–52 | 门口躺着的人 | 3 | 寿元−1 功德 亲疏 业+ |
| a2e2_sell_sword | sword | 24–55 | 祖传的剑 | 3 | 灵石− 悟 亲疏 功德 |
| a2e2_repair_chip | sword | 22–52 | 磨掉一指 | 3 | 灵石− 功德 悟 寿元−1 |
| a2e2_challenge | sword | 24–55 | 一张帖子 | 3 | 寿元−1 功德 悟 亲疏 |
| a2e2_tassel | sword | 26–58 | 来讨剑穗 | 3 | 寿元−1 功德 亲疏 |
| a2e2_two_swords | sword | 26–56 | 一模一样的剑 | 3 | 灵石− 悟 寿元−1 功德 |
| a2e2_dark_gift | realm | 26–58 | 她给你一样东西 | 3 | 寿元−1 悟 业+ 亲疏 |
| a2e2_blood_price | realm | 28–60 | 一口真气 | 3 | 寿元−1 悟 业+ 功德 |
| a2e2_old_magic | realm | 26–58 | 残卷后半 | 3 | 寿元−1 悟 业+ 功德 |
| a2e2_door_bolt | realm | 28–60 | 门栓压着 | 3 | 寿元−1 功德 业+ 悟 |
| a2e2_array_lend | realm | 26–58 | 借个阵盘 | 3 | 灵石− 功德 悟 寿元−1 |
| a2e2_yao_name | forest | 20–50 | 他问你叫什么 | 3 | 悟 业+ 亲疏 寿元−1 功德 |
| a2e2_hunter_trap | forest | 20–48 | 套住的东西 | 3 | 灵石− 功德 寿元−1 悟 业+ |
| a2e2_fog_lamp | forest | 22–50 | 雾里的灯 | 3 | 寿元−1 悟 功德 |
| a2e2_caravan_lost | forest | 24–52 | 走错了路 | 3 | 寿元−1 功德 亲疏 灵石− |
| a2e2_herb_buyer | forest | 22–50 | 今年的药不值钱 | 3 | 灵石+ 功德 寿元−1 悟 |
| a2e2_watch_trib | tribulation | 28–60 | 台上有人 | 3 | 寿元−1 功德 悟 亲疏 |
| a2e2_thunder_wood | tribulation | 28–60 | 烧黑的一截 | 3 | 寿元−1 悟 功德 亲疏 |
| a2e2_wait_list | tribulation | 30–62 | 往前挪一名 | 3 | 寿元−1 功德 亲疏 业+ 悟 |
| a2e2_last_words | tribulation | 30–64 | 替我带一句 | 3 | 寿元−1 功德 悟 |
| a2e2_sweep_stage | tribulation | 26–58 | 扫出台上的东西 | 3 | 寿元−1 功德 亲疏 悟 业+ |

## 2. 说明

### 2.1 先交的 10 张（第一版待反馈）

`a2e2_leave_register / a2e2_cart_wait / a2e2_water_ask / a2e2_wounded_back / a2e2_farewell / a2e2_wager / a2e2_credit_slip / a2e2_letter_write / a2e2_street_show / a2e2_old_note`
（10 张写完先 `node --check` + 校验，0 错；后续 35 张沿用同口径。）

### 2.2 四块内容各自的口径

- **游历（gate / map）**：出门这件事本身要付钱或付时间——搭车的两块灵石、渡口涨的价、驿站只剩一间房、镖队要人搭伴、岔路口「近」那条路的草是从里往外压的。不给「说走就走」的白拿。
- **江湖（plaza / sword）**：写做买卖的人，不写高手——代写书信的摊主不在、耍刀的收不到钱、押注的摊子、祖传的剑要卖、剑穗被家里人来讨。江湖的规矩是「签了押就要还」，所以 `a2e2_credit_slip` 赊符当场给灵石，是把风险留到以后。
- **魔道（realm）**：不做「入魔」大转折，只让人递东西——一枚黑丸、一盅血、一卷只有前半的残卷、半夜敲门的门栓。代价统一落 `业+1`（数值口径内），收益只给悟 1–2，不给功法/物品（不新增物品 key）。
- **三途（alchemy / library）**：丹写代炼、验丹、丹市压价、借炉插队；符写符的保修、裁歪的纸、墙上的半段口诀（这一条其实更偏「经」）；阵写借阵盘、缺了一角的盘、用石头摆七天阵。三途都不给新配方、新符、新阵盘物品，只走灵石与悟。

### 2.3 与 9 场景的关系

每场景正好 5 张，是因为卡面要求「每个场景 4–6 张」；`tribulation` 的 5 张不写「渡劫成功」（那是主线/机制的事），只写看别人渡、雷击木、排期木牌、带话、扫台。

## 3. 自检原始输出（逐字粘贴）

`out/E-03/SELFTEST.txt`：

```
$ node --check src/data_events_ext2.js
(无输出，退出码 0)

$ node out/E-02/check-events.mjs a2e2_ 45 src/data_events_ext2.js
== src/data_events_ext2.js 前缀 a2e2_ ==
条数 45 / 期望 45
选项实测 135 次
场景分布 gate:5 plaza:5 map:5 library:5 alchemy:5 sword:5 realm:5 forest:5 tribulation:5  覆盖 9/9
年龄起点分布 {"20":9,"22":14,"24":9,"26":7,"28":4,"30":2}
body 均长 51 字（最短 44 最长 59）
全库 id 重复 0
错误 0 条
提醒 0 条

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 62，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

口径说明同 E-02：`sim-events` 的一年一抽是引擎固定节奏，加卡只改「抽到谁」；数值一律用 `life.previewOption` 读（与玩家看到的 chip 同源），135 个选项全部落在 功德 ≤8 / 悟 ≤2 / 业 ±1 / 灵石 ±4 / 寿元 ≤+1 之内。

## 4. 改动文件清单

- `src/data_events_ext2.js`（唯一改动；45 张写进 `EVENTS_EXT2`）。
- 导入行追加 `bond`（`life.js` 已有导出）。
- 未动任何其它文件。

## 5. 待 lead 定 / 风险

1. **与 E-01 撞车风险最高的一批**：E-01 的分布建议里「游历见闻 12 / 魔道 6 / 三途 8」与本卡同区。我按「具体行当 + 具体物」写（车钱、渡价、镖队、符的保修、阵盘缺角），但仍可能与 E-01 的「游历/魔道」撞母题。需要 E-01 标题清单做一轮撞车表。
2. **魔道「业+1」用得较多**（9 张卡里有 10 处）：因为魔道不给物品、不给功法，唯一的代价出口就是业力。若 lead 认为业力太廉价，可改为「寿元上限 −0（不动）/ 亲疏− / 直接扣寿元 2 年」，但扣 2 年超出本卡「寿元−1」口径，所以我没做。
3. **`a2e2_credit_slip` 的「赊符（灵石 +3）」是当场拿钱、账留到以后**，目前没有「还账」的回响卡（不在本卡范围）。要么以后由 C/E 轨做一张 `a2e2_credit_slip` 的回响，要么把收益改成「灵石 0 + 一张符（但符不是既有 item key，不能加）」。请 lead 定：保留 +3 还是改 0。
4. **正文均长 51 字**，同上：与 `data_act2.js` 一致，不符合 E-01 的 70–120 口径，待 lead 统一。
5. `a2e2_old_magic` 标题「残卷后半」与既有 `e_shuzhai`「残卷」题材近；我保留了，因为桥段不同（那一张是读书，这一张是烧/练/找后半）。若 lead 要求改题，我换成「只借到一半」。

## 6. 下一轮建议（可选）

- 江湖这块最缺「回响」：赊出去的符、押下的注、卖掉的祖传剑，都可以在 10–20 年后由 E-04 或 C 轨收尾。建议把「江湖旧账」做成 3–5 张的轻链（不是 ledger 链，只是同 id 母题的跨幕对照）。
- 三途的「阵」在现有事件池里最薄（`tribulation`/`realm` 各一张），下次可单独补 6–8 张阵卡（布阵/破阵/借盘/阵眼），不必挤在 E-03。
