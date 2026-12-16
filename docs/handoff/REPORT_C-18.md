# REPORT_C-18 · 内门掌事红姑 steward 三幕链（差事 / 人情 / 内门）

- 卡：C-18 ｜ 轨：C（账本链） ｜ 提交：`deliver/C-18`（内容提交 `061b9ec`）
- 交付文件：`src/data_ledger_ext18.js`（1 条链 = 开头 1 张 + 回响 2 张；开头 3 选项、回响 3/3 选项；正文 1,469 汉字；`res` 42–46 字）
- 报告：`docs/handoff/REPORT_C-18.md`（本文件）

## 完成内容（逐条对卡面）

- 写 `src/data_ledger_ext18.js`，链名 `roomkey`，`who:'steward'`、`name:'红姑'`，场景 `plaza` 为主、`gate` 兜底，年龄窗口 20–44。
- 人物键核对：`PEOPLE.steward` 在 main 上已有（`src/data_people_ext2.js:115`，`a_05.png`，名「红姑」/内门掌事），因此**全程用真 id `steward`**，未用称谓占位，也没有新加人物。
- 开头卡「差事」`lg_roomkey_open`：`once:true / sig:true`，3 选项。
  - 选项 1「先把渗水的那间修好，再开门让人挑（−1 年）」：记账，`kind:'pact'`、`due +6`，代价是贴一年工夫和半盆灰浆。
  - 选项 2「先问一句：渗水那间给谁」：不按她「先来看房的先挑」的规矩来，仍记账，`kind:'pact'`、`due +6`；她不给答案，让你自己定。悟 +1。
  - 选项 3「把钥匙还回去，说分房不归我管」：拒绝，亲疏 −7、`log omen`，链不开；代价是开春你被排进西厢东头那间（后墙渗水的那间）。
- 第一幕回响「人情」：3 选项。房册上「柏」写成「伯」，住的人要下山考外门差事，来求改这一笔。
  - 「不动册子，带他去户籍房开证明」：`ledgerSettle + next(stage:1)`，亲疏 +11、功德 +8。
  - 「把『伯』描成『柏』，再去补一道备案（−2 灵石）」：`ledgerSettle + next(stage:1)`，亲疏 +8、功德 +6；两块灵石是他没带够、你先垫的。
  - 「把册子合上，说等秋天他自己去说」：不 settle，`due +3`、`shown=-99`，账继续挂着；亲疏 −4。
- 第二幕回响「内门」：内门换锁、旧腰牌作废，红姑要交房册，末页得画押。3 选项全部 `ledgerSettle`、均不 `next`：
  - 「一行一行核完，替她在末页画押」：亲疏 +16、功德 +10。
  - 「把笔递还给她，让她自己画」：亲疏 +10、功德 +6。
  - 「那串铜钥匙揣进袖子，说先不交」：亲疏 −5、`log evil`（业 +1，走 `log` 自带的那一下）、`ledgerSettle(..., 'refused')`，按账本 2.0 的「推掉」口径落 `ledgerLost`，问心 −2%。
- 数值均在卡面区间：好感 +8~16 / −4~−7、功德 +6~10、灵石 −2、悟 +1、耗时 −1 年；`log` 只用 `deed / bond / omen / evil`；两条记账都带 `note`、`who`、`name`、`amount:1`（1–12 内）。

### 链一览

| chain | 人物 | 开头卡 id | 场景/年龄 | 账 kind/due | 两幕回响 | 选项数 |
|---|---|---|---|---|---|---|
| roomkey | 红姑 `steward` | `lg_roomkey_open` | `plaza,gate` / 20–44 | `pact` / +6 | 人情 → 内门 | 3 / 3 / 3 |

三幕各干什么：开头把西厢三间空屋和钥匙交到你手上；第一幕房册上一个错字被人拿来求你；第二幕内门换锁，这本册子要交上去，末页那一笔算谁的。

### 与既有内容的错开（读过的文件 / grep）

- 读过 `src/data_ledger_ext16.js`（`baishi` 拜师/传位/试心）与 `src/data_ledger_ext17.js`（`oldblade` 旧剑/守冢/拔剑），本卡照这两条的三幕结构与数值口径写。
- 读过 `src/data_people_ext2.js` 的 `steward` 词条与 `docs/lore/new-people-2.md` §2.8：她管月俸、住处、门禁，账记在脑子里不翻册子，只「按月算账」，不写她收贿、不写她判人。本链里她只交册、只报数，判与不判都由主角做。
- grep 过 `红姑`：除人物词条与本卡外，`src/` 里没有别处写过她，不存在抢桥段。
- grep 过 `月俸 / 门禁 / 冒领`：`月俸` 只在 `life.js` 系统里（五年一领）和 `data_origin.js` 一句；`门禁` 只出现在 `steward` 词条；`冒领` 只在她的 `bio`。本链不碰月俸发放逻辑，只写住处与房册。
- grep 过 `炭`：多项旧内容在用（`ext11` 炉册、`ext15` 拉炭车等），本链改用「灰浆 / 窗纸 / 房册 / 铜钥匙 / 腰牌」，不写炭。
- 注意到旧事件 `a2e4_plaza_errand_board`（`data_events_ext4.js:751`「两行字糊了」，差事榜认扫塔/掏沟，管事，17–24 岁）。链名最初取 `errand`，为避免与这个事件 id 的 `errand` 撞出歧义，改成 `roomkey`；桥段本身（分房 vs 认差事）也不重复。

