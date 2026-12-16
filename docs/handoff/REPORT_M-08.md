# REPORT_M-08 · 长线 / 跨世 / 传承 +16

- 卡：M-08 ｜ 轨：M（心事）｜ 分支：`deliver/M-08`
- 基线：`origin/main` `432bc8516c15dc54fb8c7bb6798e2a8db24fcfa0`（开工前重新 fetch 核对）
- 代码提交：`bda716671d132026d151970d5727e06cc8ef23b4`
- 交付文件：`src/data_mind_ext7.js`（16 条）＋本报告
- 状态：**第一版待反馈**。16 条一次交齐；不依赖 M-06/M-07，也不依赖任何未合入分支。

## 1. 数量与口径

- `MINDS_EXT7.length = 16`，`mx7_` 唯一 id 16/16。
- 结构：**长线续篇 10 条**（接在既有长链之后，写「交给下一个人」的事）＋**跨世/传承 6 条**（前世旧物、旧册里的同名、风里的声音、封匣留话）。
- 全部新开 chain、`step: 1` 接既有心事；`after` 只指向已合入 main 的条目，**不引用 `mx5_` / `mx6_`**，三卡可任意顺序合入。
- 字段只用既有的 `npc/title/say/call/need/pay/due/weight/scene/when/chain/step/after/keepsake/hint`；**未新增系统字段、未新增修为来源**，`pay` 只有 bond/merit/log。
- 数值：bond 1–2、merit 6–8；无 karma、无物品、无灵石；due 8–10、weight 4–5。

## 2. 跨世题材的边界（按 S-13）

`docs/lore/cycle-and-legacy.md` 的口径是「旧世留下记录，不留下旧关系；旧账可被读到；似曾相识只给一句话」。本包据此：

- 前世旧物只读 `l.relicMemo`（既有字段，注释写明「只作念想，不作属性」），用 `when: (l) => (l.relicMemo || []).length > 0` 控制出现；文本不写「你就是我前世的人」。
- 「有上一世」只读 `l.lineage.from`（既有字段），用 `when: (l) => !!(l.lineage && l.lineage.from)`；不恢复前世好感、记忆、姓名。
- 不写转世证明、不写前世姓名、不给专属加成；`keepsake` 只用于本世留存（`mx7k_sealed_slip`）。
- 未改动 `life.js`、`codex.js`、`data_echo.js`，跨世只体现在文本与既有状态判断上。

## 3. 16 条清单

| # | id | npc / 人物 | 标题 | 前置 `after` | need | due / weight / scene |
|---:|---|---|---|---|---|---|
| 1 | `mx7_shen_next_page` | `shen` / 沈三 | 册子的下一页 | `mx3_shen_sheath` | `copy×1` | 10 / 5 / `plaza` |
| 2 | `mx7_xiao_teach` | `xiao` / 小满 | 认三种苗 | `xiao_name` | `visit_forest×2` | 9 / 5 / `forest` |
| 3 | `mx7_qingwu_letter` | `qingwu` / 青梧 | 压在石头下的信 | `qingwu_shore` | `copy×1 + visit_map×1` | 9 / 5 / `map` |
| 4 | `mx7_baitang_address` | `baitang` / 白棠 | 鞘里的地址 | `baitang_after` | `visit_map×1 + visit_sword×1` | 10 / 5 / `sword` |
| 5 | `mx7_peiqi_names` | `peiqi` / 裴七 | 界石后头的名字 | `mx_peiqi_flint` | `visit_forest×1` | 9 / 4 / `forest` |
| 6 | `mx7_jiangyi_key` | `jiangyi` / 绛衣 | 钥匙交给谁 | `jiangyi_seal` | `visit_realm×1` | 8 / 4 / `realm` |
| 7 | `mx7_zhao_print` | `zhao` / 赵阈 | 石阶上的剑印 | `zhao_word` | `visit_plaza×1 + visit_map×1` | 8 / 5 / `plaza` |
| 8 | `mx7_chen_blank` | `chen` / 陈执事 | 手记的空白页 | `chen_last` | `copy×1` | 9 / 4 / `alchemy` |
| 9 | `mx7_lv02_lastline` | `lv_02` / 沈红绡 | 账本最后一行 | `mx3_lv02_interest` | `copy×1` | 10 / 5 / `plaza` |
| 10 | `mx7_laozu_next` | `laozu` / 守台老人 | 留给下一个上台的人 | `laozu_paper` | `copy×1 + visit_tribulation×1` | 10 / 5 / `tribulation` |
| 11 | `mx7_self_relic` | `null` / 自己 | 认不出的旧物 | `mx_self_roofs` | `visit_map×1` | 9 / 4 / `map` |
| 12 | `mx7_libclerk_prior` | `lib_clerk` / 老执事 | 上一世的名字 | `mx2_lv04_cover` | `copy×2` | 10 / 4 / `library` |
| 13 | `mx7_chen_relic` | `chen` / 陈执事 | 旧物认人 | `mx_chen_leaf` | `visit_alchemy×1` | 8 / 4 / `alchemy` |
| 14 | `mx7_nvzi_wind` | `nvzi` / 那个女子 | 风里的声音 | `mx_nvzi_count` | `visit_sword×1` | 9 / 4 / `sword` |
| 15 | `mx7_fu_hand` | `fu` / 卖符的人 | 不是你的字 | `mx_fu_tally` | `copy×1` | 9 / 4 / `library` |
| 16 | `mx7_zongzhu_seal` | `zongzhu` / 掌门 | 封进匣子的一句 | `mx_shen_roll` | `copy×1` | 10 / 5 / `plaza` |

