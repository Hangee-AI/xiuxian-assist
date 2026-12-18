# REPORT_E-16 · 奇遇 / 彩蛋 / 收藏向 16 张（W5）

- 结论：**PASS**
- 分支：`deliver/E-16` ｜ 基线：`5e6c969`（`main` = 5e6c969）
- 改动文件：`src/data_events_ext14.js`（19 → 645 行；+626 / −6）、`docs/handoff/REPORT_E-16.md`
- 未改：`src/life.js` / `src/scenes.js` / `scenes.html` / 其它事件文件 / 校验器

## 1. 张数与内容

**16 张 / 48 个选项**，全部 `a2e14_` 前缀、`once: true`、`scenes: ['any']`、`ageMin 26`、`ageMax 75`；5 张带既有 `cond` 特殊条件（way 已选 / 悟 ≥1 / 灵石 ≥1 / 境界 ≥1 / 年岁 ≥30），在 `audit-gated-cards` 审计态下 16/16 PASS。每张至少一条真实代价与一条轻选项；**0 处 `chain: true`**。

### 与云游 / 后山 / 图鉴挂钩（≥3 张，实际 10 张）

| 挂钩 | 卡 | 具体写法 |
|---|---|---|
| 云游 | `a2e14_cloud_tassel` / `a2e14_cloud_map_corner` / `a2e14_cloud_wind_line` / `a2e14_cloud_song` | 御剑回山风里的断剑穗、标「云路」的舆图残角、山后风口白线、耳边风的调子 |
| 后山 | `a2e14_backhill_stone_lamp` / `a2e14_backhill_iron_ring` / `a2e14_backhill_echo` / `a2e14_night_bloom` | 雾林无字石灯、心渊崖缝铁扣与麻绳、深处慢半拍回音、陡坡夜花 |
| 图鉴（百册） | `a2e14_backhill_stone_lamp` / `a2e14_codex_blank_page` / `a2e14_codex_tracks` | 选项调用既有 `codex.record(s,'scenery','sj_grove_1')` / `codex.record(s,'beasts','beast_04')`；写不进也不挡事 |

### 16 张清单

| # | id | 标题 | 条件 | 题眼 / 彩蛋 |
|---|---|---|---|---|
| 1 | `a2e14_cloud_tassel` | 风里一截剑穗 | — | 云带里卷来的半截烧过结头的剑穗 |
| 2 | `a2e14_cloud_map_corner` | 图角那片云 | — | 烧焦舆图残角的三处小岛与「云路」 |
| 3 | `a2e14_cloud_wind_line` | 山后那条白线 | way 已选 | 贴着草尖走的风线、踩上去七步 |
| 4 | `a2e14_backhill_stone_lamp` | 没名字的石灯 | — | 雾林无字石灯、香灰里三根香脚 |
| 5 | `a2e14_backhill_iron_ring` | 崖缝里的铁扣 | — | 心渊麻绳铁扣、背面「守」字、三只空碗 |
| 6 | `a2e14_backhill_echo` | 慢半拍的回音 | 悟 ≥1 | 深处回音尾音上挑、苔下旧凿痕 |
| 7 | `a2e14_codex_blank_page` | 多出来的一页 | 灵石 ≥1 | 百册空白页、页角指印、画白额虎入册 |
| 8 | `a2e14_codex_tracks` | 三趾的印子 | — | 雪地三趾大脚印、崖边白毛 |
| 9 | `a2e14_double_coin` | 两面一样的钱 | — | 钱串里两面都是字的厚铜钱 |
| 10 | `a2e14_rain_prescription` | 泡开的药方 | — | 雨后石缝药方、三钱防风、末尾小太阳 |
| 11 | `a2e14_extra_shadow` | 多出来的半只手 | 境界 ≥1 | 灯下影子多出半只手 |
| 12 | `a2e14_well_bell` | 井底的小铜铃 | — | 废井云纹铜铃、铃舌卡住 |
| 13 | `a2e14_moss_face` | 苔藓长成一张脸 | 年岁 ≥30 | 背阴石壁苔藓人脸、下巴滴水 |
| 14 | `a2e14_third_shoe` | 多出来的一只草鞋 | — | 门口码数大两指的旧草鞋 |
| 15 | `a2e14_night_bloom` | 天亮就谢 | — | 后山陡坡夜花、天亮缩成白粒 |
| 16 | `a2e14_cloud_song` | 耳边那支调子 | — | 御剑归来耳边风的三个弯 |

