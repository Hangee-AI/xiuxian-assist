# REPORT_S-07 · 四条旧链补因果

> 2026-12-15 · S 轨 · 分支 `deliver/S-07` · 基线 `acc01e5`
> 只写 `docs/lore/main-quest-2-new-chains.md` + 本报告；`src/` 一个字节没动。
> **第一版待反馈。样板链 = 守剑人；其余三条同批起稿，等样板口径过了再统一润色。**

## 给用户的三行话（请转给 lead）

- 交了：`docs/lore/main-quest-2-new-chains.md` —— 守剑人 / 陈执事 / 裴七 / 说书人 4 条旧链，各改成「开头 / 回响 / 收束」3 卡，共 12 卡、36 个旗标；只走 `story.flags` + `next`，不落账本；附按卡替换表（旧 id → 新 id）。
- 自检：`node /tmp/s07-check.mjs` 全绿（4×3 卡、id 唯一、`next` 闭合、36 旗标不重名、卡内无 `ledgerAdd`/`ledgerSettle`/`addItem`/`chain:`、`who` 只用现有四人）；`node scripts/validate-content.mjs` → ERROR 0 · WARN 2。
- 想请 lead 定：① `TASKS_WAVE3.md` 的 S-07 原卡写的是「第二批 20–25 节点」，本次按用户口径改成「四条旧链补因果」，哪份为准；② 旧四链在新链接线后停用还是降权；③ 陈执事 41 岁离山，收束卡用 `goneOk` 留盒版还是压到 40 岁前必到。

## 1. 交付清单

| 文件 | 状态 | 行数 | 说明 |
|---|---|---|---|
| `docs/lore/main-quest-2-new-chains.md` | 新建 | 550 | 4 人 × 3 卡 + 替换表 + 旗标表 + K-08 接线 |
| `docs/handoff/REPORT_S-07.md` | 新建 | 本文件 | 报告 |

- 文档提交：`cf00b20`（`docs(S-07): 四条旧链补因果（守剑人样板 + 三条同批起稿）`）。
- 本报告是同一分支上的后一个提交；分支 HEAD 见 `git log -1 deliver/S-07`。
- 自检脚本 `/tmp/s07-check.mjs` 在仓库外，未提交（卡里只允许两个文件）。

## 2. 四条链的结构

| 人 | 旧链（旧机制） | 开头 | 回响 | 收束 | 旗标 | `next` |
|---|---|---|---|---|---|---|
| 守剑人 `nvzi` | `swordkeep`（`ledgerAdd`） | `mq_nvzi_1` 风口那一柄 | `mq_nvzi_2` 名簿上这一行 | `mq_nvzi_3` 剑还插在那儿 | 9 | 闭合 |
| 陈执事 `chen` | `med`（`ledgerAdd`） | `mq_chen_1` 炉边那碗药 | `mq_chen_2` 账本翻到那一页 | `mq_chen_3` 旧药盒 | 9 | 闭合 |
| 裴七 `peiqi` | `night`（`ledgerAdd`） | `mq_pq_1` 替他守一夜 | `mq_pq_2` 换我守 | `mq_pq_3` 一枚旧铜钱 | 9 | 闭合 |
| 说书人 `w_06` | `huaben`（`ledgerAdd`） | `mq_w06_1` 照你的样子讲 | `mq_w06_2` 书里的那个人 | `mq_w06_3` 撕下来的那页 | 9 | 闭合 |

- 每条链的三张卡都是"前一张落旗标 → 后一张读旗标"；第三张 `next` 为"无"。
- 旧链的"到期回响"改成"下一张卡自己来"；旧链的"拒绝就断线"改成"拒绝也进下一张，但正文换一版"。
- 旧卡一张不删；新卡一张对一张改写，替换表见 §3。

### 2.1 与旧卡的关系

