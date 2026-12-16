# REPORT_E-12 · 暮年 / 渡劫 / 后山补密（第一版 10/20，待反馈）

- 卡：E-12 ｜ 轨：E ｜ 分支：`deliver/E-12` ｜ 基线：`origin/main` `e9d7e94`
- 交付文件：
  - `src/data_events_ext10.js`（423 行；10 张事件卡，`e12_` 前缀）
  - `scripts/validate-content.mjs`（仅 1 行：ext10 的 id 前缀放行 `e12_`，见 §3）
  - `docs/handoff/REPORT_E-12.md`（本文件）
- 本版状态：**第一版待反馈**。按派单「先交样板 10 张」，等回执后再补到 20 张；不一次放量。

## 1. 完成内容（逐条对卡面）

- 写 `src/data_events_ext10.js`：10 张，60–80 岁，场景 `map ×4 / realm ×2 / tribulation ×2 / forest ×2`，题材覆盖 **旧账上门 / 交代后事 / 最后一件小事** 三类。
- 每张 3 个选项，至少 1 个有真代价（寿元 −1 / 灵石 −2~−4 / 业力 +1 / 失去机会）；`res` 2–4 句，写具体物、动作、价钱。
- 只用现有字段：`id/once/scenes/kicker/ageMin/ageMax/title/body/opts[{t,cond,res,fx}]`；无新系统字段、无新人物、无新物品。
- `who`/好感只用 `PEOPLE` 现有 id：`herb_keeper`（姜蘅）、`w_09`（盲厨子）；没有使用 `zhouyan`，也没有往 `PEOPLE` 加人。
- 避开 E-08（`a2e6_*`）已占的 24 个桥段（借据 / 最后一勺灯油 / 没画完的图 / 石室旧伴 / 泉 / 松砖 / 刻名 / 剑穗 / 木牌 / 台角石 / 最后一壶水 / 砍树 / 猎棚 / 记号绳 / 树根罗盘 / 林口灯）与 E-11（`a2e9_*`）10 个中段题材；10 个标题全库唯一。
- 原 ext10 头注释里的 `a2e10_` 写法同步改成 ROUND3 §4 的 `e12_` 口径，并标明「第一版 10/20」。

### 10 张清单

| # | id | 标题 | 年龄 | 场景 | 一句话 |
|---|---|---|---|---|---|
| 1 | `e12_map_medicine_roller` | 铜药碾 | 62–80 | map | 妇人带着公公的遗言来问：三十年前押在你这儿的铜药碾还在不在。 |
| 2 | `e12_map_last_horse` | 最后一班马 | 60–76 | map | 驿站裁马，你替手抖的马夫钉完最后一副掌，老青马槽里的草没动。 |
| 3 | `e12_map_sealed_jar` | 地窖里那坛 | 62–80 | map | 酒铺盘出去，地窖最里头有一坛写着你名字的酒，掌柜的儿子不敢开。 |
| 4 | `e12_map_twelfth_key` | 答不上来的那把 | 64–80 | map | 义庄交钥匙，十七把里第十二把你答不上来，后生自己试开了门。 |
| 5 | `e12_realm_bell_return` | 铃舌锈住了 | 62–80 | realm | 年轻时从秘境石室拿走的铜铃，三十年后带回去，石室已供了无名木牌。 |
| 6 | `e12_realm_sapling` | 石缝里的那棵 | 60–78 | realm | 石阶缝里的矮松活不过明年，姜蘅蹲在旁边，问你要不要移。 |
| 7 | `e12_trib_tile_debt` | 三片瓦 | 60–80 | tribulation | 渡劫落雷砸坏坡下屋顶，老妇人拿着三片新断的青瓦，在门口等你。 |
| 8 | `e12_trib_boots` | 台上那双靴 | 62–80 | tribulation | 台后翻出前任守台人留下的旧靴，说留给一个还会上台的人。 |
| 9 | `e12_forest_saw_in_tree` | 长进树里的锯 | 60–80 | forest | 三十年前借出去的锯长进老槐树，只剩半截锯条露在外面。 |
| 10 | `e12_forest_spring_promise` | 答应过的泉水 | 60–78 | forest | 盲厨子走不动了，还记着你答应带他去听那眼冬天冒热气的泉。 |

### id 前缀说明

本卡按 `DISPATCH_W4_ROUND3.md` §4 用普通池 `e12_`，**没有**用 `a2e10_` / `a2e12_`。本批 10 张年龄全在 60–80，不需要 26–55 岁中段口，因此没有 `a2e*` 卡；也没有 <20 岁的早段卡。全库 `e12_` 10 个 id 唯一。

## 2. 自检输出（原始输出尾部）

```
$ node --check src/data_events_ext10.js
（无输出，退出码 0）

$ node scripts/validate-content.mjs
   [PASS] 598 项 · id 唯一 598 / 标题重复 1 · 错误 0 · 提示 1
   [PASS] 68 项 · ext 开头 34 / ext 链 34 · 错误 0 · 提示 0
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 ...（40 个 64）
事件种类 79，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
借药 → FAIL 没有回声 / 拒借 → FAIL 没有回声 / 摸狗 → FAIL / 猫 → FAIL
借药·第三环 → FAIL / FAIL 第三环没到 / 埋狗·第三环 → FAIL / 锈剑·第三环 → FAIL
（与基线 e9d7e94 在独立 worktree 复跑一致；属 A-17 已记的「check-chain 7/10 夹具缺 origin/way/run」，F-01 范围，本卡未碰）
```

