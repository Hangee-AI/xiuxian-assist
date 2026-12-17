# REPORT_W5-C1b · 心事回响 + 账本链文案补字（收着写版）

- 日期：2026-12-17
- 分支：`deliver/W5-C1b`（切自 `origin/lingxu/integration` @ `024baaf`；`src/` 内容与 `main` 基线 `5e6c969` 相同）
- 范围：只改 `src/data_mind*.js` 与 `src/data_ledger*.js`；未碰 `data_events*`、`src/life.js`、`src/scenes.js`、`scenes.html`、`STORY`
- 结论：**PASS**（内容门禁保持；新增中文 4,080 字 / 追加文本含标点 4,564 字符，在 5,000 字上限内；合并后预估纯读 **66.6 分**，未超过 85 分停手线）

---

## 给用户的三行话（请转给 lead）

- 交了：按「收着写」在 46/46 条账本链（42 张开头卡正文 + coal/rub/boy/tea 4 条内嵌链 12 条选项回响）与 56 条最薄心事回响上补字，共 **110 处文本、新增中文 4,080 字**；未动结构、选项 `t`、数值、`fx/cond/next/chain/need` 钩子。
- 自检：40 世纯读中位 **21,876 → 24,076 字（48.6 → 53.5 分，脚本显示 54 分）**，本单增量 **+2,200 字 / +4.9 分**；按 C1a 的 27,787 字口径，**合并后预估 29,987 字 → 66.6 分**；`validate-content` ERROR 0 / WARN 2、`test-ledger` 222、`test-first-hour` 88/0/1、`check-chain` OK，运行时结构 diff **0**。
- 想请 lead 定：无阻塞项；因 5,000 字上限，剩余 209 条心事与 99 张回响卡正文未补，留后续卡；push 状态见 §7。

---

## 1. 改了什么

| 范围 | 文件 | 条目/文本处 | 新增中文 | 追加字符（含标点） |
|---|---|---:|---:|---:|
| 账本链开头正文 | `src/data_ledger.js` + `ext.js` + `ext2..ext25.js`（26 文件） | 42 条链 / 42 处 | 2,984 字 | 3,338 |
| 账本内嵌链回响选项 | `src/data_ledger.js`（coal/rub/boy/tea 4 链） | 4 链 / 12 处（每链 3 个选项回响） | 含上行 | 含上行 |
| 心事回响 | `src/data_mind.js`、`src/data_mind_ext.js` | 56 条心事 / 56 处 `pay.log` | 1,096 字 | 1,226 |
| **合计** | **28 个文件** | **110 处文本** | **4,080 字** | **4,564 字符** |

- 覆盖：账本 **46/46 链**（42 张 `lg_*_open` 开头卡 + 4 条开头写在章节卡里的链 `coal/rub/boy/tea` 用回响选项补写）；心事取全库最薄的 **56/265 条**（总长 ≤52 字的前 60 条里选 56 条）。
- 写法：只追加具体物、动作、价钱、气味（旧布、炭渣、药渣、铜钱、灯芯、露水、门槛等）；逐条避开 `VOICE.md` 禁用词与慎用词，不用排比三连，不以格言/总结句收尾。
- 边界：`git diff --name-only` 只有 28 个 `src/data_mind*` / `src/data_ledger*` 文件 + 本报告；选项 `t`、选项数、`fx`、`cond`、`ledger` 标记、函数体源码、心事 `need/cost/pay` 其他字段均未改动。

### 选取依据（若按单卡撒会稀释，所以按抽中频次/薄度分档）

- 40 世共抽中 94 张不同账本卡；开头卡都是字符串正文，直接计入纯读；回响卡正文多为函数、density 口径只计参数个数，因此优先补 **开头卡正文** 与 **4 条内嵌链的选项回响**，其余回响卡正文不占纯读预算。
- 账本 42 张开头卡按 40 世抽中次数分档：3 张 40/40（lend/med/night）+150~310 字；6 张 18–20 次 +50~170 字；8 张 16–18 次 +50~90 字；其余 25 张 +20~30 字（保证 46/46 链都落到具体物）。

---

## 2. 40 世前后数据与合并预估

脚本：`node scripts/sim-pace.mjs --runs=40`（seed base `20261216`，同一策略，未改口径）。

