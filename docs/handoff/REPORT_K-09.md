# REPORT_K-09 · 多周目 / 传承 / 前世账 2.0

> 分支 `deliver/K-09`（基于 `deliver/K-08` @ `10373a9`）。卡面文件：`src/life.js`、`src/scenes.js`、`src/data_ledger.js`；本次只动前两个（`data_ledger.js` 是账本条目数据，前世账只读 `l.ledger` 摘要，不需要新账种）。不 force，只推本分支。

## 给 lead 的短版

- **卡面是「多周目/传承/前世账」，不是「命簿/图鉴/结局回看」**，所以按你的规则没有碰 `q2_26`（学邪门方子）与 `q2_23`（收徒三选一），两处仍留在 §5 的缺口清单里，等下一张卡。
- **前世账已可读**：`relicOf` 把「收场 key/title + 因果账摘要（带走几笔、清过几笔、推掉/过期）+ 业力」写进现有的 `lingxu.relic.v1`；`lineageGain` / `applyLineage` 原样带回，新一世 `l.lineage.ending / l.lineage.ledger` 可直接读。**没有新增顶层 state 字段，没有改遗泽加点口径**，老遗泽没有这两项时返回 `null`，命簿不硬编空块。
- **跨世影响可见**（三处，全部只读展示）：
  1. 命簿首屏「前世 · 收场与账」：收场名 + 前世岁数 + 带走/清过/推掉过期 + 业力；
  2. 因果账顶部一行「前世账：…。只作记认，不计这一世问心」；
  3. 渡劫三问第一问下的一句「上一世以「井」收场，带走 2 笔账」——**不计入渡劫率**，只作叙事。
- **井/灯缺口复核：K-08 报告写错了**。代码里 `q2_71_lastwatch` 的「守下去」已经同时写 `well_guard` + `q2_wellguard`，`q2_73_lastlight` 的「送到孤峰下」已经写 `lamp_keeper` + `q2_lamp_laozu`。本次用固定用例证明新主线节点能直接落井/灯（§3），300 世里由 `q2_*` 触发的井 3 世、灯 14 世。
- **验收**：12 类 300 世全部 >0；Node 用例 12 PASS；`node --check` / `test-ledger 169` / `test-save 15` / `validate-content ERROR 0` / `sim-events 40 = 64.0` 全过；三档视口命簿与因果账截图，console/pageerror/HTTP≥400 全 0。

## 1. 改动表

| 文件 | 位置 | 改动 |
|---|---|---|
| `src/life.js` | L5828 | `lineageGain()` 返回 `ending / ledger / karma`；老遗泽缺字段时 `null` / `0` |
| `src/life.js` | L5880–L5915 | `relicOf()` 计算收场：`departed → out`、有雷 → `endingOf`、无雷且寿终 → `heirEnding`；账本摘要 `{due, done, lost{refused,lapsed,other}, names[0..3]}`；`karma` |
| `src/scenes.js` | L7340–L7353 | 命簿首屏「前世 · 收场与账」块 |
| `src/scenes.js` | L7532 | 把上面的块插进命簿模板（`${prevDungeon}` 之后） |
| `src/scenes.js` | L8894–L8898 | 因果账顶部「前世账：…」一行（明说「不计这一世问心」） |
| `src/scenes.js` | L4073–L4075 | 三问第一问下的前世收场一句（纯叙事，不进 `TRIB.bonus`） |

`l.lineage` 是 `applyLineage` 已有的字段（`l.lineage = g`），所以前世账随遗泽自然落进 `life`，旧档读取时和现有多周目字段完全兼容。

## 2. 数据形状（写进 `lingxu.relic.v1`）

```json
{
  "ending": { "key": "well", "title": "井" },
  "ledger": { "due": 2, "done": 1, "lost": { "refused": 1, "lapsed": 0, "other": 0 },
              "names": ["沈三", "陈执事"] },
  "karma": 4
}
```

- `ending` 由 `relicOf` 在死亡/离山时算，和结局页同一套 `endingOf` / `heirEnding`，不会出现「页面说井、遗泽说无名」。
- `names` 最多 3 个，避免遗泽膨胀；`lost` 只分推掉/过期/其它，和因果账口径一致。
- 没清的账只作记认：**不**自动扣下一世寿元/道行，也没有新增加成。

## 3. 井 / 灯新触发（复核 K-08 报告的错误）

固定用例（`/tmp/k09/legacy.mjs`，直接 import 真实 `life.js`）：

