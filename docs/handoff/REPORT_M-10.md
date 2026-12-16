# REPORT_M-10 · 三途 / 魔道 / 场景专供 +16

- 卡：M-10（心事轨最后一张）｜ 分支：`deliver/M-10`
- 基线：`origin/main` `432bc8516c15dc54fb8c7bb6798e2a8db24fcfa0`（开工前重新 fetch 核对）
- 代码提交：`bb08bd589d8c834b5d11f77780e6190c732f79e9`
- 交付文件：`src/data_mind_ext9.js`（16 条）＋本报告
- 状态：**第一版待反馈**。16 条一次交齐；与本轨其余五个 ext 无依赖，可任意顺序合入。

## 1. 分组与触发（读既有 `l.craft.paths`，不新增字段）

`src/craft.js` 的 `learnPath()` 会把每条道途写成 `l.craft.paths[path] = { at, teacher, track: 'orth' | 'dark' }`；本包只读这个结构。

| 组 | 条数 | 触发条件 | 场景 |
|---|---:|---|---|
| 丹途 | 4 | `paths.dan.track === 'orth'` | `alchemy` |
| 符途 | 4 | `paths.fu.track === 'orth'` | `fu` |
| 阵途 | 4 | `paths.zhen.track === 'orth'` | `zhen` |
| 邪门 | 4 | 任一道途 `track === 'dark'` | `zhen` / `realm` / `fu` / `alchemy` |

- 没选道途：0 条；只走正道：对应三途各 4 条；走邪门：只有邪门 4 条，看不到正道那组。实测见 §4.4。
- 未发道途、未改 `craft`、未新增修为来源；`pay.karma` 只在邪门四条用 `+1`（既有字段，含义是「业」，与 `life.js` 的 `karma()` 一致）。

## 2. 数量与字段

- `MINDS_EXT9.length = 16`，`mx9_` 唯一 id 16/16，16 条互不重复人物组合。
- 只用 `npc/title/say/call/need/pay/due/weight/scene/when/hint`；无 `after`、无 `chain`（三条道途心事不挂在旧线之后，学会道途即可见）。
- 正道 12 条：bond 1–2、merit 6–8、karma 0；邪门 4 条：bond 1–2、merit 5、karma +1。
- due 7–10、weight 4–6；场景只用 `alchemy/fu/zhen/realm`，均在 `VALID_SCENES` 内。

## 3. 16 条清单

| # | id | 人物 | 标题 | 组 | need |
|---:|---|---|---|---|---|
| 1 | `mx9_dan_blue` | 丹房婆婆 `dan_granny` | 火里那点蓝 | 丹 | `brew×2` |
| 2 | `mx9_dan_dregs` | 小满 `xiao` | 药渣 | 丹 | `herb×1 + visit_alchemy×1` |
| 3 | `mx9_dan_wait` | 丹房婆婆 `dan_granny` | 开炉后的一炷香 | 丹 | `brew×1` |
| 4 | `mx9_dan_bitter` | 小满 `xiao` | 苦的那一味 | 丹 | `herb×2` |
| 5 | `mx9_fu_edge` | 卖符的人 `fu` | 符纸的边 | 符 | `craft_fu×2` |
| 6 | `mx9_fu_cinnabar` | 卖符的人 `fu` | 朱砂调不开 | 符 | `visit_map×1 + craft_fu×1` |
| 7 | `mx9_fu_waste` | 符摊小妹 `fu_shopgirl` | 画废的符 | 符 | `craft_fu×1 + visit_plaza×1` |
| 8 | `mx9_fu_ash` | 符摊小妹 `fu_shopgirl` | 符灰 | 符 | `craft_fu×1` |
| 9 | `mx9_zhen_corner` | 游方老道 `w_12` | 东北角 | 阵 | `visit_realm×1 + copy×1` |
| 10 | `mx9_zhen_magnet` | 游方老道 `w_12` | 磁石翻身 | 阵 | `visit_realm×1` |
| 11 | `mx9_zhen_seat` | 面具客 `w_14` | 窟心的位 | 阵 | `copy×1` |
| 12 | `mx9_zhen_paint` | 面具客 `w_14` | 阵纹的旧漆 | 阵 | `visit_realm×1 + copy×1` |
| 13 | `mx9_dark_step` | 魔道女子 `w_07` | 少踏一步 | 邪门 | `copy×1`，karma +1 |
| 14 | `mx9_dark_lamp` | 绛衣 `jiangyi` | 不亮的灯 | 邪门 | `visit_realm×1`，karma +1 |
| 15 | `mx9_dark_name` | 面具客 `w_14` | 借一个名字 | 邪门 | `craft_fu×1`，karma +1 |
| 16 | `mx9_dark_price` | 魔道女子 `w_07` | 换来的东西 | 邪门 | `visit_alchemy×1`，karma +1 |

