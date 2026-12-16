# REPORT_S-08 · 支线 /「活法」20 条

> 2026-12-15 · S 轨 · 分支 `deliver/S-08` · 基线 `origin/main`（`acc01e5`）
> 只写 `docs/lore/sidequests-and-lives.md` + 本报告；`src/` 一个字节没动。
> 先交 2 条样板（SQ-01 / SQ-02），其余 18 条同批起稿；全部标「第一版待反馈」。

## 给用户的三行话（请转给 lead）

- 交了：`docs/lore/sidequests-and-lives.md`，**20 条支线 /「活法」**，每条 3 步，共 **60 张 event 卡 / 180 个选项**；每条含触发、3 步、代价、账本/心事/结局钩子、无新系统字段的实现方式。
- 自检：`node /tmp/s08-check.mjs` 全绿（20 条、每条 3 步、7 个字段齐全、20+60 个标题不撞现有 851 个 title、9 个场景 / 8 条链 / 38 个心事 id / 10 个结局 key 全部存在、禁用词 0）。
- 计数：20 条；`SQ-01` 看火的人 / `SQ-02` 剑冢的第四夜为样板；没有改 `src/`，没有新增 NPC / 物品 / 系统字段。

## 1. 交付清单

| 文件 | 性质 | 状态 | 行数 |
|---|---|---|---|
| `docs/lore/sidequests-and-lives.md` | S-08 主体：20 条支线 / 活法 | 新增 | 655 |
| `docs/handoff/REPORT_S-08.md` | 本报告 | 新增 | 本文件 |

- 正文提交：`5a29402`（`docs(S-08): 支线/活法 20 条（60 步，现有 event/ledger/mind/flag 实现）`）。
- 本报告是同一分支上的后一个提交；分支 HEAD 见 `git log -1 deliver/S-08`。
- 自检脚本在 `/tmp/s08-check.mjs`，仓库外，未提交。

## 2. 20 条清单摘要

| # | id | 标题 | 活法 | 主场景 | 账本钩子 | 心事钩子 | 结局钩子 |
|---|---|---|---|---|---|---|---|
| 01 | `sq01` | 看火的人 | 丹火 | alchemy | med（落账） | chen_brew | bound / stele |
| 02 | `sq02` | 剑冢的第四夜 | 剑 | sword | swordlend（只读） | nvzi_sword | stele / nameless |
| 03 | `sq03` | 符纸的背面 | 符 | map / gate | lend（只读） | fu_charm | nameless / stele |
| 04 | `sq04` | 药圃的第三条垄 | 药 | forest / alchemy | herbhelp（落账） | qingwu_basket | heir / return |
| 05 | `sq05` | 账房的灯 | 账 | library / plaza | lend（落账） | mx_self_ledger | bound / stele |
| 06 | `sq06` | 厨下的盐 | 厨 | plaza / map | save（只读） | mx2_w09_salt | nameless / back |
| 07 | `sq07` | 说书人的下一回 | 书 | plaza / map | lend（只读） | mx2_w06_book | stele / nameless |
| 08 | `sq08` | 商队的空驮架 | 商 | map / gate | lend（落账） | mx2_w13_bead | back / stele |
| 09 | `sq09` | 夜路的火把 | 走山 | forest / gate | night（落账） | peiqi_night | back / thunder |
| 10 | `sq10` | 碑后的空行 | 守碑 | sword / plaza | swordlend（只读） | zhao_copy | stele / nameless |
| 11 | `sq11` | 铁砧上的缺口 | 匠 | sword / map | swordlend（只读） | mx2_w08_whet | stele / nameless |
| 12 | `sq12` | 渡口的空船 | 渡 | map / forest | lend（落账） | qingwu_sea | back / out |
| 13 | `sq13` | 井底的第二种名字 | 魔 | realm / tribulation | jiangdan（落账） | jiangyi_tally | demon / return |
| 14 | `sq14` | 斋堂的最后一只碗 | 斋 | plaza / map | save（只读） | mx2_w15_bowl | nameless / return |
| 15 | `sq15` | 雾里的第三只脚 | 妖 | forest | jiangdan（只读） | mx2_w11_tooth | demon / back |
| 16 | `sq16` | 面具下的第二张脸 | 面具 | realm / map | grudge（只读） | mx2_w14_mask | nameless / stele |
| 17 | `sq17` | 旧伤铺 | 医 | alchemy / forest | save（落账） | xiao_herb | heir / return |
| 18 | `sq18` | 灯油账 | 灯 | gate / tribulation | save（只读） | laozu_pill | lamp / nameless |
| 19 | `sq19` | 山脚的第二封信 | 归乡 | gate / map | lend（只读） | mx2_w04_cake | back / nameless |
| 20 | `sq20` | 没寄出的船票 | 海 | map / forest | lend（只读） | self_sea | out / back |

