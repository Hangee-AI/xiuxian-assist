# REPORT_C-21 · 丹房婆婆账本链（药圃 / 旧炉 / 一炉丹）

- 卡：C-21 ｜ 轨：C（账本链）｜ 提交：`assistant/C-21` / `deliver/C-21`（commit SHA 见回执）
- 交付文件：`src/data_ledger_ext21.js`（开头卡 1 张 + 回响 2 张，共 3 幕；链内汉字 2,101）
- 报告：`docs/handoff/REPORT_C-21.md`

## 完成内容（逐条对卡面）

- 链 id：`yaopu`（开头卡 `lg_yaopu_open`，账 id `lg_yaopu_dan_granny` / `lg_yaopu_dan_granny_2`）。开工前 `grep -rn "lg_yaopu\|yaopu" src/ scripts/ docs/` 无命中；既有链名 baishi/oldblade/fuxu… 均不撞。
- 人物：`dan_granny` 在 `PEOPLE` 中存在（`src/data_people_ext.js:121`），正文与账本 `name` 一律用词条正式称谓「丹房婆婆」（`name: '丹房婆婆'`，`title: '丹房 · 看火婆婆'`），没有另造称呼。
- 三幕标题：药圃（开头）→ 旧炉（回响 1）→ 一炉丹（回响 2）。
- 开头卡 3 选项：2 个记账（`pact` 接一垄药 / `favor` 帮三天工）+ 1 个拒绝（不接，掉好感，秋天分药少一味）；拒绝项不记账，符合「至少 1 个不按期待来」。
- 后两幕收束：旧炉 3 项（2 项 `ledgerSettle` + `next` 挂第二笔，1 项延期 `e.due` 再催）；一炉丹 3 项全部 `ledgerSettle`、无 `next`，其中「装走一半」是赖账分支，`karma +1`、好感 −7、`ledgerSettle(..., 'taken')`。
- 数值：好感 12/7/−6、14/12/−4、16/12/−7；功德 8/10/12；灵石 −2；业力 +1；悟 +1；无寿元加成。均在卡面区间内。
- 未新增系统字段 / 人物 / 物品；`fx` 只用 `spend / spendLingshi / addFavor / gainMerit / log / ensure(s).wu / ensure(s).karma`。
- `res` 40–55 字（按汉字计）：49 / 45 / 54 ｜ 53 / 53 / 48 ｜ 45 / 44 / 41。

### 链清单

| chain | 人物 | 开头卡 id | 场景/年龄 | 账 kind/due | 两幕回响 | 选项数 |
|---|---|---|---|---|---|---|
| yaopu | 丹房婆婆 `dan_granny` | `lg_yaopu_open` | alchemy,forest / 20–52 | pact·favor / +7·+3 | 旧炉 + 一炉丹 | 3/3/3 |

### 逐链说明

- 为什么是这个事：她的词条写「看火一辈子、捡废丹、瓦罐压碎砖」，都是炉边的事；账本链要一件她开口求人的事，最合适的是「一垄没人管的药」——她管得动炉，管不动荒了两年的垄。价也照丹房的规矩来：一垄占十一斤，短一斤扣三枚灵石。
- 中间那一幕为什么是旧炉：药圃土墙塌了，执事房来拆墙根旧炉取砖，同一天她过秤发现短四斤。砖和药是同一堵墙上的事，不用另起由头。
- 最后一幕为什么是「成不了也守着」：这句取自她 `lines[2]`，链里不解释、不复述，只让她在炉边说一次，玩家自己接。
- 与既有内容错开：`data_events_ext5` 的丹房婆婆写分药、废丹登记，本链不碰分药秤；`data_mind_ext` 陈执事的「一包炉灰 / 一张炉盖」是后山塌炉线，本链旧炉没塌、只被拆砖，也不提炉灰；炸炉、姓吴的添柴留给她 `lines[3]`，链里不写。
- 玩家会记住的一句：「短的四斤，记谁名下。」

## 条数统计 / 自检输出（贴原始输出尾部）

- `node --check src/data_ledger_ext21.js` → 无输出，退出码 0（`CHECK OK`）
- `node scripts/validate-content.mjs` →

```
   yaopu      新格式  回响 2 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

- `node scripts/validate-content.mjs --verbose`（本链两幕闭合）→

```
   yaopu 开头选项 0：「旧炉」[advanced/advanced/deferred] → 「一炉丹」[settled/settled/settled] → 收束
   yaopu 开头选项 1：「旧炉」[advanced/advanced/deferred] → 「一炉丹」[settled/settled/settled] → 收束
```

- `node scripts/test-ledger.mjs` →

```
PASS L15b 转手不算清账 · got=0 want=0

===== 222 PASS / 0 FAIL =====
```

- `node scripts/sim-events.mjs 40` →

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 79，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

## 与谁有依赖 / 待 lead 定事项

- 接线已就位：`src/life.js:50` 已 import `LEDGER_OPENERS_EXT21 / LEDGER_RETURNS_EXT21`，本文件只填数据，未改任何接线。
- 待 lead 定：卡面 §3.1 写「每链 ~1,500–2,000 字」。本链正文 2,101 汉字（含三幕 body），已过 1,500；但同批已合的 `oldblade` 846、`baishi` 1202，若 lead 想按同一口径再压或再放，请示下。
- 待 lead 定：「旧炉」一幕的开场没写「几年后」，只说「入秋」，因为开头两个记账选项的 due 分别是 +7 / +3 年，写死年数会和另一支对不上；若 lead 希望说明年数，可改成 `body(s,e)` 里读 `e.opened` 推断（本版没做，怕越出内容层）。
- 不涉及改动 `life.js / scenes.js` 判定逻辑；没有新增人物、物品或事件卡。

## 已知不足 / 下一步

- 第三幕「装走一半」走 `ledgerSettle(..., 'taken')` 散账，账本面板会显示为散账而不是「已了」；如果要给它单独一句散账说明，得在 `life.js` 那边配，属卡外。
- 本链没写她与陈执事的直接对话，只在开场提了一句药圃墙和旧炉；若 lead 想在链里接上 `chen` 那条炉灰线，需要另开一小段，不建议塞进本链。
- 下一步（若 lead 派）：可做「丹房婆婆 × 灵植师姜蘅」的药圃对头线，但那条涉及 `herb_keeper` 与 `PAIR_BONDS`，不在本卡范围。

## 提交信息

- 分支：`assistant/C-21`（工作）→ 本地 `deliver/C-21`（交付 ref，指向同一 commit）；基线 `432bc85` = origin/main
- 推送：`git push origin HEAD:deliver/C-21` 失败（本环境无 GitHub 凭据，`could not read Username`），改出 bundle
- bundle：`/trae/shared/agv2_e15135d0fa62c74c826e680ef039b5451927c42d/C-21/C-21.bundle`
  - 内含 `refs/heads/deliver/C-21`；prerequisite `432bc8516c15dc54fb8c7bb6798e2a8db24fcfa0`（origin/main）
  - 取法：`git bundle verify C-21.bundle` 后 `git fetch /path/C-21.bundle refs/heads/deliver/C-21`
  - 大小 / sha256 / commit SHA 见交付回执（本文件在 commit 内，写不了自己的 SHA）