## 条数统计 / 自检输出（原始输出尾部）

- `node --check src/data_ledger_ext18.js`：

```
（无输出，退出码 0）
```

- `node scripts/validate-content.mjs`：

```
事件 551 · 心事 183 · 账本开头 35 · 回响链 39 · 人物 40

-- 4. 因果链 · 结构 --
   [PASS] 39 项 · 开头 35 张 / 回响 39 链 · three-act 30 · legacy-single 4 · branched 5 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 35 项 · 模拟 35 条 / 59 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 54 项 · ext 开头 27 / ext 链 27 · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）

-- 因果链一览 --
   roomkey    新格式  回响 2 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
```

两条 WARN 均为 baseline 既有（`丹房起火` 标题重复、`med` 第一幕只有 1 个 `next`），与本卡无关。数字对比：main（`432bc85`）为 `事件 550 · 账本开头 34 · 回响链 38`，本卡后 `事件 551 · 账本开头 35 · 回响链 39`（新开头卡也会进 `EVENTS` 的账本卡池，所以事件数跟着 +1）。

- `node scripts/test-ledger.mjs`：

```
PASS L15 情转手后 who=青梧 · got=qingwu want=qingwu
PASS L15b 转手不算清账 · got=0 want=0

===== 222 PASS / 0 FAIL =====
```

- `node scripts/sim-events.mjs 40`：

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 78，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

`sim-events` 的「事件种类」每次跑会在 77–79 之间浮动（抽样随机），单世卡数稳定在 64。

## 与谁有依赖 / 待 lead 定事项

- **链名**：`roomkey` 是我按内容取的，避开 `errand`（旧事件 `a2e4_plaza_errand_board` 在用这个词）。若 S-18 或 lead 另有命名口径（例如统一成 `steward_roomkey`），要改就得动 `lg_<chain>_open` 的格式约束（`validate-content.mjs:662` 只认 `lg_[a-z0-9]+_open`，chain 段不能带下划线），待 lead 定。
- **第三幕「留钥匙」的落账方式**：用的是 `ledgerSettle(s, e.id, 'refused')`，会进 `ledgerLost` 并按「推掉」算问心 −2%。如果 lead 想把它和「推掉」分开（比如记一个 `kept`），那要改 `life.js` 的 `ledgerMood` 统计口径——属于代码侧，本卡没碰。
- **物件回收**：房册/铜钥匙/旧腰牌目前只在链里出现，没接任何 flag，也没往主线、心事、结局里挂。要不要在 **S-18 关系网** 或后续主线里回收这本房册，待 lead 定。
- 本链与 `steward` 词条「85 岁拆木珠」没有交集（第二幕她还在任上，木珠仍在腕上），若 lead 想把第二幕挪到 80 岁以后，`ageMin/ageMax` 与「交册」的说法要一起改。

## 已知不足 / 下一步

- 第二幕她问「这间，如今记在谁名下」，选项 1 用「把东头那一行的名字念给她听」应了这一问；选项 2（递笔还她）、选项 3（揣走钥匙）都没正面答，这是有意的——一个是把话交回给她，一个是不答。若 lead 觉得悬空，可以在选项 2 的 `res` 里补半句。
- 「姓柏的」只是一个过场角色，只出现在第一幕，没有进 `PEOPLE`/`NPCS`，正文用姓称呼，不新增人物。
- 回响卡没写 `scene` 字段，沿用开头账的 `scene:'plaza'`（`ledgerAdd` 已写入），到期在广场弹出；若 lead 希望「内门」一幕必须在 `gate` 触发，要改 `ledgerAdd` 的 scene，那会牵动「场景不对就等两年」的规则，本卡没动。
- 本卡只改 `src/data_ledger_ext18.js` 与本报告；未动 `life.js`/`scenes.js`、未动其它 ext 文件，未跑 build/vite/release-check/publish，未推 `main`，未 force push。

---

（分支 `deliver/C-18`，前置于 `432bc85`；内容提交 `061b9ec`，报告提交见分支头。本环境无推送凭据，`git push origin HEAD:deliver/C-18` 报 `could not read Username for 'https://github.com'`，故另交 `C-18.bundle`（ref `refs/heads/deliver/C-18`）与完整文件两份。）