| 旧链 | 旧开头 | 旧回响 1 | 旧回响 2 |
|---|---|---|---|
| `swordkeep` | `lg_swordkeep_open` | `LEDGER_RETURNS.swordkeep[0]` 名簿上这一行 | `[1]` 剑还插在那儿 |
| `med` | `lg_med_open` | `LEDGER_RETURNS.med[0]` 账本翻到那一页 | `[1]` 旧药盒 |
| `night` | `lg_night_open` | `LEDGER_RETURNS.night[0]` 来还那一夜 | `[1]` 一枚旧铜钱 |
| `huaben` | `lg_huaben_open` | `LEDGER_RETURNS.huaben[0]` 书里的那个人 | `[1]` 撕下来的那页 |

旧链的正文按原桥段改写；三处机制性改动：

1. `ledgerAdd` / `ledgerSettle` / `next(...)` 全部拿掉，改 `setFlag`。
2. 旧链里"递一炉丹 / 收下药盒 / 灵石 +2 / 手稿 keepsake"这些实物，新链不发；只留文本。
3. 旧链里"再欠几年"会把 `due` 往后推；新链只落 `mq_*_owed`，下一张照样来，正文换成欠着的那版。

## 3. 按卡替换表

> 完整表在文档 §6；这里是 12 行压缩版。旧卡保留在源文件，K-08 只在接线层替换触发/结算。旧回响卡没有 id，表里用 `LEDGER_RETURNS.<chain>[n]` 定位。

| # | 旧卡（位置） | 旧卡 / 旧 id | 新 id |
|---|---|---|---|
| 1 | 风口那一柄（`src/data_ledger_ext.js:37`） | `lg_swordkeep_open` | `mq_nvzi_1` |
| 2 | 名簿上这一行（`src/data_ledger_ext.js:124`） | `LEDGER_RETURNS.swordkeep[0]` | `mq_nvzi_2` |
| 3 | 剑还插在那儿（`src/data_ledger_ext.js:164`） | `LEDGER_RETURNS.swordkeep[1]` | `mq_nvzi_3` |
| 4 | 炉边那碗药（`src/data_ledger.js:92`） | `lg_med_open` | `mq_chen_1` |
| 5 | 账本翻到那一页（`src/data_ledger.js:429`） | `LEDGER_RETURNS.med[0]` | `mq_chen_2` |
| 6 | 旧药盒（`src/data_ledger.js:470`） | `LEDGER_RETURNS.med[1]` | `mq_chen_3` |
| 7 | 替他守一夜（`src/data_ledger.js:133`） | `lg_night_open` | `mq_pq_1` |
| 8 | 裴七来还那一夜（`src/data_ledger.js:496`） | `LEDGER_RETURNS.night[0]` | `mq_pq_2` |
| 9 | 一枚旧铜钱（`src/data_ledger.js:536`） | `LEDGER_RETURNS.night[1]` | `mq_pq_3` |
| 10 | 照你的样子讲（`src/data_ledger_ext8.js:42`） | `lg_huaben_open` | `mq_w06_1` |
| 11 | 书里的那个人（`src/data_ledger_ext8.js:134`） | `LEDGER_RETURNS.huaben[0]` | `mq_w06_2` |
| 12 | 撕下来的那页（`src/data_ledger_ext8.js:173`） | `LEDGER_RETURNS.huaben[1]` | `mq_w06_3` |

### 3.1 明确不动的旧卡

| 内容 | 位置 | 原因 |
|---|---|---|
| `dg_keeper_1/2/3` 剑狱三阶段 | `src/data_trial.js:368` | 另一条守剑人线，走剑狱深度 |
| `nvzi` 四步心事 | `src/data_mind.js:267` | 人物心事，不并入主线 |
| `e_pq1/2/3` 名额/道比 | `src/life.js:8019` | 裴七另一条线，`pq_*` 旗标不动 |
| `e_chen` / `n_chen` / `n_chen2` | `src/life.js:2076` / `:3661` / `:3749` | 丹房日常卡 |
| `fuxu` 陈执事第二链 | `src/data_ledger_ext9.js:41` | 另一条账本链 |
| `mx2_w06_book` 说书人心事 | `src/data_mind_ext2.js:141` | 人物心事 |

