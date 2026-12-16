# REPORT_C-19 · 藏经阁老执事 lib_clerk 三幕链（抄经 / 借书 / 还书）

- 卡：C-19 ｜ 轨：C（账本链） ｜ 提交：`deliver/C-19`（内容提交 `6c656e4`）
- 交付文件：`src/data_ledger_ext19.js`（1 条链 = 开头 1 张 + 回响 2 张；开头 3 选项、回响 3/3 选项；正文 977 汉字，`res` 40–49 汉字）
- 报告：`docs/handoff/REPORT_C-19.md`（本文件）

## 完成内容（逐条对卡面）

- 写 `src/data_ledger_ext19.js`，链名 `inkcopy`，`who:'lib_clerk'`、`name:'老执事'`，场景 `library` 为主、`map` 兜底，年龄窗口 20–55。`PEOPLE.lib_clerk` 在 main 上存在（`src/data_people_ext.js:49`，名「老执事」），未新增人物。
- 开头卡 `lg_inkcopy_open`：`once:true / sig:true`，3 选项。
  - 选项 1「照他的格式抄（−1 年）」：记账，`kind:'pact'`、`due +4`，亲疏 +10；代价是一整年，以及一行十四字、写错整页重来。
  - 选项 2「缺的三页拿别本补上（−1 年）」：不按他「只照阁里本子」的期待来，仍记账，`kind:'pact'`、`due +2`，亲疏 +4、功德 +4；他收了抄本，但把两本并排放着说「不是阁里的本子」。
  - 选项 3「说这活我接不了」：拒绝，亲疏 −5、`log omen`，链不开；他把纸抽回去，写了三个字就停。
- 第一幕回响「借书」：3 选项，2 个 `ledgerSettle + next(stage:1)`（分别借他递来的没题字的书 / 你早想看的《百川考》），1 个「说先不借了」只把 `due +3`、`shown=-99`，账继续挂着；没有 `ledgerSettle`。
- 第二幕回响「还书」：3 选项全部 `ledgerSettle`，均不 `next`：
  - 说翻到过、夹在第七页：亲疏 +14、功德 +8。
  - 说没留意：亲疏 −6、业力 +1。
  - 拿一年补上缺的几页（−1 年）：亲疏 +10、功德 +6。
- 数值均在卡面区间：亲疏 +4~14 / −6、功德 +4~8、业力 +1、耗时 −1 年；`log` 只用 `deed / omen / bond`；每条记账都带 `note`、`who`、`amount:1`（第二笔 `amount:2`）。
- 链的线：开头他让你抄《清静经》，许你从里架借一本；第一幕里架开了，蓝布套里那本没题字的书和《百川考》由你挑；第二幕还书时，书套夹层里掉出一张三十多年前的借条，借书人姓陆，账一直没销。

### 链一览

| chain | 人物 | 开头卡 id | 场景/年龄 | 账 kind/due | 两幕回响 | 选项数 |
|---|---|---|---|---|---|---|
| inkcopy | 老执事 `lib_clerk` | `lg_inkcopy_open` | `library,map` / 20–55 | `pact` / +4（补页支 +2） | 借书 → 还书 | 3 / 3 / 3 |

### 与既有内容的错开（读过的文件 / grep）

- 读过 `src/data_people_ext.js` 的 `lib_clerk` 词条（北窗抄经、缺三页、半块墨、前朝查书、钥匙与旧印），本链只取「补页、里架、借阅簿、钥匙」这几样，不碰半块墨的赠予，也不写他离阁。
- 读过并避开：
  - `data_events_ext5.js` `a2e5_lib_scribe_name`（抄本末页署名 / 不署名换两块灵石）：本链不署名，也不给工钱，酬劳只是一次借书。
  - `data_events_ext5.js` `a2e5_lib_loan_tag`（借书牌背面的假名）：本链用借阅簿，不写牌。
  - `data_events_ext.js` `a2e_book_return`（末页多两行字、押一块灵石）：本链不押灵石，也没有「多出来的字」。
  - `data_events_ext5.js` `a2e5_lib_copy_lent`（借出去的抄本被涂名）：本链的书不出阁，也没有涂名。
  - `data_mid.js` `mid_sit_cross`（最高一层《坐忘经》）：本链只动里架下层，不写最高层。
  - `data_mind.js` `sect_copy`（抄满五卷的心事）：本链是一次二十页，另有期限与借书。
- 链名查重：`grep -rn "inkcopy" src scripts` 无结果；`lg_inkcopy_open` 与既有 `lg_*_open` 不重名；C-18 撞过的 `errand` 未再用。书名《百川考》为本次新造，grep 既有标题无同名。
- 开场、回响均无 `branch`，按新格式（three-act）两幕收束；validator 运行时闭合模拟通过。

## 自检原始输出（逐字粘贴）

- `node --check src/data_ledger_ext19.js`：

```
CHECK_OK
```

- `node scripts/validate-content.mjs`（退出码 0）：

```
事件 551 · 心事 183 · 账本开头 35 · 回响链 39 · 人物 40

-- 4. 因果链 · 结构 --
   [PASS] 39 项 · 开头 35 张 / 回响 39 链 · three-act 30 · legacy-single 4 · branched 5 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 35 项 · 模拟 35 条 / 59 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 54 项 · ext 开头 27 / ext 链 27 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 1750 项 · 扫描 1750 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0
-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）

汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
```

两条 WARN 均为 baseline 既有（`丹房起火` 标题重复、`med` 第一幕只有 1 个 `next`），与本卡无关。为本卡新增后，`inkcopy` 在「因果链一览」显示为 `inkcopy 新格式 回响 2 张`。main 基线（stash 本卡改动后实测）为：`事件 550 · 心事 183 · 账本开头 34 · 回响链 38 · 人物 40`，本卡 +1 开头 / +1 链，未动其他统计。

- `node scripts/test-ledger.mjs`：

```
===== 222 PASS / 0 FAIL =====
```

- `node scripts/sim-events.mjs 40`：

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 81，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

## 待 lead 定 / 风险

- **链名**：validator 的开头卡 id 正则仍是 `lg_[a-z0-9]+_open`（chain 段不含下划线），所以实际链名用 `inkcopy`。若 lead 要改成 `lib_clerk_inkcopy`，需同步放宽 `scripts/validate-content.mjs:662`，待 lead 定。
- **两条支线合流**：第一幕「他递来的没题字的书」与「《百川考》」在第二幕共用同一张还书卡，正文用「缺着几页」兼容两本，没有按书分岔。若要做成 `branched`（两本书各自一幕还书），属于扩写，待 lead 定。
- **借条人物**：「姓陆」的借书人是单次背景人物，未进 `PEOPLE`/`NPCS`，正文只以姓称呼；是否要把他接到旧人物或主线 flag 上，待 lead 定。
- **场景**：开头 `scenes` 带 `map` 兜底（照 C-17 写法），正文写的是阁内；若 lead 希望只在藏经阁出现，删掉 `map` 即可，不涉及逻辑。
- 本卡只改 `src/data_ledger_ext19.js` 与本报告；未跑 build/vite/release-check/publish，未推 `main`，未 force push。

---

（分支 `deliver/C-19`，内容提交 `6c656e4`；当前环境无推送凭据，故交完整文件 + 本报告 + `C-19.bundle`，bundle 前置为 `432bc85`（origin/main）。）
