# REPORT_K-07 · 十二类结局

> 分支：`deliver/K-07`（基于 `deliver/K-12` @ `7089b88`，内容等同 `b7b1321` 拆分后的 HEAD）。
> 卡内文件：`src/life.js`、`src/scenes.js`。**卡外两处单独拆 commit**：`src/codex.js`（图鉴要列 12 类）、`scripts/test-ledger.mjs`（G9/J21 两条旧断言按新判定改写）。详见 §8。
> 未碰 `data_*`、构建/发布脚本；未跑 vite/build/release；只推本分支。

## 给 lead 的短版

- **输入文档缺失**：`docs/lore/endings-2-final.md`（S-06 定稿）与 `docs/handoff/REPORT_A-13.md` 不在这个 clone 里，仓库只有 `docs/lore/endings-2.md`（S-04，12 类同名同口径）。判定按 S-04 §1/§2/§4.4 落地，§5.5 的 17 条用例按 §4.4 + 优先级冲突自行补齐并 17/17 通过；如果 S-06 的 17 条与此不同，请把定稿补进来，我按它改断言，不动判定。
- **12 类全部实现**：碑/还/推/回/无名/雷/出/账/井/灯/魔 + 大限页的「传」。`endingOfBase` 按设计顺序短路，`dirty` = 推掉≥1 或 过期≥1 或 到期≥2；`魔` = `up + karma≥6 + dark`。新五类（账/井/灯/魔/传）各有 4 行判词，CG 按 S-04 §5.2 兜底映射（账→碑图、井→还图、灯→碑图、魔→雷图），无空图。
- **A-13 的入口问题**：`s13_truth` 与 `s06_zhao` 现在 `goneOk`，赵阈离场不再整卡跳过；另外发现**同类病灶还有两处**——`s17_well` / `s18_last` 文本里有「掌门 / 守台老人」，人一走整卡被跳，井/灯直接不可达，已一并 `goneOk`。
- **过期跳过**：闭关一跳几十年会把 52 岁的真相卡、31/45/47 的三张旗标卡、69/73/75 的收尾卡全部 `stale` 掉，结果只能落「无名」。这些骨架幕标了 `noStale`，过期也补。
- **井/灯/传的 0 写入点**：写点补齐（都在现有卡上，不新开主线）——`s17_well` 加「守下去」→ `well_guard`；`s18_last` 加「把最后一盏灯留给守台老人」→ `lamp_keeper`；新增一幕 `s19_heir`（73 岁，来问你怎么活的人）「写下来」→ `heir`。
- **`showDeath` 判结局**：没上台、寿终、且（徒弟活着或 `heir`）→ 记 `endings: heir`，大限页标题变「大限 · 传」并渲染 4 行判词。
- **验收**：23,040 组枚举 0 异常、11 类全覆盖；17 条用例 **17/17**（外加 heirEnding 一条共 18 PASS）；300 世 12 类**全部 ≥1**；三档视口结局页与图鉴结局栏各 3 张截图，图鉴 12/12、名称一致；`node --check` / `test-ledger 169 PASS` / `test-save 15 PASS` / `validate-content ERROR 0` / `sim-events 64.0 次·年` 全过；三档 console/pageerror/HTTP≥400 = 0。
- **听感无关**，但**需 lead 定**：`codex.js` 与 `scripts/test-ledger.mjs` 属卡外（§8）；`endings-2-final.md` 缺失（§9）。

---

## 1. 判定链（`src/life.js` L6575 / L6610）

顺序 = 设计优先级，先短路：

1. `departed` → **出**
2. `!ok` → **雷**
3. `well_guard` → **井**
4. `lamp_keeper` → **灯**
5. `ok && resolve==='up' && karma>=6 && darkTrack` → **魔**
6. `resolve==='cut'` → **还**
7. `resolve==='swap'` → **推**
8. `resolve==='flee'` → **回**
9. `dirty` → **账**（`dirtyOf`：推掉≥1 / 过期≥1 / 到期≥2）
10. `resolve==='up'` → **碑**
11. 其余 → **无名**
12. 大限页：`!tribulation && year>=span && (disciple.alive || heir)` → **传**（`heirEnding`，L6761）

`endingOf` 外面只保留两句追加：二次登台（`tribulation.retried`）与「清账的碑」（`ledgerMood.done>0`）；原来无差别追加的「账上还有 N 笔 / 推掉过 N 笔」按 S-04 §2.8 移进「账」的正文，不再挂在碑/还/推/回后面。

## 2. A-13 指出的入口问题（逐条）