| 指标（40 世） | 基线（`024baaf`/`5e6c969`） | 本单 `deliver/W5-C1b` | 本单差值 |
|---|---:|---:|---:|
| 每世事件卡中位 | 113 | 113 | 0 |
| 字数（density 口径）中位 | 21,876 | **24,076** | **+2,200** |
| 纯阅读中位（450 字/分） | 49 分（48.61） | **54 分（53.50）** | **+4.89 分** |
| 纯阅读 p10 / p90 | 42.5 / 61.7 | 46.7 / 64.8 | +4.2 / +3.1 |
| 含决策/转场中位（+8s/卡） | 64 分（63.50） | 68 分 | +4.5 分 |
| 实读口径中位字数 → 纯读 | 24,203 → 54 分 | 25,917 → 58 分 | +1,714 → +4 分 |
| 去重率 / 空档年 | 99.87% / 0 | 99.87% / 0 | 0 |

**合并后预估纯读分钟：**

- 采用 C1a 口径：C1a 已把 40 世纯读推到 **62 分（字数中位 27,787）**。
- 本单增量：`24,076 − 21,876 = +2,200 字/世`（按同一 seed、同一 40 世中位差计）。
- **合并估算：`27,787 + 2,200 = 29,987 字 ÷ 450 = 66.64 分 ≈ 66.6 分`（约 67 分）**。
- 距 85 分停手线约 **18.4 分**余量，低于 90 上限；未触发停手线，未继续加字。
- 口径说明：C1a 分支未在本地合并，按「事件卡补字对本单文本增量线性叠加」估算；若合并后 C1a 对本单链卡抽中频次有影响，以合并树复跑 `sim-pace --runs=40` 为准。

---

## 3. 抽样 5 组（改前 → 改后）

### 组 1 · 账本开头 `lg_lend_open`（`src/data_ledger.js`，40/40 世抽中）

- 改前（末尾）：> ……道旁有人收摊，木轮碾过石板，他往旁边让了半步，又把右手缩回袖里，一直没抬头。
- 改后（追加）：> 沈三接过灵石，用一块旧布包了三层，塞进怀里，又伸手按了按，怕它滑出来。广场边的石阶上落着一层细灰，他靴尖在灰里蹭出一道印，转身走时没回头，只把手抬了一下。**道旁收摊的老人正把最后一屉炊饼倒进竹筐，热气扑在他肩上**……走到山门那道石槛前，回头看了一眼，见你还站在原地，便点了点头，把布包往怀里又按了按。

### 组 2 · 账本开头 `lg_shicheng_open`（`src/data_ledger_ext4.js`，20/40 世抽中）

- 改前（末尾）：> 说完，他把竹牌按进你手里，手很凉，转身往山门方向走了两步。
- 改后（追加）：> 赵阈的鞋底沾着山下的黄泥，裤脚束在绑腿里，绑腿上别着一根针。他背上的旧包袱用草绳捆着，包袱角露出一个木匣的边，木匣上钉着铜钉。他说送骨殖下山要走七天，路上要过两条河，河上的桥去年冲断了一座，得绕道。

### 组 3 · 账本回响选项 `coal/0`「一包炭」（`src/data_ledger.js`）

- 改前：> 替他烧一炉（−4 灵石）→ 你在他那间空屋里生了火。烟从屋顶散出去，很久才断。你添了三趟柴，直到灶膛里的火自己站稳。
- 改后（追加）：> ……直到灶膛里的火自己站稳。**灶膛里的火稳下来，你又添了一把碎炭，听它噼啪响。**
- 另两选：收下 → 补「那块炭头搁在炉脚，到开春时边上落了一层灰。」；退回 → 补「你关上门，门外风把草帘掀起来，又落回去。」

### 组 4 · 心事 `nvzi_duel`「别留手」（`src/data_mind.js`）

- 改前（回响）：> 两柄剑同时停住。她先收的：「嗯。这回像话。」
- 改后（追加）：> ……「嗯。这回像话。」**她收剑入鞘，剑穗上沾着一根断草，鞋边落着半片竹叶。**

### 组 5 · 心事 `self_sea`「去看一次海」（`src/data_mind.js`）

- 改前（回响）：> 你在山门外的坡上站了一会儿。远处没有海，只有雾。也算看过了。
- 改后（追加）：> ……也算看过了。**坡上的石头被露水打湿，你鞋底沾了一点青苔。**

---

## 4. 运行时结构边界

对基线 `024baaf` 与交付树分别 `import src/life.js`，导出运行时结构（`EVENTS` 除文本外的字段、`LEDGER_OPENERS`/`LEDGER_RETURNS` 的 id/title/scenes/age/options 的 `t/ledger/cond/fx`、所有函数体源码、`MINDS` 的 `npc/need/cost/pay 其他字段/due/scene/chain/step/after/next/party/keepsake/when/hint`；忽略 110 处文本字符串值，保留类型与函数源码）逐项对比：

```text
structDiffs 0 textChanges 110
events 637 minds 265 openers 42 chains 46
```

