# REPORT_N-14 · 双人关系线 3 对（白棠×青梧 / 守剑人×裴七 / 沈三×赵阈）

## 给用户的三行话（请用户转给 lead）
- 交了：`deliver/N-14`，`src/data_people_pair_ext.js` 填 3 对（`baitang|qingwu`、`nvzi|peiqi`、`shen|zhao`），原有 7 对未动，`PAIR_BONDS` 由 7 对变 10 对。
- 自检：`node --check` 过；`validate-content` ERROR 0 / **WARN 2**（与基线一致，本卡不加 `bioExtra`，不需要放行）；`test-ledger` 222 PASS；`sim-events 40` 年均 0.80 / 64 次。
- 想请 lead 定：卡面示例「小满×陈执事」在 baseline 已是 `chen|xiao`（旧炉边），不能重复，第三对改用 S-18 §5 建议的 `nvzi|peiqi`；另有两处场景与数值口径见 §5。

> 轨道 N · W4 N-14（N 轨最后一张）· 分支 `deliver/N-14`（base `origin/main` = `432bc85`）
> 只改 `src/data_people_pair_ext.js`；`data_people.js`、`life.js`、`scenes.js`、over/ext 文件、`dist/`、发布脚本均未碰。

## 0. 结论

`PAIR_BONDS_EXT` 从空对象填成 3 对，结构与 `data_people.js` 的 `PAIR_BONDS` 一致（`tone / name / gain / tick / note / lines`）；暖对 4 条 `lines`，别扭对另加 `ease`。`node --check` 过；`validate-content` 人物段 PASS、**ERROR 0 · WARN 2**，两条 WARN 都是基线旧账（`丹房起火` 重名、`med` 第一幕挂账选项数），本卡未新增 WARN。`test-ledger` 222 PASS；`sim-events 40` 与基线同为年均 0.80 / 64 次。

`PAIR_BONDS` 实测 10 对：原 7 对（`chen|xiao`、`laozu|zhao`、`baitang|shen`、`qingwu|xiao`、`baitang|nvzi`、`fu|peiqi`、`chen|jiangyi`）逐字未动，新增 3 对均通过 `pairDef()` 取到。

## 1. 交付面

| 文件 | 本卡改动 |
|---|---|
| `src/data_people_pair_ext.js` | `PAIR_BONDS_EXT` 填 3 对；文件头注释改成实际三对，并列出已有 pair 防重复 |
| `docs/handoff/REPORT_N-14.md` | 本报告 |

- 不新增人物、不改人物词条；只写双人关系。
- `pairKey` 顺序已核：`baitang|qingwu`、`nvzi|peiqi`、`shen|zhao` 均为字典序。
- 未覆盖已有 7 对；`Object.assign(PAIR_BONDS, PAIR_BONDS_EXT)` 只追加。

## 2. 三对分别写了什么

### 2.1 白棠 × 青梧 `baitang|qingwu`

`tone: 'warm'` · `name: '剑与半篮药'` · `gain: 1.15` · `tick: 1`

- `note`：白棠练剑嫌青梧慢，青梧洗药嫌白棠急。去剑冢那天，一个认路，一个清草，谁也没催谁。
- `join`：白棠把剑一提：「跟得上就跟。」青梧已经把篮子挎好，走在前头带路。
- `patrol`：青梧蹲下认草，白棠把碑前的草一把把清干净。两个人各干各的，倒比说话快。
- `battle`：白棠的剑从正面压过去，青梧一捧药粉撒在侧面——这回没撒自己一手。
- `part`：白棠先下山。走出几步，回头把剑换了个肩，等她跟上来。

为什么是「两个人放一起才成立」：白棠不肯问路（原 bio 15：绕了两趟才找着），青梧不催人也不争（原 bio 0、intro「够了就好」）。一个走得太快，一个走得慢，凑一起才把脚步调匀；单写任何一个人都只是快或慢。共同事件按 S-18 §5 走「给白棠师姐扫墓」：青梧认路认草，白棠清碑前的草，不新增第四场比剑。

与既有文本的接法：`battle` 的「这回没撒自己一手」接青梧原 `combat.atk`（撒了自己一手），是同行后的手稳，不把她写成突然能打。全篇不碰白棠师姐是谁、碑上名字，也不碰 `baitang|nvzi` 的「剑冢那块碑」。

### 2.2 守剑人 × 裴七 `nvzi|peiqi`

`tone: 'awkward'` · `name: '不必还'` · `gain: 0.9` · `tick: -1`