## 4. 与 M-06 / M-07 的题材边界

- M-06 的 16 件物件（草鞋、磨刀石、碎瓦、药签、旧绳、饼、利钱、罐沙等）与本包零重合。
- M-07 的 18 件（草帘、姜片、酒坛、借书逾期、网、芦苇、缠手布、孩子名字、界石灯、凉水、石缝草、旧袍、还书、没开刃的剑、抽屉签、铜药匙、旧票、还债）与本包零重合。
- 相邻但不同的两处，已在写法上区分开：
  - 小满：M-06 是「在药圃写药签」，本包是「跟着认苗、分苗」的手上活，落点写「竹牌上一个字也没写」。
  - 卖符的人：M-06 是退多给的利钱，本包是在账本里认一行不是他写的字。
- 本包不写「碑」与「名字刻石」——这两块是赵阈与剑冢的既有主戏，只有第 5、7、14 条轻轻擦到界石与剑印，均未改写既有判定。

## 5. 可达性

- `zhao` 33 岁离场、`chen` 41 岁换人、`laozu` 49 岁身死（`NPC_GONE`）。
- 赵阈第 7 条接 `zhao_word`（早期链），只要求 `!!l.met.zhao`，不设年龄下限。
- 陈执事第 8、13 条 `when: 20–40`；守台老人第 10 条 `when: 25–48`。
- 第 11、13 条要求至少有一件前世旧物；第 12 条要求存在上一世记录。没有这两项状态的普通存档不会看到这三条，属预期。
- 第 11 条 `npc: null`、带 `scene: 'map'`：按现有实现，这类条目在舆图被叫住时接取，不进 `mindTick` 候选池。

## 6. 自检原始输出（本分支 = main + 本文件）

### 6.1 `node --check src/data_mind_ext7.js`

```text
（无输出，退出码 0）
```

### 6.2 `node scripts/validate-content.mjs`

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

退出码 **0**；WARN 2 均为基线旧账。

### 6.3 `node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 81，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

退出码 **0**。

### 6.4 16 条接取 / 计数 / 交差（临时脚本，未入库）

每条验证：前置未完成不能接 → 写入 `mindDone[after]` 后可接 → 条件未满不能交 → `mindDo` 做满 → `mindFinish` 成功。`when` 另在 18/30/50/80 岁、有/无旧物与前世记录等状态下求值，均不抛错。

```text
FLOWS_OK=16/16
FLOW_EXIT=0 VALIDATE_EXIT=0 SIM_EXIT=0
```

## 7. 已知不足 / 待 lead 定

1. **`lv_02` 与 `nvzi` 的显示名**：二者在 `PEOPLE` 中但不在 11 个固定 `NPCS`，`life.mindWho()` 只查 `NPCS`，旧文案可能回显 id。M-03/M-04 已报同一问题（RULINGS Q3），本卡未改 `life.js`。
2. **三条依赖存档状态**：第 11、12、13 条分别依赖 `relicMemo` 与 `lineage.from`。若 lead 希望所有玩家都能看到「跨世」这组，只能按 S-13 另开普通版本，或去掉 `when`；本版按「有前世记录才出现」处理，避免凭空讲前世。
3. **未做 3000 世统计**：长链条目在完整一生中的实际完成率未统计；若 A-17/A-23 报稀疏，可下调 `when` 或改接更早前置。
4. **未跑浏览器实机**：按 §0 只做 Node 校验、事件模拟与流程测试，未构建/发布。

## 8. 边界 / 下一步

- 只改 `src/data_mind_ext7.js` 与本报告；未动 `life.js`、人物文件、校验器、其他 ext，未推 main。
- 推送仅 `HEAD:deliver/M-08`，不 force。
- 下一个任务等 lead 指派。
