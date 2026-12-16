# REPORT_K-21 · 首小时脚本化验收：三个记忆点 / 首次回响 / 主线入口 / HUD 关键状态

- 卡：K-21 ｜ 轨：K（代码线，W4 第 3 批） ｜ 分支：`deliver/K-21`
- 提交：见本文件同批 commit（`feat(K-21): 首小时脚本化验收 scripts/test-first-hour.mjs`）
- 交付文件：**新增** `scripts/test-first-hour.mjs`（678 行）；`docs/handoff/REPORT_K-21.md`（本文件）
- **零改动**：`src/` 全部（含 `life.js`/`scenes.js`）、`scenes.html`、`index.html`、`scripts/release-check.mjs`、`scripts/publish.sh`、`package.json` 一行未动（`git status` 只有上面两个新文件）。回滚＝删这两个文件。
- 依据：`TASKS_WAVE4.md` §6 K-21 卡面；`docs/lore/demo-script.md`（S-12）§0.1 三个记忆点、§5.1/§5.2 Demo 口径、§8.1/§8.2 验收清单；`RULINGS_2026-12-15.md`；`docs/lore/first-hour-guide.md`（S-14）§0「舆图沙漏默认六十秒过一年」。

---

## 一、完成内容（逐条对卡面）

| 卡面要求 | 落点 | 结果 |
|---|---|---|
| 新脚本 `scripts/test-first-hour.mjs` | 只此一个新文件 | ✅ 678 行，`node scripts/test-first-hour.mjs` 直接跑 |
| 用**真实函数**模拟前 60 分钟 | `life.spend / drawEvent / applyOption / ledgerAdd / ledgerEventFor / ledgerOpenerFor / chapterCardFor / nextBeat / ledgerSummary / mindReady / daoOf / rankOf / yearsLeft / chapterInfo / addItem / isGone / namesGone` | ✅ 不造卡、不改数据、不写存档；跳岁走 `spend()`，世界钟 / 账到期 / 章结算都会跟着跑 |
| 断言 **3 个记忆点** | Ⅰ-10～Ⅰ-23（结构）+ Ⅱ-2～Ⅱ-4（定向三条链） | ✅ 25 条 |
| 断言**首次回响** | Ⅱ-9/Ⅱ-23/Ⅱ-37（账本回响三渠道各一条）+ Ⅲ-3（自然排期命中率） | ✅ |
| 断言**主线入口** | Ⅰ-24～Ⅰ-29、Ⅱ-1～Ⅱ-4 | ✅ `o_pick`→`s01_gate`，16 岁入场，17 岁自然首幕 |
| 断言 **HUD 关键状态** | Ⅰ-1～Ⅰ-9（开局 9 项）+ Ⅲ-1（12 世逐拍校验） | ✅ 年 / 寿元剩 / 道行 / 境界 / 灵石 / 因果条数与到期数 / 心事可交数 / 章号，含「不许拼出 NaN·undefined」 |
| 只读引用 `src/`；clone 可跑 | 只 `import '../src/life.js'`，无 npm 依赖、无 DOM、无 localStorage、无网络、不写文件 | ✅ Node 22 跑完 1.9 s |
| lead 合入后复跑 | `node scripts/test-first-hour.mjs`（可 `--runs= / --draws= / --years= / --verbose`） | 现成命令，退出码 0/1 可挂门禁 |

### 时间口径（写死一条，免得各人各读）

- `MS_PER_YEAR = 60000`（`scenes.js:6613`，S-14 §0「舆图沙漏默认六十秒过一年」）→ 前 60 分钟＝**纯沙漏上限 60 年**，16 岁开局最多走到 76 岁（寿元 80 封顶）。
- 读卡会暂停沙漏，所以真实首小时推进的年数更少；脚本按**上限**跑，偏宽松，宁可放过也不冤枉。
- 自然切片每年抽卡次数 `--draws`，默认 **2 次/年**（1 次沙漏 + 1 次转场/静修）。同时输出 1/2/3 次的敏感度表，不让默认值独自决定结论。

### 三组用例

