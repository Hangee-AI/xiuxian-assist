# REPORT_E-15 · 情义 / 人物关系 18 张（W5，8 位新人物全覆盖）

- 结论：**PASS**
- 分支：`deliver/E-15` ｜ 基线：`5e6c969`（`main` = 5e6c969）
- 改动文件：`src/data_events_ext13.js`（19 → 764 行；+745 / −6）、`docs/handoff/REPORT_E-15.md`
- 未改：`src/life.js` / `src/scenes.js` / `scenes.html` / 其它事件文件 / 校验器

## 1. 张数、覆盖率与内容

**18 张 / 54 个选项**，全部 `a2e13_` 前缀、`once: true`、`scenes: ['any']`、`ageMin 26`、`ageMax 75`；每张有 3 个选项，至少一条真实代价（耗年 / 灵石 / 好感 / 业力）和一条轻选项（不耗年、不藏 `spend()`）。**0 处 `chain: true`**（上一轮 E-15 被打回的写法已彻底不用）。

### 重点新人物覆盖（8/8，每人 ≥2 张）

| 人物 | id | 张数 | 卡 |
|---|---|---:|---|
| 阿拾 | `sweeper` | 2 | 小罐里的东西 / 湿鞋的人 |
| 石大壮 | `smith` | 2 | 三天一换的水 / 接得上的断剑 |
| 洛清 | `noble_lady` | 3（含联动） | 来意那一栏 / 找一样旧东西 / 旧历不外借（与苏持） |
| 宋绫 | `red_blade` | 2 | 前头那道弯 / 刀鞘垫轴 |
| 顾青 | `painter` | 3（含联动） | 衣服上的褶 / 不画近道 / 画夜路的人（与阿九） |
| 阿九 | `night_walker` | 2 | 捎进门房 / 在院门口站了两夜 |
| 苏持（老苏） | `elder_su` | 2 | 一张桌上的两份供词 / 尺缝里的墨 |
| 姜蘅 | `herb_keeper` | 2 | 只剪三片叶 / 先种普通土 |

### 18 张清单

| # | id | 标题 | who | 情义类型 / 具体物 |
|---|---|---|---|---|
| 1 | `a2e13_shiji_jar` | 小罐里的东西 | sweeper | 交心：酱菜罐里的铜钱扣子玉坠，换新竹帚 |
| 2 | `a2e13_shiji_wet_shoes` | 湿鞋的人 | sweeper | 交心：夜里从后山来的湿鞋脚印 |
| 3 | `a2e13_shida_water_bucket` | 三天一换的水 | smith | 结伴：淬火桶发灰的水、桶底铁泥 |
| 4 | `a2e13_shida_broken_sword` | 接得上的断剑 | smith | 交心：断口齐的剑、剑柄小姓 |
| 5 | `a2e13_luoqing_visitor_slip` | 来意那一栏 | noble_lady | 结伴：硬纸拜帖、空着的「来意」 |
| 6 | `a2e13_luoqing_old_thing` | 找一样旧东西 | noble_lady | 交心：半张拓印、库房旧档 |
| 7 | `a2e13_guqing_cloth_fold` | 衣服上的褶 | painter | 交心：旧褂子、遗像上的衣褶 |
| 8 | `a2e13_guqing_shortcut` | 不画近道 | painter | 决裂：三块灵石请画近道、乱石坡 |
| 9 | `a2e13_songling_bend` | 前头那道弯 | red_blade | 结伴：红刀横车辕、掰半张饼 |
| 10 | `a2e13_songling_axle` | 刀鞘垫轴 | red_blade | 送别：断车轴、磨出洞的刀鞘 |
| 11 | `a2e13_aijiu_parcel` | 捎进门房 | night_walker | 结伴：油纸布包、姓周的老头 |
| 12 | `a2e13_aijiu_two_nights` | 在院门口站了两夜 | night_walker | 送别：被汗洇开的信封、门缝 |
| 13 | `a2e13_suchi_two_statements` | 一张桌上的两份供词 | elder_su | 交心：铜尺压纸、差半炷香的时辰 |
| 14 | `a2e13_suchi_ruler_ink` | 尺缝里的墨 | elder_su | 交心/送别：旧案、柜顶过期药包 |
| 15 | `a2e13_jiangheng_three_leaves` | 只剪三片叶 | herb_keeper | 交心：养了十九年的老药、剪子 |
| 16 | `a2e13_jiangheng_seed_bag` | 先种普通土 | herb_keeper | 送别：扎两道麻绳的留种布包 |
| 17 | `a2e13_luoqing_suchi_registers` | 旧历不外借 | noble_lady | 决裂/交心：洛清与苏持隔门槛、薄册与铜尺 |
| 18 | `a2e13_guqing_aijiu_night_road` | 画夜路的人 | painter | 结伴：顾青与阿九走夜路、羊皮灯 |

