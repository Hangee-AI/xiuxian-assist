# REPORT_M-09 · 结局前 / 大限前 / 渡劫前 +16

- 卡：M-09 ｜ 轨：M（心事）｜ 分支：`deliver/M-09`
- 基线：`origin/main` `432bc8516c15dc54fb8c7bb6798e2a8db24fcfa0`（开工前重新 fetch 核对）
- 代码提交：`cafa0ec456cd7004e85d1d759c0ac64be7b5a6ac`
- 交付文件：`src/data_mind_ext8.js`（16 条）＋本报告
- 状态：**第一版待反馈**。16 条一次交齐；不依赖其他未合入分支。

## 1. 触发条件（照卡面写死在 `when`）

| 组 | 条件 | 条数 | 含义 |
|---|---|---:|---|
| A 大限前 | `l.year >= 60 && (l.span \|\| 80) - l.year <= 8` | 8 | 余寿不足八年，交代后事、放下 |
| B 最后三年 | `l.year >= 60 && (l.span \|\| 80) - l.year <= 3` | 4 | 托付、见最后一面 |
| C 渡劫前 | `l.year >= 70 && !s.tribulation` | 4 | 上台之前的一件小事 |

- 用 `l.span`（既有寿元字段）算余寿，不用固定年龄：寿元被折过的人会更早看到 A/B 组。
- C 组沿用 M-05 的窗口（70 岁且未渡劫），但人物与题材完全不重合，见 §3。
- 实测触发：`year=50/65` 三组均为 0；`year=72, span=80`（余寿 8）A+C 共 12 条；`year=79`（余寿 1）16 条全部可开。

## 2. 数量与字段

- `MINDS_EXT8.length = 16`，`mx8_` 唯一 id 16/16；16 位人物各 1 条，无重复人物。
- 字段只用既有的 `npc/title/say/call/need/pay/due/weight/scene/when/hint/keepsake`；**未新增字段、未新增修为来源**。
- pay 只有 bond/merit/log：bond 1–2、merit 6–8；无 karma、无物品、无灵石。
- due 5–7（末段内容，期限短，避免人已不在山上还挂着）；weight 4–6。
- 无 `after`、无 `chain`：末段内容不挂在别的线后面，避免先决条件缺失时永不出现。
- 标题与现有 183 条无重名。

## 3. 16 条清单与「不重复」说明

| # | id | 人物 | 标题 | 组 | need |
|---:|---|---|---|---|---|
| 1 | `mx8_zongzhu_token` | 掌门 `zongzhu` | 玉牌压在谁手里 | A | `visit_plaza×1` |
| 2 | `mx8_libclerk_keys` | 老执事 `lib_clerk` | 一串钥匙 | A | `visit_library×2` |
| 3 | `mx8_measure_rest` | 执尺长老 `measure_elder` | 尺横在石上 | A | `visit_plaza×1` |
| 4 | `mx8_dan_lastfire` | 丹房婆婆 `dan_granny` | 最后一炉火 | A | `brew×1` |
| 5 | `mx8_swordmaid_missing` | 守剑婢 `swordmaid` | 少的那一柄 | A | `visit_gate×1 + visit_sword×1` |
| 6 | `mx8_libscribe_wrongchar` | 抄书人 `lib_scribe` | 抄错的那个字 | A | `copy×1` |
| 7 | `mx8_fushopgirl_cloth` | 符摊小妹 `fu_shopgirl` | 摊布裁两半 | A | `visit_plaza×1` |
| 8 | `mx8_steward_corners` | 红姑 `steward` | 名册折角 | A | `visit_plaza×1` |
| 9 | `mx8_lv02_lastcount` | 沈红绡 `lv_02` | 钱柜清最后一遍 | B | `visit_plaza×1` |
| 10 | `mx8_lv04_badge` | 师叔 `lv_04` | 旧腰牌挂回去 | B | `visit_plaza×1` |
| 11 | `mx8_w04_deed` | 农妇 `w_04` | 一张地契 | B | `visit_map×1` |
| 12 | `mx8_w05_apology` | 那个动手的人 `w_05` | 一句赔话 | B | `visit_map×1` |
| 13 | `mx8_w09_salt` | 盲厨子 `w_09` | 最后一把盐 | C | `visit_plaza×1` |
| 14 | `mx8_w11_coat` | 雾里的人 `w_11` | 那件旧衣 | C | `visit_forest×2` |
| 15 | `mx8_w12_lasthex` | 游方老道 `w_12` | 最后一卦 | C | `visit_map×1` |
| 16 | `mx8_w14_map` | 从秘境出来的人 `w_14` | 画一张图 | C | `copy×1` |