- `note`：裴七替人送一柄旧剑上剑冢，守剑的人不收谢，也不说收下没有。他下山前三回回头，那柄剑已经插回土里。
- `join`：裴七把旧剑用布裹好，横在担子前头。她看了一眼，转身往风口走，没问他从哪儿来。
- `patrol`：上风口的路窄，裴七走前头，拿扁担把两边的草拨开。她跟在后面，一步没踩偏。
- `battle`：裴七横担一挡，她的剑从担子底下递出去——一个笨，一个快，竟接上了。
- `part`：裴七把空担子换了个肩，想说句什么，最后只拱了拱手。
- `ease`：后来他扁担上的绳结松了，她蹲下替他系紧，站起来就走。裴七没道谢——她也没等。

为什么是「两个人放一起才成立」：裴七欠人必还（原 bio 35「这回换我守」、85 铜钱；`fu|peiqi` 也为一张符算半条山道），守剑的人不收谢也不解释（原 `gift.like`「收下了，仍没看你」、`gift.ok`「放那儿」）。一个非还不可，一个不肯收，两种「还法」对不上，别扭才成立；和解不是谁说服谁，是她替他系一次绳结，他不再提还。

与既有文本的接法：裴七用扁担（原 `combat`、`invite.refuse`「担子重」），守剑人在风口（原 `intro`、`join`「把剑从土里拔出来」）。不把裴七写成剑冢弟子，不让她突然话多，也不碰 `baitang|nvzi`、`fu|peiqi`。

### 2.3 沈三 × 赵阈 `shen|zhao`

`tone: 'awkward'` · `name: '留底'` · `gain: 1.05` · `tick: -1`

- `note`：沈三被除了名，空鞘照样背着；赵阈找碑上被磨掉的名字，一个都不肯漏。两人凑到一页册子前，谁也不先提上头那两个字。
- `join`：赵阈把册子往中间挪了挪。沈三坐下，鞘横在两人中间，谁也没翻第一页。
- `patrol`：一路没人说话。走到碑前，两个人同时停住，又同时往边上让了半步。
- `battle`：赵阈抬手挡了半下，沈三横鞘磕在对面腕上——一个守，一个不拔剑。
- `part`：赵阈把册子合上。沈三站起来，鞘里的石子响了一声。
- `ease`：后来赵阈把「除名」两个字也抄进留底。沈三看见了，没让擦，只说：「抄小点。」

为什么是「两个人放一起才成立」：沈三对「名字被划掉」的处理是不问、照样背空鞘（N-09 `bioExtra` 45/70：鞘里塞石子、册子折角）；赵阈对「名字被磨掉」的处理是一个都不肯漏（原 bio 35、`lines[3]`「七个。还差一个。」）。一个不肯提，一个不肯漏，正好顶在一页册子上。和解按 S-18 §5：不是沈三重新入内门，也不是赵阈找齐第七个，而是赵阈把「除名」也抄进留底，沈三只嫌字大。

与既有文本的接法：沈三的鞘、石子取自 N-09；赵阈的册子、留底取自原 bio 85「对折的纸」与 N-10 的管事线。本对只写同行反应与一次补遗，不重述 `laozu|zhao` 的七个名字，也不动 `shenback` 的除名主场景。

## 3. 查重与冲突核对

| 检查 | 方法 | 结果 |
|---|---|---|
| 三对键是否已存在 | 对照 `PAIR_BONDS` 原 7 对 + `PAIR_BONDS_EXT` | 3 对均不在原表；合并后总数 10 |
| 两端是否在 `PEOPLE` | 运行时 `PEOPLE[a]` / `PEOPLE[b]` | 6 人全部存在（`baitang`、`qingwu`、`nvzi`、`peiqi`、`shen`、`zhao`） |
| `pairKey` 顺序 | 与 `pairKey()` 排序比对 | 3 对均为字典序，`pairDef()` 可直接取到 |
| 整句重复 | 10 对全部 `lines` + 40 人全部 `lines` 逐句比对 | 整句重复 **0** |
| 已有 pair 是否被覆盖 | `git diff` 只动 `pair_ext` | 原 7 对逐字未动 |
| 与 N-09–N-13 新文本是否两套性格 | 读 `origin/deliver/N-09`（本地分支）与 `deliver/N-10`–`N-13` 的 over 文件 | 沈三用 N-09 的石子/空鞘/折角；赵阈接 N-10 的册子与低声管事；守剑人接 N-11 的「不解释、只做」；未给任何人添新设定 |

- 卡面示例「小满×陈执事」：baseline 已有 `chen|xiao`「旧炉边」（`data_people.js:916`），按硬性「`PAIR_BONDS` 里还没有该 pair」不能重复，因此第三对改用 S-18 §5 的 `nvzi|peiqi`。
- 文件头原注释推荐 `chen|zhouyan`：周砚不是 `PEOPLE`（是 `RIVAL_ID`），与同注释「两端必须是 `PEOPLE`」冲突；已在头注释改成实际三对并列出已有 pair，未写 `chen|zhouyan`。
- 未引用任何心事 id、账本链 id 或结局旗标；不新增数值，不改 `life.js` 判定。