## 4. 与 M-06~M-09 的 66 条不撞

- 已用物件清单核对：M-06（除名页/废丹罐/缺页/旧判词/剑牌/话本结尾/湿赊条/门牌/利钱/饼/旧绳/药签/磨刀石/罐沙/碎瓦/草鞋）、M-07（草帘/姜片/酒坛/借书/网/芦苇/缠手布/孩子名/界石灯/凉水/石缝草/旧袍/还书/未开刃的剑/抽屉签/铜药匙/旧票/还债）、M-08（册页/认苗/石下信/鞘内地址/界石名/钥匙/剑印/手记空页/账本末行/台脚纸/旧物/前世名/风里声/字迹/封匣）、M-09（玉牌/钥匙串/乌木尺/炉火/缺剑/错字/摊布/折角/钱柜/腰牌/地契/赔话/盐/旧衣/卦签/岔路图）——本包 16 件全部是新的：火色、药渣、开炉等待、苦味、符纸边、朱砂、废符、符灰、缺角阵纹、磁石、窟心位、旧漆、少踏一位、不亮的灯、借名符、匣中之物。
- 与既有 `data_mind.js` 的丹房/符摊/阵窟条目（`chen_*`、`fu_*`、`zhen_*`）也无同题：既有写的是拜师、开炉、画符流程，本包写的是三途入门后的手感与规矩。
- 未写赵阈、陈执事、守台老人（已离场/身死），未写任何 70 岁后末段内容（M-09 已覆盖）。

## 5. 自检原始输出（本分支 = main + 本文件）

### 5.1 `node --check src/data_mind_ext9.js`

```text
（无输出，退出码 0）
```

### 5.2 `node scripts/validate-content.mjs`

```text
事件 550 · 心事 199 · 账本开头 34 · 回响链 38 · 人物 40

-- 2. 心事 MINDS --
   [PASS] 199 项 · id 唯一 199 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 40 项 · PEOPLE_ORDER 23 人 / NPCS 11 人 · 错误 0 · 提示 0
...
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
```

退出码 **0**；两条 WARN 均为基线旧账。

### 5.3 `node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 80，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

退出码 **0**。

### 5.4 分组触发 + 16 条接取 / 计数 / 交差

```text
none: 0 ->
orth-dan: 4 -> dan
orth-fu: 4 -> fu
orth-zhen: 4 -> zhen
dark-fu: 4 -> dark
COUNT=16 FLOWS=16/16
FLOW_EXIT=0 VALIDATE_EXIT=0 SIM_EXIT=0
```

## 6. 已知不足 / 待 lead 定

1. **邪门四条加业**：每条 `karma +1`，四件走完等于 `karma 4`，会实打实抬高渡劫风险（`life.js` 用 `karma` 算风险与真元）。这是有意的代价设计；若 lead 认为心事不该改业，可整组去掉 `karma`，四处改动。
2. **阵途没有 `visit_zhen` 计数键**：`need` 白名单里没有对应项，阵途四条改用 `copy/visit_realm` 承担动作；如果要「到阵眼落一次」，需要 K 轨先加键，本卡未自行扩白名单。
3. **道途师父未直接出场**：`TEACHERS.dan/zhen`（丹峰长老、跛子）不是 `PEOPLE` id，无法作 `npc`；丹途用丹房婆婆/小满，阵途用游方老道/面具客代述。若 lead 希望师父亲自出现，需要 N 轨补人物卡。
4. **`w_07`/`w_14`/`w_12` 可能回显 id**：三者不在 11 个固定 `NPCS`，`life.mindWho()` 旧文案可能显示 id（M-03/M-04 已报，RULINGS Q3）。
5. **未跑浏览器实机**：按 §0 只做 Node 校验、事件模拟与流程测试。

## 7. 边界 / 下一步

- 只改 `src/data_mind_ext9.js` 与本报告；未动 `life.js`、`craft.js`、`data_paths.js`、人物文件、校验器，未推 main。
- 推送仅 `HEAD:deliver/M-10`，不 force。
- 心事轨 6 张（M-05~M-10）到此全部交完；下一个任务等 lead 指派。
