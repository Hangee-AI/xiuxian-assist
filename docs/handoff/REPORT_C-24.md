# REPORT_C-24 · 周砚 rival 三幕链（同门 / 对手 / 最后一课）

- 卡：C-24 ｜ 轨：C（账本链） ｜ 提交：`assistant/C-24`（交付分支 `deliver/C-24`）
- 交付文件：`src/data_ledger_ext24.js`（1 条链 = 开头 1 张 + 回响 2 张；开头 3 选项、回响 3/3 选项；正文 1,532 汉字；`res` 45–54 字）
- 报告：`docs/handoff/REPORT_C-24.md`（本文件）

## 完成内容（逐条对卡面）

- 写 `src/data_ledger_ext24.js`，链名 `tongmen`，`who:'zhouyan'`、`name:'周砚'`，场景 `sword` 为主、`map` 兜底，年龄窗口 24–64。
- **未把周砚加进 `PEOPLE`，未新增人物/物品/系统字段**。`zhouyan` 是 `src/data_chapters.js:11` 的 `RIVAL_ID`；写前确认过 `scripts/validate-content.mjs:355` 的 `who` 判定显式放行 `life.RIVAL_ID`，`src/life.js` 的 `ledgerAdd` 用传入的 `name`（`life.js:4283`），显示为「周砚」，人物跳转由 `personOf` 走 `rivalDefOf`（`life.js:9479`）。未改 `life.js`。
- 开头卡 `lg_tongmen_open`：`once:true / sig:true`，3 选项。
  - 选项 1「替他抄完剩下的（−1 年）」：记账，`kind:'favor'`、`due +8`，代价是一夜抄完两本名册。
  - 选项 2「买一筐炭分他一半（−2 灵石）」：记账，`kind:'favor'`、`due +6`，代价是山下买炭的钱。
  - 选项 3「说各抄各的」：拒绝，好感 −6、`log omen`，链不开。
- 第一幕回响「对手」：试锋一个内门名额，周砚把自己的剑递过来。3 选项：
  - 还剑用自己的：`ledgerSettle + next(stage:1)`，好感 +8、功德 +6。
  - 借他的剑先练三天（−1 年）：`ledgerSettle + next`，好感 +12、功德 +8。
  - 说这次不算还、把剑推回去：不 `ledgerSettle`，好感 −6、`due +5`、`shown=-99`，账继续挂着。
- 第二幕回响「最后一课」：他下山守剑铺前，在剑冢教敲剑听裂。3 选项全部 `ledgerSettle`，均不 `next`：
  - 学，敲到天亮（−1 年）：好感 +14、功德 +10、悟 +1。
  - 不学，让他自己留着：好感 +6、功德 +4。
  - 让他先听你的这柄：好感 +10、功德 +6，敲出你剑里的一道裂。
- 数值均在卡面区间：好感 +6~14 / −6、功德 +4~10、悟 +1、灵石 −2、耗时 −1 年；`log` 只用 `bond / omen / deed`；每条记账都带 `note`、`who`、`name`、`amount:1`（1–12 内）。

### 链一览

| chain | 人物 | 开头卡 id | 场景/年龄 | 账 kind/due | 两幕回响 | 选项数 |
|---|---|---|---|---|---|---|
| tongmen | 周砚 `zhouyan` | `lg_tongmen_open` | `sword,map` / 24–64 | `favor` / +8（炭支 +6） | 对手 → 最后一课 | 3 / 3 / 3 |

### 与既有内容的错开（读过的文件 / grep）

- 读过 `src/data_chapters.js` 的 `RIVAL_DEF` 与 `RIVAL_CARDS` 四张（山道初遇、半道问路、受伤、暮年「最后一回」），以及 `life.js` 的 q2 大比三选项（真打 / 让三招 / 认输）。
- 本链不写初遇、不问「走了什么路」、不写受伤包扎、不写暮年看雾或把剑放回剑冢；「对手」一幕是试锋名额与借剑，不上大比台；「最后一课」设定在他中年下山守剑铺前的送别，不与 85 岁 `bio` 的「放剑下山」重。
- 全链只用一个匿名执事，未新增人物词条；道具只用名册、炭盆、半截剑格镇纸、试剑石、磨石、没开刃的坯子，未新增物品 key。
- grep `tongmen` / `lg_tongmen`，baseline 无同名链/id；`PEOPLE` 与 `NPCS` 未增删。

## 条数统计 / 自检输出（原始输出尾部）

- `node --check src/data_ledger_ext24.js`：

```
CHECK_OK
```

- `node scripts/validate-content.mjs`：

```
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

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

两条 WARN 均为 baseline 既有，与本卡无关；`tongmen` 在「因果链一览」中显示为 `tongmen 新格式 回响 2 张`，运行时闭合与扩展包接线均通过。

- `node scripts/test-ledger.mjs`：

```
===== 222 PASS / 0 FAIL =====
```

- `node scripts/sim-events.mjs 40`（事件种类数随随机抽取浮动，77–81 都出现过；下面是本次原始输出）：

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 78，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

- 汉字数口径（与 C-22 报告一致）：`body` + 选项 `t` + `res` 的纯汉字，去掉标点与空白。本链 **1,532**（开头 body 348 + 回响 319 / 342；9 个 `t` 合计 73；9 个 `res` 合计 450）。

## 与谁有依赖 / 待 lead 定事项

- **开头卡的存活判定**：`ledgerOpenerFor`（`life.js:4683`）只筛 `seen` / `ageMin` / `scene`，不读 `cond`，也不看 `rival.dead`。若周砚在开头前已死/离山，`lg_tongmen_open` 仍可能弹出。我没改 `life.js`；是否给开头卡加 `cond` 支持，或由 lead 在抽卡处加一行 gate，待 lead 定。
- **链名**：`tongmen` 是通用词，当前 grep 无冲突；若后续另开「同门」链，需换名，待 lead 定。
- 与 `RIVAL_CARDS` / q2 大比只有语义呼应，未接任何 flag；是否要在主线回收「你剑里那道裂」，待 lead 定。

## 已知不足 / 下一步

- 第二幕的执事是匿名单次角色，未进 `PEOPLE` / `NPCS`；正文只以「执事」称呼，不需要新增人物。
- 回响卡沿用开头账的 `scene:'sword'`，到期在剑冢弹出；若 lead 希望「对手」也在 `map` 触发，需要 `ledgerAdd` 的 scene 改 `any`。
- 本卡只改 `src/data_ledger_ext24.js` 与本报告；未跑 build/vite/release-check/publish，未推 `main`，未 force push。

---

（分支 `assistant/C-24`；当前环境无推送凭据时，交完整文件 + 本报告 + `C-24.bundle`，bundle 前置为 `432bc85`（origin/main）。）