> 「落账」= 该条会有一步 `ledgerAdd`；「只读」= 不落新账，只把现有链/账本状态当回响。所有 `chain` 都在现有 8 条链内。

## 3. 结构自检（逐字粘贴）

```text
$ node /tmp/s08-check.mjs
✓ 20 条
✓ 7 个字段齐全（活法/触发/代价/账本/心事/结局/实现）
✓ 每条 3 步，id 为 sqNN_a/b/c
✓ 20 条标题唯一
✓ 20 条标题 + 60 个步骤标题都不与现有 title 重名
✓ 场景全部存在（alchemy / forest / gate / library / map / plaza / realm / sword / tribulation）
✓ 链名全部存在（grudge / herbhelp / jiangdan / lend / med / night / save / swordlend）
✓ who 全部是现有 PEOPLE/NPCS id
✓ 心事 id 全部存在（38 个）
✓ 结局 key 全部存在（back / bound / demon / heir / lamp / nameless / out / return / stele / thunder）
✓ mindDo 计数键全部是现有 MINDS need key
✓ addItem 只用现有 9 种物品
✓ 禁用词 0
✓ 未出现 sqStep/sqDone/sqBranch/sqProgress/sqState 等新字段

=== 汇总 ===
条数 20；步骤 60；心事引用 38；链 8
结果：全部通过
```

补充计数（人工/脚本）：

```text
sections 20 options 180 bad none
```

- 20 条 × 3 步 = 60 个 `sqNN_a/b/c`；每步 3 个选项，共 180 个。
- 标题检查用的是 `src/data_*.js` + `src/life.js` 里全部 `title:`，共 851 个；20 条标题 + 60 个步骤标题都不在其中。
- `validate-content` 基线：`ERROR 0 · WARN 2`（本次未改 `src/`，只作基线）。

## 4. 实现方式（不新增系统字段）

每条活法只用下面 5 个现有入口：

| 入口 | 用法 | 例子 |
|---|---|---|
| 事件卡 | `EVENTS` / `data_events_ext*.js` 里的 `id/once/scenes/ageMin/ageMax/cond/title/body/opts` | `sq01_a` 在 `alchemy`，`cond: !flagOf(s,'sq01_a')` |
| 旗标 | `setFlag(s,'sqNN_a')` / `flagOf(s,'sqNN_a')` | 第二步 `cond: flagOf(s,'sqNN_a')`，第三步读 `sqNN_b` |
| 账本 | `ledgerAdd(s,{ chain, who, kind, due, note })` | `med` / `herbhelp` / `lend` / `night` / `save` / `jiangdan`，不新增链 |
| 心事 | `mindDo(s, key, 1)` 推进现有计数；`mindOffer(s, id)` 挂现有心事 | `mindDo(s,'brew',1)` 推进 `chen_brew` |
| 结局 | 只读 `endingOf` 已认的旗标/账本状态，判词加一句 | `bound` / `stele` / `lamp` / `heir`；不写 `resolve` |