## 4. 旗标清单（36 个）

| 卡 | 旗标 | 含义 |
|---|---|---|
| `mq_nvzi_1` | `mq_nvzi_watch` / `mq_nvzi_moved` / `mq_nvzi_left` | 站到日落 / 挪剑 / 先走 |
| `mq_nvzi_2` | `mq_nvzi_own` / `mq_nvzi_hers` / `mq_nvzi_wait` | 算你的 / 记她名下 / 再想几年 |
| `mq_nvzi_3` | `mq_nvzi_stand` / `mq_nvzi_take` / `mq_nvzi_ask` | 一起挡车 / 抱走剑 / 问归谁 |
| `mq_chen_1` | `mq_chen_drank` / `mq_chen_paid` / `mq_chen_refused` | 喝药 / 付灵石 / 自己熬 |
| `mq_chen_2` | `mq_chen_repaid` / `mq_chen_owed` / `mq_chen_denied` | 采药还 / 再欠 / 装不记得 |
| `mq_chen_3` | `mq_chen_box` / `mq_chen_closed` / `mq_chen_asked` | 收药盒 / 放回 / 问调去哪 |
| `mq_pq_1` | `mq_pq_night` / `mq_pq_walk` / `mq_pq_refused` | 守夜 / 陪走 / 说有事 |
| `mq_pq_2` | `mq_pq_repaid` / `mq_pq_norepay` / `mq_pq_owed` | 让他守 / 不必 / 再欠 |
| `mq_pq_3` | `mq_pq_coin` / `mq_pq_nocoin` / `mq_pq_asked` | 收铜钱 / 推回 / 问下山 |
| `mq_w06_1` | `mq_w06_yes` / `mq_w06_changed` / `mq_w06_no` | 照讲 / 改守门 / 不许提 |
| `mq_w06_2` | `mq_w06_let` / `mq_w06_self` / `mq_w06_fix` | 由他们讲 / 自己讲 / 改回来 |
| `mq_w06_3` | `mq_w06_page` / `mq_w06_keep` / `mq_w06_truth` | 收下手稿 / 让他带走 / 问真假 |

- 全部只写 `l.story.flags`；旧档缺这些旗标按 `undefined`，不迁移。
- 已 `grep` 全仓库：`src/` 里没有任何 `mq_` 标识符，无重名。

## 5. 自检原始输出（逐字粘贴）

```text
$ node /tmp/s07-check.mjs
✓ 12 张卡
✓ mq_nvzi 3 卡
✓ mq_chen 3 卡
✓ mq_pq 3 卡
✓ mq_w06 3 卡
✓ id 唯一
✓ mq_nvzi: next 闭合
✓ mq_chen: next 闭合
✓ mq_pq: next 闭合
✓ mq_w06: next 闭合
✓ 旗标唯一：36 个
✓ 每张卡至少 3 个旗标
✓ 卡片块内无 ledgerAdd / ledgerSettle / addItem / chain:
✓ who 只用 nvzi / chen / peiqi / w_06
✓ 12 张卡各 3 个选项
✓ 12 张卡都有旧卡映射

=== 汇总 ===
卡片 12；旗标 36；分组 4
结果：全部通过
```

```text
$ node scripts/validate-content.mjs
（尾部）
   yifan      新格式  回响 2 张
   fuxu       新格式  回响 2 张
   dongshou   新格式  回响 2 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

```text
$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

**说明**：

- 本次没有改 `src/`，`validate-content` 与 `sim-events` 只是基线；`node --check` 不适用（无 JS 改动）。
- `sim-events` 显示 63 种事件，S-05 报告里是 65 种；两边基线不是同一棵树，本卡未改事件池，未追这一项。

## 6. 与 S-06 / K-07 / K-08 的接口

### 6.1 与 S-06