**避开 M-05**：M-05 的 16 人（`shen/nvzi/xiao/fu/baitang/jiangyi/peiqi/qingwu/elder_03/w_01/w_03/w_06/w_08/w_10/w_13/w_15`）本包一个未用；主题也未重复（M-05 是「最后一件日常小事」，本包是交牌、交钥匙、交尺、交账、交地契、赔一句话这类交接）。

**避开 M-06/M-07/M-08**：不写药签、剑牌、旧绳、草鞋、磨刀石、碎瓦、草帘、网、芦苇、缠手布、界石灯、铜药匙、旧票、传家册页、前世旧物；本包物件全部是新的（玉牌、钥匙串、乌木尺、炉火、缺的一柄剑、抄错的字、摊布、名册折角、钱柜、旧腰牌、地契、一句赔话、盐、旧衣、卦签、岔路图）。

**避开「离场前」**：M-07 处理的是赵阈（33 岁）、陈执事（41 岁）、守台老人（49 岁）离场前的二段线；这三人本包一条未写，16 条全部在 60 岁以后的寿命末端。

## 4. 自检原始输出（本分支 = main + 本文件）

### 4.1 `node --check src/data_mind_ext8.js`

```text
（无输出，退出码 0）
```

### 4.2 `node scripts/validate-content.mjs`

```text
事件 550 · 心事 199 · 账本开头 34 · 回响链 38 · 人物 40

-- 2. 心事 MINDS --
   [PASS] 199 项 · id 唯一 199 · 错误 0 · 提示 0
...
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
```

退出码 **0**；两条 WARN 均为基线旧账。

### 4.3 `node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 75，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

退出码 **0**。

### 4.4 16 条接取 / 计数 / 交差 + 触发分组

```text
year=50 span=80 A/B/C on=0:
year=65 span=80 A/B/C on=0:
year=72 span=80 A/B/C on=12: mx8_zongzhu_token,...,mx8_w14_map
year=79 span=80 A/B/C on=16: 全部 16 条
COUNT=16 FLOWS=16/16
FLOW_EXIT=0 VALIDATE_EXIT=0 SIM_EXIT=0
```

## 5. 已知不足 / 待 lead 定

1. **B 组可能太窄**：余寿 ≤3 年才开，若玩家在 79 岁渡劫直接离开，B 组四条可能来不及。要放宽可把阈值改成 ≤5，一处改四行。
2. **A/B 组会同时开**：余寿 ≤3 时 A 组也满足，16 条全开，靠 `MIND_MAX` 与 weight 自然排队；若 lead 希望 B 组独占末段，可给 A 组加 `(l.span||80) - l.year > 3`。
3. **`lv_02`/`w_04` 等非 `NPCS` 人物**：`life.mindWho()` 只查 11 个固定 `NPCS`，旧文案可能回显 id（M-03/M-04 已报，RULINGS Q3）。本卡未改 `life.js`。
4. **未做 3000 世统计**：只验证了触发窗口与流程，未统计实际一生中能完成几条。
5. **未跑浏览器实机**：按 §0 只做 Node 校验、事件模拟与流程测试。

## 6. 边界 / 下一步

- 只改 `src/data_mind_ext8.js` 与本报告；未动 `life.js`、人物文件、校验器、其他 ext，未推 main。
- 推送仅 `HEAD:deliver/M-09`，不 force。
- 下一个任务等 lead 指派。