## 4. 自检原始输出

```
$ node --check src/data_people_pair_ext.js
（无输出，退出码 0）

$ node scripts/validate-content.mjs
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 550 · 心事 183 · 账本开头 34 · 回响链 38 · 人物 40

-- 1. 事件卡 EVENTS --
   [PASS] 550 项 · id 唯一 550 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 183 项 · id 唯一 183 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 40 项 · PEOPLE_ORDER 23 人 / NPCS 11 人 · 错误 0 · 提示 0
-- 4. 因果链 · 结构 --
   [PASS] 38 项 · 开头 34 张 / 回响 38 链 · three-act 29 · legacy-single 4 · branched 5 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 34 项 · 模拟 34 条 / 57 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 52 项 · ext 开头 26 / ext 链 26 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 1741 项 · 扫描 1741 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-ledger.mjs
PASS L15 情转手后 who=青梧 · got=qingwu want=qingwu
PASS L15b 转手不算清账 · got=0 want=0

===== 222 PASS / 0 FAIL =====

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 78，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40

$ node /tmp/n14check.mjs
PAIR_BONDS 总数 = 10 | 原有 7
baitang|qingwu | 白棠 × 青梧 | tone=warm gain=1.15 tick=1 | lines=join,patrol,battle,part | 原有无=false | pairDef=true
nvzi|peiqi | 那个女子 × 裴七 | tone=awkward gain=0.9 tick=-1 | lines=join,patrol,battle,part,ease | 原有无=false | pairDef=true
shen|zhao | 沈三 × 赵阈 | tone=awkward gain=1.05 tick=-1 | lines=join,patrol,battle,part,ease | 原有无=false | pairDef=true
整句重复 = 0
```

说明：`sim-events` 的「事件种类」在未改动基线上也会随采样在 77–80 间浮动（未播种），年均 0.80、每世 64 次稳定不变。本卡只加双人关系，不参与事件池。

## 5. 待 lead 定

1. **第三对选题**：卡面示例「小满×陈执事」与 baseline 的 `chen|xiao`（旧炉边，`data_people.js:916`）重了，按本文件硬性要求不能重复，所以第三对用 S-18 §5 的 `nvzi|peiqi`。如果 lead 要的是「小满×陈执事」的另一种写法，只能在现有 `chen|xiao` 条目上改，不在 N-14 的「扩 3 对」范围里，请 lead 定。
2. **`baitang|qingwu` 共用剑冢场景**：S-18 §5 明确推荐「给白棠师姐扫墓」作共同事件，但剑冢同时是 `baitang|nvzi`（别扭对）的场景。本对只写青梧带路、白棠清草，不写碑上的字、不写师姐是谁、不碰和解句。若 lead 担心两对在同一场景里打架，可把共同事件改成「溪边洗剑、认药」，我再出替换句。
3. **`nvzi|peiqi` 的送剑来路**：只写「替人送一柄旧剑」，没说是谁托的、也没挂到 C-17 `swordmaid` / 石大壮的旧剑链上。若 lead 要把这柄剑并入 C-17，请给一个明确出处；否则保持无名旧剑，避免抢链。
4. **数值口径**：`nvzi|peiqi` 取 S-18 建议的 `gain 0.9`，`shen|zhao` 取区间中值 `1.05`，两对 `tick` 均为 `-1`（别扭期不长亲疏）；`ease` 后系统统一按 `life.js:9653-9657` 给 `gain 1.05 / tick 0`，本卡未改代码。若 lead 要统一到 0.85/1.1 一类档位，改两个数即可。
5. **`shen|zhao` 的「留底」**：`ease` 写赵阈把「除名」抄进留底，接的是赵阈原 bio 85「对折的纸」。如果 lead 认为「留底」应是另一本册子（而非那张纸），我把 `ease` 的「留底」改成「册子后头」即可，其余不动。
6. **不加 `bioExtra`**：本卡只写 `PAIR_BONDS_EXT`，`validate-content` 保持基线 WARN 2，不需要 N-09–N-13 那条「5 段硬规则」放行。

## 6. 提交

- 分支：`deliver/N-14`（`git switch -c deliver/N-14 origin/main`，base `432bc85`）
- commit：见 `deliver/N-14` 分支 HEAD（本报告随该 commit 一并提交，SHA 见交付回执）
- 改动：`src/data_people_pair_ext.js`、`docs/handoff/REPORT_N-14.md`
- 只推 `deliver/N-14`，不推 `main`、不 force。
