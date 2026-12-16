# REPORT_C-23 · 守台老人 laozu 第二链（台前 / 问心 / 最后一问）

- 卡：C-23 ｜ 轨：C（账本链） ｜ 提交：分支 `deliver/C-23` 的 HEAD（内容与本报告同一提交）
- 交付文件：`src/data_ledger_ext23.js`（1 条链 = 开头 1 张 + 回响 2 张；开头 3 选项、回响 3/3 选项；正文 1,525 汉字；`res` 47–54 字）
- 报告：`docs/handoff/REPORT_C-23.md`（本文件）

## 完成内容（逐条对卡面）

- 写 `src/data_ledger_ext23.js`，链名 `taimu`，`who:'laozu'`、`name:'守台老人'`，场景 `tribulation` / `map`，年龄窗口 20–62。
- 三幕标题按卡面：开头「台前」→ 第一幕回响「问心」→ 第二幕回响「最后一问」。
- 开头卡 `lg_taimu_open`：`once:true / sig:true`，3 选项。
  - 选项 1「把锯按住，让他把木头抬回台上（−1 年）」：记账 `kind:'pact'`、`due +7`；真实代价是扛木头、肩上留印。
  - 选项 2「数四块灵石给他，木头留下（−4 灵石）」：不按老人「台上落的雷归台上」的期待来，用钱解决；仍记账 `kind:'favor'`、`due +7`。带 `cond`（灵石 ≥ 4）。
  - 选项 3「说不算偷，让他锯完」：拒绝，亲疏 −6、`log omen`，链不开。
- 第一幕回响「问心」：木匠的儿子背着半袋铜钱来还木头账，老人只问「你收，还是不收」。
  - 收下当面数清（铜钱 23 个，2 个缺角）：`ledgerSettle + next(stage:1)`。
  - 把钱推回去，从墙根挑一截给他（−1 年）：`ledgerSettle + next(stage:1)`。
  - 让他爹自己来一趟：不 settle，`due +5`、`shown=-99`，账继续挂着。
- 第二幕回响「最后一问」：多年后老人自己想把雷击木锯一块垫腰，问的还是当年那句「这算不算偷」。
  - 接过锯替他锯（−1 年）：settle。
  - 把锯递回他手里让他自己锯：settle，悟 +1。
  - 说算、按住锯：settle，亲疏 −5、功德 +4。
- 数值均在卡面区间：好感 +9~14 / −4~−6；功德 +4~8；灵石 −4；耗时 −1 年；`log` 只用 `deed / bond / omen`；每条记账都带 `who / name / amount:1 / note`。
- 未新增系统字段、人物、物品；未动 `life.js` / `scenes.js`。

### 链一览

| chain | 人物 | 开头卡 id | 账 id | 场景/年龄 | 账 kind/due | 两幕回响 | 选项数 |
|---|---|---|---|---|---|---|---|
| taimu | 守台老人 `laozu` | `lg_taimu_open` | `lg_taimu_laozu` → `lg_taimu_laozu_2` | `tribulation,map` / 20–62 | `pact`/`favor`，+7 | 问心 → 最后一问 | 3 / 3 / 3 |

### 与第一链的区别（一句话）

第一链 `taikeep` 写的是台上那盏照不到最后三级台阶的灯和灯油，本链写台脚那截被锯的雷击木、来还钱的孩子和老人自己最后要锯的一块木头；不写灯、不写油、不写替人守夜。

### 与既有内容的错开（读过的文件 / grep）