- 12 类结局 key 一个不增、一个不减；`endingOf` 条件表不动。
- 新链不写 `resolve`、`well_guard`、`lamp_keeper`、`heir`，不碰 `karma >= 6` 的魔线门槛。
- 新链不落账，所以不影响 `ledgerMood()` 的 `dirty / refused / lapsed / due`。这四条是"人情因果"，不是"账本因果"；如果 lead 要让它们进「账」结局，需要另开卡给 S-06 加条件。

### 6.2 与 K-07

- `endingOf(state, ok, moment)` 签名不变；K-07 不需要读任何 `mq_*` 旗标。
- 可选：K-07 想在判词里多一句，可读 `mq_nvzi_* / mq_chen_* / mq_pq_* / mq_w06_*`；读不到就照旧，不改变 key。建议 K-07 先不读，等 K-08 接完再决定。

### 6.3 与 K-08

- 四条链的首卡进 `STORY`（或 `CHAPTER_CARDS` 的章末位），后两张只由 `next` 排队，不要同时塞随机池。
- 现有 `STORY` 没有 `next`。K-08 二选一：① 在 `nextBeat` 里维护一个内存等待队列；② 三张都写进 `STORY`，用 `at` + `when` 旗标控制先后，`next` 只作文档索引。推荐 ②，旧档最稳，不新增 state 字段。
- `mq_chen_3` 最迟 40 岁；41 岁后加 `goneOk: true`，正文用留盒版。`goneOk` 是现有字段。
- 旧四链按替换表处理；旧 `LEDGER_OPENERS` / `LEDGER_RETURNS` 不删。若新链先接、旧链还活着，同一世可能两次"风口/药账"；建议替换完成前给旧四链降权（由 lead 定，本卡不改源码）。
- `storyDone` 口径：四条链是条件节点，不计入必到 24；若算进 `storyDone`，主线完成口径会从 18 变 30，需 lead 确认。

## 7. 待 lead 定

1. **任务卡口径**：`TASKS_WAVE3.md` 的 S-07 原卡写的是「主线第二批 +20–25 节点，写 `main-quest-2-cards-2.md`」；本次按用户口径改成「四条旧链补因果，写 `main-quest-2-new-chains.md`」。两份口径哪份为准，请 lead 在 `LEAD_NOTES` 里确认。
2. **旧四链的存废**：新链接线后，旧 `swordkeep` / `med` / `night` / `huaben` 是停用、降权，还是留给旧档？本稿只做替换表，不改源码。
3. **`next` 字段**：现有 `STORY` 没有 `next`。K-08 是加 `next`，还是用 `at` + `when` 模拟？本稿两种都能落地，推荐后者。
4. **陈执事 41 岁**：`mq_chen_3` 用 `goneOk` 留盒版，还是把整条链压到 40 岁前必到？后者会和 `q2_14`（守炉）抢年份。
5. **说书人手稿**：旧链给 keepsake，新链不给。若 lead 要保留这件旧物，需要 K-08 单独写 `keepsakes`，但那就不是"不新增物品"了。
6. **`storyDone` 口径**：四条链算不算主线进度？算，则 `storyDone` 从 18 变 30；不算，则只作条件节点。
7. **编号前缀**：`mq_` 是否与后续主线第三批的命名冲突？若 K-08 要统一成 `q2_*`，替换表里的新 id 要整体改一遍。

## 8. 改动文件 / 没做的事 / commit

- 改动：`docs/lore/main-quest-2-new-chains.md`（新建，550 行）、`docs/handoff/REPORT_S-07.md`（新建，本文件）。
- 没做：没改 `src/**`；没新增 NPC / 物品 / 系统字段；没跑构建 / 发布 / 实机；没推 `main`；没 force push。
- 文档提交：`cf00b20`。
- 分支：`deliver/S-07`。
- 下一轮：等 lead 对样板（守剑人）的反馈，再统一润色其余三条；S-08 等通知。