- 关键修正：**不用 `chain: true` / `sig` / `trial` 插队**；用既有 `a2e14_` 前缀进中段池与余拍中段口；`codex.record` 只记录既有百册条目，不新增系统字段。

## 2. 玩家可见

玩家在 26–75 岁的普通事件卡 / 年拍余事中会撞见低概率奇遇与彩蛋：云上飘下的剑穗、残角舆图、后山无字灯与崖缝铁扣、百册里多出来的空白页、两面同字的铜钱、井底小铜铃、门口多出的草鞋等；选完会进编年史并改变灵石 / 功德 / 好感 / 业力或悟，图鉴选项会在百册对应条目落一枚记录。

## 3. 自然命中率（≥200 世样本）

口径同 `scripts/sim-pace.mjs`（逐年 `drawEvent` + `drawSideEvent`、选项执行、200 世固定种子）。探针脚本与 `deliver/E-14` 同任务 `docs/handoff/REPORT_E-14.md` 附录为同一份 `/tmp/probe.mjs`。

```text
RUNS=200 PREFIX=a2e14 totalCards=16
livesWithAny=200/200 (100.0%) perLife median=10 max=15
top: a2e14_cloud_tassel:138/200(69%) a2e14_moss_face:138/200(69%) a2e14_third_shoe:135/200(68%) a2e14_cloud_wind_line:134/200(67%) a2e14_codex_tracks:134/200(67%) a2e14_backhill_stone_lamp:130/200(65%) a2e14_cloud_map_corner:129/200(65%) a2e14_backhill_echo:126/200(63%) a2e14_double_coin:126/200(63%) a2e14_rain_prescription:125/200(63%)
bottom: a2e14_cloud_map_corner:129(65%) a2e14_backhill_echo:126(63%) a2e14_double_coin:126(63%) a2e14_rain_prescription:125(63%) a2e14_cloud_song:125(63%) a2e14_backhill_iron_ring:121(61%) a2e14_well_bell:121(61%) a2e14_night_bloom:120(60%) a2e14_extra_shadow:119(60%) a2e14_codex_blank_page:102(51%)
cards >=60%: 14/16; >=50%: 16/16; >=15%: 16/16; >=1: 16/16
```

**对照验收线**：16/16 张均自然出现；**≥50% 的卡 16/16（100%）**；≥60% 的卡 14/16；平均单卡约 63.4%。40 世样本每世出现中位 10，16/16 张出现（最低 `double_coin` 21/40=53%）。

## 4. 门禁与自检

```text
$ node --check src/data_events_ext14.js
CHECK_OK

$ node scripts/validate-content.mjs
事件 653 · 心事 265 · 账本开头 42 · 回响链 46 · 人物 44
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
（WARN 2 为基线旧账，未新增）

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 … 64

$ node scripts/audit-gated-cards.mjs
16/16 PASS

$ node scripts/audit-gated-cards.mjs <本卡 16 个 id>
16/16 PASS
```

- 标题 / id 全库唯一（仅基线「丹房起火」重复）；去 AI 味扫词命中 0。

## 5. 复跑命令

```bash
node --check src/data_events_ext14.js
node scripts/validate-content.mjs
node scripts/test-ledger.mjs
node scripts/check-chain.mjs
node scripts/sim-events.mjs 40
node scripts/audit-gated-cards.mjs
node /tmp/probe.mjs 200 a2e14   # 脚本见 deliver/E-14 docs/handoff/REPORT_E-14.md 附录
node /tmp/probe.mjs 40 a2e14
```

## 6. 残留 / 限制

- 实机事件卡截图未出（本执行单元只做数据与模拟命中），需 lead 在完整工作区补走查。
- `a2e14_extra_shadow` 的 `log` 文案初稿曾误写 kind，已改回 `deed`（门禁扫描通过）。
- `codex.record` 在无 `localStorage` 的 Node 模拟里由 `codex.js` 内部 try/catch 吞掉，不抛错；实机写进百册既有条目，不新增分类或 id。
- 探针脚本未入库；标准门禁全部用仓库既有脚本可复跑。
- 远端同名旧 W4 分支已被本次 `--force-with-lease` 覆盖。

## 7. 远端证据

```text
$ git ls-remote https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/deliver/E-16
90245bd97bc2ab041e87897594682b9106715373	refs/heads/deliver/E-16

$ git rev-parse HEAD   # 本次采集时（内容提交；其后仅追加本报告 docs 提交）
90245bd97bc2ab041e87897594682b9106715373
```