- 进度不落新字段：`sqNN_a` / `sqNN_b` 两个旗标就够串三张卡；第三步只看 `sqNN_b`。
- 选项条件：`addItem(...,-1)` 的选项加 `hasItem`，`spendLingshi` 的选项加余额 `cond`，避免扣成负数。
- 旧档：旗标缺失按 `undefined`，旧档不会凭空多出支线；新档从对应年龄窗口开始。

## 5. 与现有内容的边界

- **不抢主线**：不写 `resolve`，不写 `well_guard` / `lamp_keeper` / `heir` 三个结局旗标；`sq18` 只读 `lamp_keeper`，`sq04` / `sq17` 只给「传」判词加一句。
- **不抢副线**：愿线 `GOALS`、命里人 `FATE`、周砚 `rv_*`、账本 8 链的专属开头/回响都不改；本稿只借用链名和现有心事 id。
- **不新增 NPC**：`who` / `npc` / `mind` 全部用 `PEOPLE` / `NPCS` 现有 id；新人物留给 N 轨。
- **不新增物品**：`addItem` 只用 `herb` / `pill` / `blood`；不造新物品 id。
- **不新增系统字段**：只有 `story.flags['sqNN_x']`，没有步骤/进度/分支字段。

## 6. 与 S-07 / K-08 的接口

- `sq15` 的触发条件里有一个可选 `flagOf(s,'q2_well_first')`；这是 S-07 的主线旗标。没有 S-07 时，靠 `w_11` 好感 ≥15 也能进，不会锁死。
- `sq13` 的 `flagOf(s,'book')` 是现有 `s11_book` 的旗标，不依赖 S-07。
- `sq18` 只读 `lamp_keeper`；`sq04` / `sq17` 只给 `heir` 判词加一句；都不改 K-07 的 `endingOf`。
- 本稿不指定写进哪个 `data_events_ext*.js`；建议由 lead 按 E 轨槽位分配（每条 3 卡，20 条 = 60 卡，可能占两个 ext 文件）。

## 7. 待 lead 定

1. **样板反馈**：`SQ-01` / `SQ-02` 是先交的两条样板；其余 18 条同批起稿。若样板的方向不对，先改这两条，再统一改 18 条。
2. **落账的 `who`**：`SQ-05` / `SQ-08` / `SQ-12` 用 `lend` 链落账，但 `who` 分别是赵阈 / 商队女子 / 青梧；`lend` 的专属回响是按沈三写的，这三笔只保证通用账本动作，不保证专属回响。若 lead 要专属回响，改成「只读」或另开链，待定。
3. **`SQ-18` 的守台老人**：49 岁后不在，第二/第三步标了 `goneOk: true`，正文用「他留下的灯油账」；若 lead 不想让死人留账，可整条改成小满。
4. **`SQ-15` 的 `q2_well_first`**：S-07 未合入时这个旗标不存在；当前有 `w_11` 好感兜底，不锁死。K-08 合入后可把主线旗标作为额外入口。
5. **事件槽位**：60 张卡放哪个 `data_events_ext*.js`、是否拆成两条 ext，需 lead/E 轨定；本文只给卡文本与条件。
6. **判词加句**：本文只写「在哪句判词加一句」，具体措辞由 K-07 定稿；不写 `endingOf` 代码。

## 8. 改动文件 / 没做的事 / commit

- 改动：`docs/lore/sidequests-and-lives.md`（新增，655 行）、`docs/handoff/REPORT_S-08.md`（本文件）。
- 没做：没改 `src/**`；没新增 NPC / 物品 / 系统字段；没跑 `build-*` / `vite` / `release-check` / `publish.sh`；没部署；没推 `main`；没 force push。
- 正文提交：`5a29402`。
- 分支：`deliver/S-08`。
- 下一步：等 lead 对 2 条样板的反馈；S-09 等通知。
