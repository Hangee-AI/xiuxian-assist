# REPORT_N-15 · 新人物 4 人（4/4 完成，待 R-N-15）

- 状态：**4/4 已交，待 lead 的 `R-N-15`**。第一版 2 人样板（`elder_su` / `herb_keeper`）已在本分支先行提交；本批补齐 `sweeper`（阿拾）与 `smith`（石大壮），全卡人物数量到齐。
- 卡：N-15 ｜ 轨：N ｜ 基线：`origin/main` @ `fced33a` ｜ 分支：`deliver/N-15`
- 提交：样板 `f6afcc2` + 样板报告 `acb7a2f`；本批（两人 + 报告更新）见下方「交付提交」。
- 交付文件：
  - `src/data_people_ext3.js`：新增 4 个完整人物词条，`PEOPLE_ORDER_EXT3` 四项；相对基线仅此文件与报告有改动。
  - `docs/handoff/REPORT_N-15.md`：本报告。

## 1. 四人清单

| id | 姓名 / 称谓 | scene | art（未改） | invite.need | combat | 侧重 |
|---|---|---|---|---:|---|---|
| `elder_su` | 苏持 · 戒律堂首座 | `plaza` | `a_02.png` | 60 | 护 / 12 | 审案重证据，罚后仍照应被罚的人；铜尺、供词、保书 |
| `herb_keeper` | 姜蘅 · 灵植师 | `alchemy` | `a_10.png` | 35 | 援 / 5 | 懂水、土、种子与虫害；惜种、话直 |
| `sweeper` | 阿拾 · 扫阶童 | `gate` | `b_08.png` | 15 | 援 / 2 | 扫山门石阶，人前不起眼，因此阶上说过的话都听得见；阶缝攒小东西 |
| `smith` | 石大壮 · 铁匠 | `sword` | `b_09.png` | 35 | 攻 / 9 | 剑冢风口铁棚修剑，看火色不看时辰；淬火水三天一换 |

未改 `art`、`name`、既有 28 人或其他 ext 文件。`dsl` 为可选字段，四人统一未写，与已交样板一致。

## 2. 逐条对卡面

- 四人均含：`name,title,role,scene,art,intro,meet,bio,traits,like,hate,lines,gift,invite,join,combat`。
- `bio` 均 5 段，`at` 依次 `0/15/35/60/85`，每段落到具体物件或动作（活石、灶灰、阶缝小罐、砧子、淬火桶）。
- `lines` 均五档 `0..4`；`gift` 均含 `like/ok/hate`；`invite` 均含 `need/accept/refuse`；`join` 一句；`combat` 均含 `role/power/atk/win/cover`。
- `like/hate` 只用现有物品 ID：苏持 `charm`/`blood`，姜蘅 `herb`/`blood`，阿拾 `tally`+`jade`/`bone`，石大壮 `blood`+`hide`/`charm`。
- 场景均合法：`plaza`、`alchemy`、`gate`、`sword`。
- 邀约门槛按关系位置拉开：15 / 35 / 35 / 60。战力按身份给：戒律堂首座 12，铁匠 9，灵植师 5，扫阶童 2。
- 未新增物品、系统字段、事件、心事、账本；未改接线，`data_people.js` 现有 ext3 合并逻辑直接生效。

## 3. 撞车与口径检查（写前 grep 过）

- 石大壮与既有「山下铁匠铺」不是同一人：`data_ledger.js`（白棠守铺三天）、`data_spirit.js`（废铁会响、拉风箱）、`data_events_ext3.js`（按斤收旧铁）写的是山下铺子；石大壮固定在**剑冢风口铁棚**，只修剑，不收旧铁，也不碰「一模一样的第二柄剑」那条桥段。
- 阿拾与小满区分开：小满的扫阶在 `data_ledger_ext3.js` / `data_mind.js`（药圃、筐、第七十三级），阿拾不数台阶，靠第三级活石与阶缝认路，主线落点是「听得见」。
- 未占用 `data_people.js` 里师叔的「旧扫帚」意象（她是短戟，扫帚只是道具）。

## 4. 自检原始输出

### `node --check src/data_people_ext3.js`

```text
node --check exit=0
```

### 结构 / 运行时检查（临时 Node 脚本，未入库）

```text
elder_su: 苏持 scene=plaza bio=5 lines=5 need=60 combat=护/12 汉字=588 talk/gift OK
herb_keeper: 姜蘅 scene=alchemy bio=5 lines=5 need=35 combat=援/5 汉字=567 talk/gift OK
sweeper: 阿拾 scene=gate bio=5 lines=5 need=15 combat=援/2 汉字=568 talk/gift OK
smith: 石大壮 scene=sword bio=5 lines=5 need=35 combat=攻/9 汉字=551 talk/gift OK
PEOPLE=32 ORDER=15 四人齐
```

### `node scripts/validate-content.mjs`

```text
-- 3. 人物 PEOPLE --
   [PASS] 32 项 · PEOPLE_ORDER 15 人 / NPCS 11 人 · 错误 0 · 提示 0
```

```text
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

两条 WARN 均为基线已有的旧提示（非本卡新增）。

### `node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

退出码 0，无异常。

## 5. 待 lead 定事项

1. **阿拾的性别口径**：卡面写「拿竹帚的小童」（中性），但 `src/npc_pool.js` L75 把 `b_08.png` 标为「洒扫女童」。本版按立绘与素材池一致写成「她」；若 lead 口径是男童，需要换 art 或改称谓，我不擅自改图。
2. 苏持与既有 `elder_03`（执法长老）的区分是否够：苏持是「查案卷、作保、留复查余地」的首座，战力 `护 / 12`；若要求两人彻底文武分途，可再调气质或 `power`。
3. 姜蘅 60 档只在陈执事处取一味药引，未占用陈执事/小满的既有账本或心事；若 M-06 要接这条，可按此写。
4. 石大壮 `like` 用 `blood`（淬火）与 `hide`（风箱/围裙）；`blood` 的物品描述是「制符的主料」，如需严格限定用途，可换成 `bone`。

## 6. 已知不足 / 下一步

- 四人立绘裁切、人物面板长文本显示未实机验；未跑构建/发布。
- 报告里的人物字数（`汉字=`）含字段值全文，仅作粗估，不作为验收口径。
- N-16（`noble_lady`/`red_blade`/`painter`/`night_walker`）未开，等下一句指令。