- **Ⅰ 结构接线（29 条）**：开局 HUD 九项、`ch1_coal` 19 岁签名卡与选项、`lg_med_open`/`lg_night_open` 的开链条件与回响表两幕、炭房回响 give/promise/take 三段正文互不串用、主线第一幕 `s01_gate@16`、首张卡 `o_pick`。
- **Ⅱ 定向验收（49 条，S-12 §8.1 口径）**：
  - 炭房：19 岁 `ch1_coal` → 选项 0 写 `lg_coal_sun_give`（due 31 / scene gate）→ 31 岁 `lg_lg_coal_sun_give_0`，正文是「一包炭·老孙」这一支 → 收下了结；
  - 陈执事：22 岁丹房 `lg_med_open` → `lg_med_chen`（due 30）→ 30 岁「账本翻到那一页」（持丹前后 `cond` 真实翻转）→ 续账 `lg_med_chen_2` → 40 岁「旧药盒」→ **在 41 岁离山前结清**；
  - 裴七：22 岁林子 `lg_night_open` → 守夜扣 1 年（22→23）→ `lg_night_peiqi`（due 29）→「来还那一夜」→ 续账（再等 10 年）→「一枚旧铜钱」→ 两笔都 `ledgerDone`，且**没有误接 grudge 链**；
  - 跳岁合法性：`spend()` 真的跑世界钟（41 岁 `chen_new` 落账）、`namesGone` 生效、人走账搁（`shelved`）、章结算跟着走。
- **Ⅲ 自然首世切片（12 种子 × 2 次抽卡/年，含 1/2/3 次敏感度）+ Ⅳ 可复现性（3 条）**。

---

## 二、自检原始输出（尾部）

`node --check scripts/test-first-hour.mjs`：无输出（通过）。

`node scripts/test-first-hour.mjs`（默认 12 种子 × 2 次/年，1.9 s，退出码 0）：

```
PASS 86 · FAIL 0 · WARN 3
WARN 项：Ⅲ-3 首次回响不是每世都露面 / Ⅲ-7 陈执事记忆点在自然排期里不可靠 / Ⅲ-8 裴七记忆点在自然排期里不可靠
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。
```

`node scripts/validate-content.mjs`：

```
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
```

`node scripts/test-ledger.mjs`：

```
PASS L15 情转手后 who=青梧 · got=qingwu want=qingwu
PASS L15b 转手不算清账 · got=0 want=0

===== 222 PASS / 0 FAIL =====
```

`node scripts/sim-events.mjs 40`：

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 …（40 个 64）
事件种类 79，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

> 本卡不涉及构建/发布脚本，按卡面未跑 `vite` / `build-*` / `release-check` / `publish.sh`；未碰 `.publish-token`、`keystore`、`dist/`、`assets/`。

---

## 三、首小时实测（12 世，2 次抽卡/年，上限 60 年）

| 指标 | 实测 | 对照 |
|---|---|---|
| 主线入口 | 12/12 世，`s01_gate@17` | 卡面要求的「主线入口」稳 |
| 单世不同事件卡 | 30–64 张，中位 **60** | 已过 D-3 的「单世 ≥45 张」 |
| 单世开链 | 3–5 笔 | — |
| **ch1_coal 自然首见** | 12/12，但 **37–70 岁**（卡面 `minYear: 19`） | 签名卡被主线/必答卡挤后近二十年 |
| **lg_med_open 自然首见** | **0/12**（3 次/年口径：6/6，中位 **71 岁**） | S-12 要求首小时可见 |
| **lg_night_open 自然首见** | **0/12**（3 次/年口径：6/6，中位 **72 岁**） | 同上 |
| 首次回响 | 83% 世有；中位 **55 岁** | S-12 目标是「前 20–30 分钟内第一次回响」 |
| med 账搁账 | 3 次/年口径下 **6/6 世** `shelved@41`（陈执事离山） | 与 D-1 描述一致 |

敏感度表（同种子 6 世）：