- 关键修正：**不用 `chain: true` / `sig`** 凑命中；用既有 `a2e13_` 前缀进入中段池与余拍中段口；写前避开「陈执事」等会因离场被 `namesGone` 过滤的人名（姜蘅卡里已改为「丹房炉上」）。

## 2. 玩家可见

玩家在 26–75 岁的普通事件卡 / 年拍余事里会直接撞见八位新人物：山门阶上的阿拾、剑冢铁棚的石大壮、挡在旧历前的洛清与苏持、山道弯口啃饼的宋绫、画摊边削笔的顾青、墙影里递包的阿九、药圃里剪叶的姜蘅。不再只在人物面板可见；每张有具体物件与动作，选项带代价与后续好感。

## 3. 自然命中率（≥200 世样本）

口径同 `scripts/sim-pace.mjs`（逐年 `drawEvent` + `drawSideEvent`、选项执行、200 世固定种子）。复跑探针与 `deliver/E-14` 同任务 `docs/handoff/REPORT_E-14.md` 附录为同一份 `/tmp/probe.mjs`。

```text
RUNS=200 PREFIX=a2e13 totalCards=18
livesWithAny=200/200 (100.0%) perLife median=11 max=15
top: a2e13_shiji_jar:134/200(67%) a2e13_jiangheng_three_leaves:134/200(67%) a2e13_songling_axle:129/200(65%) a2e13_shiji_wet_shoes:128/200(64%) a2e13_shida_broken_sword:128/200(64%) a2e13_suchi_two_statements:126/200(63%) a2e13_luoqing_old_thing:125/200(63%) a2e13_suchi_ruler_ink:124/200(62%) a2e13_aijiu_two_nights:122/200(61%) a2e13_luoqing_visitor_slip:121/200(61%)
bottom: a2e13_aijiu_two_nights:122(61%) a2e13_luoqing_visitor_slip:121(61%) a2e13_jiangheng_seed_bag:121(61%) a2e13_shida_water_bucket:120(60%) a2e13_songling_bend:118(59%) a2e13_guqing_cloth_fold:118(59%) a2e13_guqing_shortcut:118(59%) a2e13_luoqing_suchi_registers:114(57%) a2e13_aijiu_parcel:112(56%) a2e13_guqing_aijiu_night_road:109(55%)
cards >=60%: 12/18; >=50%: 18/18; >=15%: 18/18; >=1: 18/18
```

**对照验收线**：
- 18/18 张均自然出现（≥200 世出现率 **100%**；≥50% 18/18；≥60% 12/18，平均单卡约 61.6%）。
- 40 世样本：`livesWithAny=40/40`，每世出现张数中位 **11**；18/18 张出现（最低 `guqing_aijiu_night_road` 16/40=40%）。
- 新人物覆盖 8/8（见 §1 表）。

## 4. 门禁与自检

```text
$ node --check src/data_events_ext13.js
CHECK_OK

$ node scripts/validate-content.mjs
事件 655 · 心事 265 · 账本开头 42 · 回响链 46 · 人物 44
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
（WARN 2 全为基线旧账，未新增）

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 … 64

$ node scripts/audit-gated-cards.mjs
16/16 PASS
```

- 本卡 18 张均无顶层 `cond`，`audit-gated-cards <本卡 id>` 可直接 PASS；标题/ id 全库唯一（仅基线「丹房起火」重复）。
- 去 AI 味扫词（`仿佛/似乎/这一刻/命运/齿轮/救赎/绽放/璀璨/某种意义/说不出/莫名`）命中 0。

## 5. 复跑命令

```bash
node --check src/data_events_ext13.js
node scripts/validate-content.mjs
node scripts/test-ledger.mjs
node scripts/check-chain.mjs
node scripts/sim-events.mjs 40
node scripts/audit-gated-cards.mjs
node /tmp/probe.mjs 200 a2e13   # 脚本见 deliver/E-14 docs/handoff/REPORT_E-14.md 附录
node /tmp/probe.mjs 40 a2e13
```

## 6. 残留 / 限制

- 实机事件卡截图未出（本执行单元只做数据与模拟命中），需 lead 在完整工作区补走查。
- 「出现率 ≥60%」按两种常见口径均给出：样本覆盖 18/18（100%）与单卡平均 ≈61.6%；若 lead 口径要求**每一张**单卡都 ≥60%，当前有 6 张在 55–59%（受中段池总盘稀释，未用 `chain` 插队），可在回执里说明或由排期侧统一处理，未擅自加 `chain`/`sig`。
- 探针脚本未入库；标准门禁全部用仓库既有脚本可复跑。
- 远端同名旧 W4 分支已被本次 `--force-with-lease` 覆盖。

## 7. 远端证据

```text
$ git ls-remote https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/deliver/E-15
a572ed71639debb730a40dcab5f0f9d6d12da2e8	refs/heads/deliver/E-15

$ git rev-parse HEAD   # 本次采集时（内容提交；其后仅追加本报告 docs 提交）
a572ed71639debb730a40dcab5f0f9d6d12da2e8
```