- 读过 `src/data_ledger_ext.js` 的 `taikeep`（灯 / 灯油 / 看两夜灯 / 最后三级台阶），本链全避开。
- 读过 `src/data_mind.js` 的 `laozu` 五步线（纸、抄名、没烧完的纸、压纸的小石头）、`src/data_mind_ext.js` 的 `laozurest`（念名字、台下等一夜）、`src/data_dao.js` 的 `d_laozu_paper`（烧纸）、`src/data_chain2.js` 的 `c_laozu_ash`（纸灰黑印）。本链不写纸、不写名字、不烧纸。
- grep 到 `src/data_events_ext3.js` 的 `a2e3_boots`（台下石台上七八双鞋）与 `src/data_events_ext.js` 的 `a2e_count_steps`（三百六十级）、`a2e_carry_stones`（抬石头修台）。本链不写鞋、不数台阶、不写修台抬石。
- 雷击木本身是既有物件（`src/data_dan.js`、`src/scenes.js` 的「在台边捡雷劈过的木头（一年）」、`src/data_paths.js` 的 `p_leimu`），本链只借用它，不新增物品、不改数值。
- grep 过 `taimu` / `lg_taimu`，baseline 无同名链/id；`laozu` 已在 `PEOPLE`，直接写 `who:'laozu'`。

## 条数统计 / 自检输出（原始输出尾部）

### 汉字数统计口径

- 口径：对三张卡的 `title + body + 每个选项的 t + res` 逐字段取 `String(text).match(/[\u4e00-\u9fff]/g).length`，只计汉字（CJK 统一表意文字），不计标点、数字、拉丁字母、代码与注释。
- 正文合计 **1,525 汉字**；三张卡 body 分别为 320 / 334 / 319 汉字。
- `res` 九个分别 54 / 49 / 47 / 50 / 52 / 49 / 51 / 51 / 47 汉字，区间 **47–54**，均在 40–55 内。

### 自检

- `node --check src/data_ledger_ext23.js`：

```
CHECK_OK
```

- `node scripts/validate-content.mjs`：

```
事件 551 · 心事 183 · 账本开头 35 · 回响链 39 · 人物 40
...
-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
```

两条 WARN 均为 baseline 既有（`丹房起火` 标题重复、`med` 第一幕只有 1 个 `next`），与本卡无关；`taimu` 在「因果链一览」中显示为 `taimu 新格式 回响 2 张`。

- `node scripts/test-ledger.mjs`：

```
===== 222 PASS / 0 FAIL =====
```

- `node scripts/sim-events.mjs 40`：

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 78，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

（`sim-events` 抽样有波动：同一份内容另一次跑出「事件种类 77」，属随机抽样差异，不影响 PASS。）

## 与谁有依赖 / 待 lead 定事项

- 回响账 `scene:'tribulation'`：玩家若多年不上渡劫台，第一/第二幕可能过期或搁置。是否放宽到 `any` / 加 `map`，待 lead 定（第一链同样只写 `tribulation`）。
- 钱的口径：开头按「一截两块灵石」议价，第二幕孩子还的是铜钱（23 个，2 个缺角）。灵石/铜钱并存已在 `data_events_ext4` 出现过，但两者换算本卡没有明写；是否需要补一句换算，待 lead 定。
- 人物：偷锯木头的人（木匠）与他的孩子只在正文里出现，未进 `PEOPLE` / `NPCS`，无姓名、无立绘；若后续要回收，需 lead 决定是否新增人物。
- 结尾「这算不算偷」与渡劫三问没有接线，也不写 flag；是否让这句进入三问/结局判词，待 lead 定。

## 已知不足 / 下一步

- 本链只有三张卡，第二幕「最后一问」没有分支后续，老人锯不锯木头不会改变他在世界里的状态（不会死、不会离场）。
- 开头选项 2 需要 4 灵石才可点；若玩家钱不够，只剩「按住锯」和「拒绝」两条，属于既有链的同类处理，未另加兜底。
- 本卡只改 `src/data_ledger_ext23.js` 与本报告；未跑 build/vite/release-check/publish，未推 `main`，未 force push。

---

（分支 `deliver/C-23`；若环境无推送凭据，另出 `C-23.bundle` 到共享目录，前置为 `432bc85`（origin/main）。）