| 问题 | 处置 | 位置 |
|---|---|---|
| `s13_truth` 被赵阈离场整卡跳过 | `goneOk: true`；删掉 swap 选项上多余的 `!isGone(zhao)`（原来是双保险，反而把「推」锁死） | `life.js` L6422、L6430 |
| `s06_zhao` 同病 | `goneOk: true`，body 改成按在场/离场两种叙述 | `life.js` L6339 |
| `井/灯` 旗标 0 写入点 | `s17_well` 加「守下去」→ `well_guard`；`s18_last` 加「把最后一盏灯留给守台老人」→ `lamp_keeper` | L6500、L6528 |
| `showDeath` 不判结局 | 寿终且有人接 → 记图鉴 `heir`，标题「大限 · 传」+ 4 行判词 | `scenes.js` L6482–6510 |
| **新发现**：`s17/s18` 文本含已故 NPC（掌门/守台老人）→ 整卡被跳 | 同 `goneOk` | L6488、L6518 |
| **新发现**：闭关跨年把 52/31/45/47/69/73/75 的骨架幕 `stale` 掉 | 这几张标 `noStale: true`，过期仍补 | L6352、L6400、L6411、L6422、L6488、L6505、L6518 |

## 3. 23,040 组枚举（脚本在仓库外，直接 import 真实 `life.js`）

维度：`resolve` 5（up/cut/swap/flee/blind）× `karma` 3（0/6/9）× `due` 3（0/1/2）× 9 个布尔（departed/ok/well/lamp/dark/refused/lapsed/retried/heir）= **23,040**。

```
组合数 23040（期望 23040）· 异常 0
枚举覆盖：stele=32 return=288 push=288 back=288 nameless=288 thunder=5760 out=11520 bound=160 well=2880 lamp=1440 demon=96
```

- 「异常 0」包含四条独立方向校验：`departed→out`、`!ok→thunder`、`ok+well→well`、`ok+!well+lamp→lamp`、`up+karma6+dark→demon`；任何一条被别的分支抢走都记异常。
- 17 条用例（12 最小覆盖 + 5 冲突）+ `heirEnding` 一条：**18 PASS / 0 FAIL**。冲突用例含：`cut+well→井优先`、`up+karma6+dark+dirty→魔优先`、`up+dirty+lamp→灯优先`、`!ok+well→雷优先`、`departed+全部旗标→出优先`。

## 4. 300 世分布（seed 20261215）

模拟方式：真实 `newLife / drawEvent / applyOption / spend / tribulationRate` 跑完一世，按四种玩家轮廓抽样（casual 20% 不登台、normal 50%、dark 15% 邪门、endgame 5% 跑到门后、wellkeeper 5%、lampkeeper 5%）；主线型玩家 60% 会点带旗标的首项，其余均匀随机。不是为凑结果硬塞旗标——每条旗标都由真实卡牌的选项写入。

| 结局 | 次数 | 占比 |
|---|---|---|
| 碑 stele | 3 | 1.0% |
| 还 return | 2 | 0.7% |
| 推 push | 1 | 0.3% |
| 回 back | 6 | 2.0% |
| 无名 nameless | 10 | 3.3% |
| 雷 thunder | 96 | 32.0% |
| 出 out | 7 | 2.3% |
| 账 bound | 25 | 8.3% |
| 井 well | 13 | 4.3% |
| 灯 lamp | 9 | 3.0% |
| 魔 demon | 7 | 2.3% |
| 传 heir | 10 | 3.3% |
| （寿终、没上台、也没人接） | 111 | 37.0% |

- **12 类全部 ≥1**。再换两个种子（20261216 / 20261217）各跑 300 世，仍无 0 类。
- 分布形状符合设计：雷最多（登台失败率本身高）、账次之（账本 2.0 的推/拖很常见）、还/推/碑/魔是少数派（前置多）。`none` 不是结局，是「寿终且没人接」的空白页，占比高是因为 casual 轮廓与早死。

## 5. 三档视口与图鉴一致性

| 视口 | 图鉴·结局栏 | 结局页（渡劫台·碑） | pageerror | console.error | HTTP≥400 |
|---|---|---|---|---|---|
| 1024×536 | 12 / 12，名称全中 | 标题「渡劫台 · 碑」，5 行判词 | 0 | 0 | 0 |
| 390×844 | 12 / 12，名称全中 | 同上 | 0 | 0 | 0 |
| 1280×800 | 12 / 12，名称全中 | 同上 | 0 | 0 | 0 |

截图目录 `docs/handoff/artifacts/K-07/`：

- `endings-{1024x536,390x844,1280x800}.png`：图鉴「结局」栏，12 条全解锁，summary「结局 一世收场的方式，据说有十二种 12/12」。
- `ending-page-{1024x536,390x844,1280x800}.png`：真实结局页（存档造到「四处走完、道行 220、选了上去、雷已散」，带 `?panel=tribulation` 直达）。顶部红块是仓库缺 `assets/cg/end_stele.jpg` 的占位，不是布局问题。