```
抽卡次数/年 | ch1_coal | med 首见(中位) | night 首见(中位) | 首次回响中位 | med 搁账
1 次        | 0/6      | 0/6 (—)        | 0/6 (—)          | — 岁        | 0 世
2 次        | 6/6      | 0/6 (—)        | 0/6 (—)          | 55 岁       | 0 世
3 次        | 6/6      | 6/6 (71)       | 6/6 (72)         | 51 岁       | 6 世
```

**结论（只报不改）**：线的接线是好的——三条链在定向路径下全通（账 id、到期年、回响正文、了结、续账、41 岁前结清都对）。但**自然排期里三个记忆点凑不齐前 20–30 分钟**：`ch1_coal`、`lg_med_open`、`lg_night_open` 都被「主线幕 + 换章 + 山门年景 + 立愿 + 命里人 + 择路 + 早年小事 + 日常/续篇保底」按优先级排在前面；`lg_med_open` 一旦晚于 33 岁开链，回响必然落在 41 岁陈执事离山之后，直接搁账。这与 `RULINGS` D-1/D-3 的诊断一致，而 D-1 的修法（`LEDGER_OPENER_GAP 5→4`、`ledgerOpenerFor` 让 `ageMax` 参与、41 岁前 med 保底）目前**尚未落地**（`life.js` 里仍是 `GAP=5`、只判 `ageMin`）。

---

## 四、与谁有依赖 / 待 lead 定

1. **D-1 是否按拍板落地**（`data_ledger*.js` 归 C 轨，`ledgerOpenerFor`/`ledgerTick`/`LEDGER_OPENER_GAP` 归 K 轨或 lead）。落地后本脚本的 Ⅲ-7/Ⅲ-8 应从 WARN 转 PASS，可直接当回归门禁；本卡不擅自改平衡。
2. **`ch1_coal` 要不要保底在 19–22 岁**（现在自然首见 37–70 岁）。属章节签名卡排期，K 轨改动会影响主线节奏，等 lead 定。
3. **「首次回响」的验收口径**：S-12 写前 20–30 分钟，现在自然中位 55 岁。是走 A-16/A-17 的实机口径，还是调 `ECHO_GAP`（现 10）／账期，由 lead 拍。
4. **自然切片的默认口径**（2 次抽卡/年）是否认可：1/2/3 三档曲线都在输出里，选哪档当门禁请 lead 圈一下（我建议 2 次，理由见报告 §一）。
5. 与 **K-18（Demo 打包）**：S-12 §8.1 的 Demo 断言（独立存档键 `lingxu.demo.save.v1`、25 分钟标准路径、结束页不伪造 `endingOf`）属 K-18 实现范围，本脚本只覆盖 §8.2 的自然切片与三条链的接线；K-18 落地后建议把 Ⅰ/Ⅱ 两组直接接进 `scripts/build-demo.mjs` 的验收。

---

## 五、已知不足 / 下一步

- **不是实机首小时**：沙漏 + 读卡耗时是口径折算，不能替代 A-16 的实机走查（截图/术语理解/卡点）。
- **只走 `drawEvent` 一条主线**：没模拟「年度三牌（静修/干活/睡一年）」「出门历练」「宗门大比」「破境/渡劫」「后山」等面板操作。这些都会再花年头、再挤抽卡位，所以真实首小时只会比本报告的 37–70 / 71 岁**更晚**，结论偏乐观而非偏悲观。
- **HUD 只断言取值不渲染**：`scenes.js` 依赖 DOM 不能 import，脚本按 `syncHud` 的取值复刻（年/寿元剩/道行·境界·灵石/因果 n·dueN/心事 readyN/章号），样式与布局仍归 A-18/实机。
- **路线只取一条**（S-14 的「广场 → 森林 → 藏经阁」，其余在舆图）；未遍历所有场景组合，`scene` 精确匹配优先对 med/night 的影响只按 `alchemy`/`forest` 验过。
- 下一步（建议）：D-1 落地后复跑本脚本并调阈值 → 把 Ⅲ-6/Ⅲ-7/Ⅲ-8 从 WARN 升为硬门禁；K-18 落地后补 Demo 25 分钟路径的断言。