- 文本变化分布：账本 42 处开头 `body` + 12 处回响 `res`（4 链 × 3 选项）+ 心事 56 处 `pay.log` = **110**。
- 选项 `t`、选项数量、`fx/cond/next/chain/need`、`body` 函数源码、心事结构字段全部不变；数字权威口径保持：EVENTS 637 · MINDS 265 · PEOPLE 44（ORDER 27）· 开篇 42 · 回响 46 · 主线 54 · 命格 14。
- 未新增卡片/链/心事，纯读增量只来自既有卡文本变长（每世卡数仍为 113）。

---

## 5. 门禁与复跑命令

### 实际输出摘要

```text
=== node --check ===
28 个改动文件 OK（git diff --name-only）
=== validate-content ===
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
stats: events 637 · minds 265 · openers 42 · chains 46 · people 44
既有 WARN（未新增）：
  EVENTS — 标题重复 2 次：「丹房起火」
  LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
=== test-ledger ===
===== 222 PASS / 0 FAIL =====
=== test-first-hour ===
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
=== check-chain ===
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
exit=0
=== sim-pace --runs=40 ===
每世事件卡：中位 113 · p10 102 · p90 121 · min 97 · max 127
字数（density 口径）：中位 24076 · 均值 24649.8 · 合计 985991
  时长（450 字/分）：纯阅读中位 54 分钟（p10 46.7 / p90 64.8）
  含决策转场(+8s/卡)中位 68 分钟（p10 61.2 / p90 80.9）
  实读口径：中位 25917 字 → 纯读 58 分钟 · 含决策 73 分钟
```

### 复跑命令

```bash
cd /workspace/repo && git checkout deliver/W5-C1b
for f in $(git diff --name-only 024baaf..HEAD | grep '^src/data_'); do node --check "$f"; done
node scripts/sim-pace.mjs --runs=40
node scripts/validate-content.mjs
node scripts/test-ledger.mjs
node scripts/test-first-hour.mjs
node scripts/check-chain.mjs
```

结构对比复跑方式：对基线树与交付树分别 `import src/life.js`，导出上述结构字段（文本值忽略、函数体源码保留）后 `deep-equal`；本单输出 `structDiffs 0 textChanges 110`。

---

## 6. 未做 / 限制

- 受 5,000 字上限，心事只补了最薄的 **56/265 条**（均补在 `pay.log` 回响）；其余 209 条未动。
- 账本 99 张回响卡正文只补了 coal/rub/boy/tea 4 条的选项回响；其余回响卡正文未动（预算优先给计入纯读的开头卡与内嵌链回响）。
- 41 张开头卡之外的已写长卡（如 ext18–ext25 的 300–680 字卡）仅追加 20–30 字短句，控制总量不稀释。
- 未合并 C1a 分支；合并后纯读分钟为叠加预估（66.6 分），以 lead 合并后复跑 `sim-pace --runs=40` 为准。
- 未跑构建、未跑 `release-check`、未部署、未改线上；未新增脚本/文档（除本报告）。

---

## 7. push 记录与 `ls-remote` 证据

- 分支：`deliver/W5-C1b`（切自 `origin/lingxu/integration` @ `024baaf`）
- 实现提交：`83a76d3f35bda5f48760383f46586a881be6b2b3`（`feat(content): W5-C1b 心事回响与账本链文案补字（+4080 中文，合并预估 66.6 分）`）
- 推送（一次成功，无 403）：

```text
$ git push origin deliver/W5-C1b:refs/heads/deliver/W5-C1b
remote: 
remote: Create a pull request for 'deliver/W5-C1b' on GitHub by visiting:        
remote:      https://github.com/Hangee-AI/xiuxian-assist/pull/new/deliver/W5-C1b        
remote: 
To https://github.com/Hangee-AI/xiuxian-assist.git
 * [new branch]      deliver/W5-C1b -> deliver/W5-C1b
PUSH_EXIT=0
```

- `ls-remote` 原始输出（实现提交推送后）：

```text
$ git ls-remote origin refs/heads/deliver/W5-C1b
83a76d3f35bda5f48760383f46586a881be6b2b3	refs/heads/deliver/W5-C1b
$ git rev-parse HEAD
83a76d3f35bda5f48760383f46586a881be6b2b3
```

- 说明：本报告 §7 的回填作为后续一次普通快进提交推送（不改实现内容）；最终分支 HEAD 以 `git ls-remote origin refs/heads/deliver/W5-C1b` 为准。token 仅经进程环境变量传给临时 `GIT_ASKPASS`，未写入仓库、`.git/config` 或报告。