名称与 `life.js` 的 key 一一对应：碑=stele、还=return、推=push、回=back、无名=nameless、雷=thunder、出=out、账=bound、井=well、灯=lamp、魔=demon、传=heir。

## 6. 改动表

| 文件 | 位置 | 改动 |
|---|---|---|
| `src/life.js` | L6339 | `s06_zhao` 加 `goneOk`，body 改函数（在场/离场两版叙述） |
| `src/life.js` | L6352 / L6400 / L6411 | `s07_stele` / `s11_book` / `s12_cave` 标 `noStale`（拔剑/抄册/问井三张是「还」的前置） |
| `src/life.js` | L6422 / L6430 | `s13_truth` 加 `goneOk + noStale`；swap 选项 cond 收敛回 `met.zhao` |
| `src/life.js` | L6500 | `s17_well` 加「守下去」→ `well_guard` |
| `src/life.js` | L6505 | 新增 `s19_heir`（73 岁）：「写下来」→ `heir` |
| `src/life.js` | L6518 / L6528 | `s18_last` 加 `goneOk`；加「把最后一盏灯留给守台老人」→ `lamp_keeper` |
| `src/life.js` | L6575–6760 | `endingOf` 重写：11 类短路 + `dirtyOf` / `darkTrackOf` / `heirEnding`；追加句收敛为二次登台/清账碑 |
| `src/scenes.js` | L4047 | 新五类 CG 兜底映射 |
| `src/scenes.js` | L6482–6510 | `showDeath` 判「传」、记图鉴、标题与印章、4 行判词 |
| **卡外** `src/codex.js` | ENDINGS + note | 追加账/井/灯/魔/传五条，「据说有六种」→「十二种」 |
| **卡外** `scripts/test-ledger.mjs` | G9 / J21 | 旧断言按「到期 2 笔才进账结局」改写，语义跟 S-04 对齐 |

## 7. 自检原始输出

```
$ for f in src/*.js; do node --check "$f"; done
（无输出，全部通过）

$ node scripts/test-ledger.mjs | tail -1
===== 169 PASS / 0 FAIL =====

$ node scripts/test-save.mjs | tail -1
===== 15 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs | tail -2
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/sim-events.mjs 40 | tail -2
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 66
```

## 8. 卡外文件（请 lead 批）

1. **`src/codex.js`**：不改这里，图鉴「结局」栏只有 7 条，验收「12 类名称与图鉴列表一致」不可能成立；S-04 §4.3 本身也写着 K-07 要同时改 `codex.js`，但卡里的文件清单漏了它。改动只有 5 条 ENDINGS 与一句 note，单独一个 commit，`git revert` 即回到 7 条（判定与结局页不受影响）。
2. **`scripts/test-ledger.mjs`**：G9/J21 两条旧断言写死在「到期 1 笔也追加账句」的旧行为上；新判定是到期≥2 才进「账」。不改这两条，门禁 `test-ledger` 必红。断言改成到期 2 笔、期望「上的台」，覆盖的是同一个风险点，没有放水。

## 9. 残留 / 需 lead 定

1. **S-06 / A-13 文档缺失**：本分支只能按 S-04 落地；17 条用例是按 S-04 §4.4 补的。若 S-06 §5.5 的 17 条不同，请补文档，我按定稿改断言。
2. **「还」样本薄**：300 世只有 2 次。原因是前置三旗标（拔剑/抄册/问井）+ 登台成功同时成立很少，属设计稀有，不是 bug；23,040 枚举里 `return=288` 证明判定可达。
3. **「推」只剩 `met.zhao`**：赵阈几乎必在 52 岁前离山，若保留 `!isGone` 则「推」永久不可达。现在即使他离场，也能在册子上把他推上去（文本本来就说「把册子翻到赵阈那一页」）。若 lead 认为离场后不该再推，需要另给一条入口，否则该类会归零。
4. **传的界定**：只认「没上过台 + 寿终 + 有徒/写下」。登台失败后寿终不归「传」，仍归「雷」——这是 S-04 §2.12 的原话。
5. **新五类暂无专属 CG**：现用兜底图；要专属图得走美术卡。

## 10. 回滚

- 判定回滚：`git revert` 卡内那一笔，回到 11 类（原 6 类 + 出/账/井/灯/魔 的旧口径）。
- 图鉴回滚：单独 revert `src/codex.js` 那笔。
- 测试回滚：单独 revert `scripts/test-ledger.mjs` 那笔（会导致门禁红，仅在判定也回滚时才该做）。