```
PASS q2_71 守下去 → well
PASS q2_73 送灯 → lamp
```

- 构造：`year=71`（或 74）、没有 `well_guard` / `lamp_keeper`、`s17_well` 已看；点 `q2_71` 第 1 个选项 / `q2_73` 第 2 个选项，`endingOf` 分别返回 `well` / `lamp`。
- 说明：K-08 报告 §5.3 写「只落 `q2_wellguard`、没写 `well_guard`」是**误读**——生成时该选项的效果里本来就带 `setFlag(s,'well_guard')` 与 `setFlag(s,'lamp_keeper')`。本次没有改这两张卡，只补了证明。

300 世（seed 20261215）：

| 碑 | 还 | 推 | 回 | 无名 | 雷 | 出 | 账 | 井 | 灯 | 魔 | 传 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 4 | 4 | 4 | 80 | 13 | 39 | 9 | 12 | 10 | 17 |

`q2 新触发：井 3 世 · 灯 14 世`（同时带 `well_guard + q2_wellguard` / `lamp_keeper + q2_lamp_laozu` 的世数）。12 类全 >0，无 0 类。

## 4. 自检原始输出

```
$ for f in src/*.js; do node --check "$f"; done
（无输出）

$ node scripts/test-ledger.mjs | tail -1
===== 169 PASS / 0 FAIL =====

$ node scripts/test-save.mjs | tail -1
===== 15 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 79

$ node /tmp/k09/legacy.mjs
PASS 前世账：收场 = 还 · 还
PASS 前世账：带走 2 笔 · {"due":2,"done":0,"lost":{"refused":0,"lapsed":0,"other":0},"names":["沈三","陈执事"]}
PASS 前世账：业力 3 落盘 · 3
PASS 遗泽可读：ending
PASS 遗泽可读：ledger.due=1 · {"due":1,"done":0,"lost":{"refused":0,"lapsed":0,"other":0},"names":["沈三"]}
PASS 新一世 l.lineage.ending
PASS 新一世 l.lineage.ledger
PASS 老遗泽 ending=null
PASS 老遗泽 ledger=null
PASS 老遗泽 applyLineage 不崩
PASS q2_71 守下去 → well
PASS q2_73 送灯 → lamp
===== 12 PASS / 0 FAIL =====
```

## 5. 三档视口

| 视口 | 命簿「前世 · 收场与账」 | 因果账「前世账」 | pageerror | console.error | HTTP≥400 |
|---|---|---|---|---|---|
| 1024×536 | 收场井 · 七十八岁 · 带走 2 笔（沈三、陈执事）· 清过 1 笔 · 推掉 1 | 井收场 · 带走 2 笔 · 清过 1 笔 | 0 | 0 | 0 |
| 390×844 | 同上，块内换行不溢出 | 同上 | 0 | 0 | 0 |
| 1280×800 | 同上 | 同上 | 0 | 0 | 0 |

截图 `docs/handoff/artifacts/K-09/`：`archive-prev-{1024x536,390x844,1280x800}.png`、`ledger-prev-{...}.png`（都先把「前世 · 收场与账」滚进视口再拍）。

## 6. 缺口（按你的规则没有越界，留给下一张）

1. **`q2_26` 学邪门方子**：仍只落 `q2_dark_learn` 旗标，没有真给方子。要接需要 `scenes.js` 的卡执行层调用 `craft.applyEff`（或给 `life.js` 一个声明式 `eff` 入口），属系统字段/执行层改动，K-09 卡面是前世账，未做。
2. **`q2_23` 收徒三选一**：仍是 `DISCIPLES[0]/[4]` 固定候选。UI 需要把三名候选传给 `setDisciple`，并让卡面按钮带 `cand`，属收徒系统改动，未做。
3. **前世账未进三问加成**：只做叙事句。若要让「前世欠账」影响渡劫率，是数值/平衡决定，需要 lead 定口径（当前 `ledgerMood` 只算这一世）。
4. **前世账未进 `codex` 跨世图鉴**：图鉴是另一套 `lingxu.codex.v1`，本次只在命簿/因果账/三问展示；卡面写「前世账进命簿/因果账/三问」，没要求图鉴。

## 7. 回滚

- 单笔 revert 本次 commit：`relicOf` 少写三个字段、`lineageGain` 不返回它们、三处展示消失；旧遗泽与旧档不受影响（多出的字段被忽略）。
- 井/灯映射未改，回滚不影响 K-07/K-08 的结局可达性。