补充自检（脚本化，不落库）：

```
$ # 10 张卡字段审计：id 前缀 / 年龄 / 场景 / 选项数 / 是否有代价
cards 10
e12_map_medicine_roller 62-80 map 3 ok | 铜药碾
e12_map_last_horse 60-76 map 3 ok | 最后一班马
e12_map_sealed_jar 62-80 map 3 ok | 地窖里那坛
e12_map_twelfth_key 64-80 map 3 ok | 答不上来的那把
e12_realm_bell_return 62-80 realm 3 ok | 铃舌锈住了
e12_realm_sapling 60-78 realm 3 ok | 石缝里的那棵
e12_trib_tile_debt 60-80 tribulation 3 ok | 三片瓦
e12_trib_boots 62-80 tribulation 3 ok | 台上那双靴
e12_forest_saw_in_tree 60-80 forest 3 ok | 长进树里的锯
e12_forest_spring_promise 60-78 forest 3 ok | 答应过的泉水
dup ids 0 dup titles 0

$ # 30 个选项 fx 全部在 70 岁、灵石 20 的合成状态里执行
fx ok 30 fail 0
```

## 3. 改了什么 / 没改什么

- `src/data_events_ext10.js`：空数组 → 10 张卡（+412 行）。头注释改为 E-12 / `e12_` / 第一版 10/20。
- `scripts/validate-content.mjs`：**唯一一处卡外改动**，第 614 行 ext10 前缀
  `prefix: /^a2e10_/` → `prefix: /^(a2e10_|e12_)/`。
  原因：ROUND3 §4 要求普通池用 `e12_`，而现有 validator 仍按槽位桩只认 `a2e10_`；不放行则 `validate-content` 必报 ERROR。此行保留 `a2e10_` 兼容，不影响其它 ext11..ext14。
- 没改：`src/life.js`、`src/scenes.js`、`src/data_people*.js`、`package.json`、其它 `data_events_ext*`。
- 没加：新人物 / 新物品 / 新系统字段 / 新场景名 / 新 need key。

## 4. 前后指标

| 指标 | 改前（e9d7e94） | 改后 |
|---|---|---|
| `EVENTS` 事件池 | 588 | **598**（+10） |
| ext 扩展包接线 | 68 项（ext 开头 34 / ext 链 34） | 68 项（不变；新卡已并入 EVENTS，见上一行） |
| `validate-content` | ERROR 0 · WARN 2 | ERROR 0 · WARN 2（不变） |
| `test-ledger` | 222 PASS | 222 PASS（不变） |
| `check-chain` | 基线同款 FAIL（7/10 夹具） | 不变 |

## 5. 可达性：本卡当前 0 可见，需 F-01 排期（重点）

- 300 世抽样（每世 80 年、每世约 64 次抽卡，场景轮换 map/forest/tribulation）：**`e12_` 10 张出现 0 次**。
- 同口径下 E-08 的 `a2e6_*` 也是 0 次；原因是 60 岁后的档期被主线（`q2_*`/`s13`/`s14`/`s16`/`s19`）、年景（`mt_calamity`）和晚年代卡占满，最后才轮到普通整池。
- 这正是 A-17 / F-01「事件卡永不出现 367/550」的同一问题。本卡内容已并入 `EVENTS` 池，等 F-01 排期修复后可直接复测；我**没有**为了让自己可见去改 `src/life.js` 或塞 `trial`/`cond` 之类的取巧字段。
- 若 lead 希望 E-12 自带晚年入口，需要拍板是否允许在 `life.js` 给 `e12_` 一个 60+ 的抽签口（属 F-01 文件，本卡未动）。

## 6. 与谁有依赖

- **F-01**（可达性排期）：本卡 0 可见与 E-08 同因；F-01 合入后建议顺手复测 `e12_` 命中。
- **E-13..E-16**：若同样按 §4 用 `e13_..e16_`，validator 需要一并放行；本卡只改了 ext10 一行，未替别人扩权。
- **A-17 / A-23**：可把 `e12_` 加入可达性矩阵复跑。
- **E-09 / E-08**：题材边界见 §1，未复用其桥段；若 lead 认为「旧靴/旧铃」仍偏近，可在回执里点名替换。

## 7. 需要 lead 拍板 / 已知不足

1. **前缀口径**：`e12_` 与现有 validator 的 `a2e10_` 冲突，我按 ROUND3 §4 采用 `e12_` 并只放行 ext10。请确认是否统一把 ext10..ext14 的前缀规则改成 `e12_..e16_`；若 lead 自己改，可覆盖我这一行。
2. **晚年排期**：是否允许 F-01 给 `e12_` 一个 60–80 岁专属抽签口；不解决则本卡内容实际不可见（与 E-08 同）。
3. **样板方向**：10 张里旧账 5 / 后事 2 / 小事 3，渡劫台 2 张。请回执确认比例；若要更多渡劫台或更多「旧人最后一面」，我在 20 张版里补。
4. **无 `who` 的卡**：第 8 张「台上那双靴」写的是前任守台人（已在 49 岁离世的世界事件里），因此不挂 `addFavor('laozu')`，只留旧靴与烧纸；若要求每张都挂真人好感，我改成 `herb_keeper`/`w_09` 线或另换人物。
5. **数量**：本版 10/20，未放量；等回执后补 10 张（预计再加 `realm` 2、`tribulation` 2、`map` 3、`forest` 3，继续避开 E-08/E-11）。
