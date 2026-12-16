# REPORT_C-17 · 守剑婢 swordmaid 三幕链（旧剑 / 守冢 / 拔剑）

- 卡：C-17 ｜ 轨：C（账本链） ｜ 提交：`deliver/C-17`（分支，内容提交 `7e9f848`）
- 交付文件：`src/data_ledger_ext17.js`（1 条链 = 开头 1 张 + 回响 2 张；开头 3 选项、回响 3/3 选项；正文 1,515 汉字；`res` 43–53 字）
- 报告：`docs/handoff/REPORT_C-17.md`（本文件）

## 完成内容（逐条对卡面）

- 写 `src/data_ledger_ext17.js`，链名 `oldblade`，`who:'swordmaid'`、`name:'守剑婢'`，场景 `sword` 为主、`map` 兜底，年龄窗口 22–60。
- 开头卡 `lg_oldblade_open`：`once:true / sig:true`，3 选项。
  - 选项 1「在名册上写自己的姓（−1 年）」：记账，`kind:'pact'`、`due +8`，真实代价是每年入秋回风口擦剑。
  - 选项 2「把剑带下山埋了（−1 年）」：不按她「插回去等人认」的期待来，仍记账，`kind:'pact'`、`due +3`，代价是三年内得答得出来历。
  - 选项 3「说这剑不是我的」：拒绝，亲疏 −6、`log omen`，剑留在风口，链不开。
- 第一幕回响「清冢的车」：3 选项，2 个 `ledgerSettle + next(stage:1)`（分别把名分记在你/她名下），1 个「让他们再等一年」只把 `due +5`、`shown=-99`，账继续挂着；没有 `ledgerSettle`。
- 第二幕回响「拔剑」：3 选项全部 `ledgerSettle`，均不 `next`：
  - 拔出来交给来人：亲疏 −6、业力 +1（对不上鞘上的字，剑给错了人）。
  - 不拔、说字对不上：亲疏 +14、功德 +10。
  - 连土起了抱回风口里侧（−1 年）：亲疏 +8、功德 +6，剑始终没拔。
- 数值均在卡面区间：好感 +4~14 / −6、功德 +4~10、业力 +1、耗时 −1 年；`log` 只用 `deed / bond / omen`；每条记账都带 `note`、`who`、`amount:1`（1–12 内）。

### 链一览

| chain | 人物 | 开头卡 id | 场景/年龄 | 账 kind/due | 两幕回响 | 选项数 |
|---|---|---|---|---|---|---|
| oldblade | 守剑婢 `swordmaid` | `lg_oldblade_open` | `sword,map` / 22–60 | `pact` / +8（埋剑支 +3） | 清冢的车 → 拔剑 | 3 / 3 / 3 |

### 与既有内容的错开（读过的文件 / grep）

- 读过 `src/data_ledger_ext.js` 的 `swordkeep`（守剑人 `nvzi`「风口那一柄」）、`src/data_ledger_ext7.js` 的 `yajian`（哑剑客押剑）、`src/data_ledger.js` 的 `swordlend`（白棠借剑），以及 `src/data_people_ext2.js` 的 `swordmaid` 词条。
- 本链只写一柄**外来的、从头到尾没拔过的旧剑**；不写名册上无主剑归谁（swordkeep），不写押剑期限（yajian），不写碑、不碰白棠师姐的碑位（swordlend / `baitang|nvzi`）。
- 全链未让 `swordmaid` 拔剑、未让她下山，符合词条「只守插回去的剑」；「拔剑」一幕的拔与不拔都由主角做。
- grep 过 `oldblade`，baseline 无同名链/id；`swordmaid` 已在 `PEOPLE`（`data_people_ext2.js` 经 `data_people.js` 末尾并入），因此**未使用称谓占位**，直接写 `who:'swordmaid'`，validator 的 `who` 检查通过。

## 条数统计 / 自检输出（原始输出尾部）

- `node --check src/data_ledger_ext17.js`：

```
CHECK_OK
```

- `node scripts/validate-content.mjs`：

```
事件 549 · 心事 183 · 账本开头 33 · 回响链 37 · 人物 36

-- 4. 因果链 · 结构 --
   [PASS] 37 项 · 开头 33 张 / 回响 37 链 · three-act 28 · legacy-single 4 · branched 5 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 33 项 · 模拟 33 条 / 55 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 50 项 · ext 开头 25 / ext 链 25 · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）

================================================================
汇总：ERROR 0 · WARN 2
```

两条 WARN 均为 baseline 既有（`丹房起火` 标题重复、`med` 第一幕只有 1 个 `next`），与本卡无关；`oldblade` 在「因果链一览」中显示为 `oldblade 新格式 回响 2 张`，运行时闭合模拟通过。

- `node scripts/sim-events.mjs 40`：

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 78，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

## 与谁有依赖 / 待 lead 定事项

- **链名**：S-18 建议键为 `swordmaid_oldblade`，但 `scripts/validate-content.mjs:662` 的开头卡 id 正则只允许 `lg_[a-z0-9]+_open`（chain 段不含下划线），故实际用 `oldblade`。若 lead 要改成 `swordmaid_oldblade`，需同时放宽 validator 或接受两段式 id，待 lead 定。
- `swordmaid` 的词条正文依赖 W3 N-07（`data_people_ext2.js`）；baseline 已并入，故本卡直接引用。若 lead 之后改 id/称谓，本链的 `who`/`name` 需跟着改。
- 与主线 `q2_07_wound` / `q2_19_stolen` 只有语义呼应（剑冢旧剑、失剑查验），**未接任何 flag**；是否要在主线里回收这柄旧剑，待 lead 定。

## 已知不足 / 下一步

- 回响卡未加 `scene` 字段，沿用开头账的 `scene:'sword'`（`ledgerAdd` 已写入），到期回响在剑冢弹出；如果 lead 希望第一幕可在 `map` 触发，需要 `ledgerAdd` 的 scene 改为 `any` 或另接场景优先级。
- 第二幕「拔剑」的来人（姓董）是单次 NPC，未进 `PEOPLE`/`NPCS`，正文只以「男人」称呼，不需要新增人物。
- 本卡只改 `src/data_ledger_ext17.js` 与本报告；未跑 build/vite/release-check/publish，未推 `main`，未 force push。

---

（分支 `deliver/C-17`，内容提交 `7e9f848`；当前环境无推送凭据，`git push` 报 `could not read Username for 'https://github.com'`，故交完整文件 + 本报告 + `C-17.bundle`，bundle 前置为 `659f7e7`（origin/main）。）
