# REPORT_N-09 · 旧人深化 3 人（小满 / 沈三 / 绛衣）

> 轨道 N · W4 N-09 · 分支 `deliver/N-09`（base `origin/main` = `432bc85`）
> 只改 `src/data_people_over.js`；`data_people.js`、`life.js`、`scenes.js`、其它 over/ext 文件、`dist/`、发布脚本均未碰。

## 0. 结论

`PEOPLE_OVER` 从空对象填成 3 人：每人 `bioExtra` 2 段（at 45 / 70）、`lines` 只给 2/3/4 三档、再各加 1 处深化（小满 `invite`，沈三 `combat`，绛衣 `combat`）。`node --check` 过；`validate-content` 人物段 PASS、**ERROR 0**；`test-ledger` 222 PASS；`sim-events 40` 与基线同为年均 0.80 / 64 次。

**一处必须先说清：`WARN` 是 8 不是 2。** 基线 2 条旧账未动，多出的 6 条全部来自 `validate-content.mjs` 第 268 / 271 行的硬规则「`bio` 必须恰好 5 段、`at` 必须正好 0/15/35/60/85」。`bioExtra` 的定义就是往 `bio` 后面追加段落，追加后 `bio` 必然是 7 段，3 个人 × 2 条 = 6 条 WARN。这属校验器规则与卡面「`bioExtra` 2 段」的结构冲突，按「只写本卡文件」的边界，我没有改校验器，留给 lead 一句话放行（见 §5.1）。

## 1. 交付面

| 文件 | 本卡改动 |
|---|---|
| `src/data_people_over.js` | `PEOPLE_OVER` 填 3 人（`xiao` / `shen` / `jiangyi`），只有 `bioExtra` / `lines` / `invite` / `combat` 四类字段 |
| `docs/handoff/REPORT_N-09.md` | 本报告 |

- 不新增人物、不新增 id，`PEOPLE` 仍 40 人、`PEOPLE_ORDER` 仍 23 人。
- 未改 `name/title/role/scene/art/intro/meet/traits/like/hate/gift/join/dsl`；`like`/`hate` 未动，也就不涉及物品 key。
- `lines` 只给 2/3/4 三档，0/1 档在合并后仍是原句（见 §2 核对）。合并后三人 `lines` 键仍为 `01234`，无多余档位。
- `combat` 只重写 `atk/win/cover` 文案，`role` 与 `power` 沿用原值（小满不改 combat；沈三 8、绛衣 9），不碰数值平衡。

## 2. 每人补了什么

### 2.1 小满 `xiao`

`bioExtra`（合并后 bio 顺序 0/15/35/**45**/60/**70**/85）：

- `45`：她在药圃木牌背面用炭记了几行：哪家的老人夜里咳，哪一垄该换土。字还是歪的，别人看不懂，她一看就知道是哪天写的。
- `70`：后来丹房给她派了两个更小的药童。她不先教认药，把人带进林子走一遍，走到雾起来，叫他们自己找回路。有个孩子哭了，她蹲下来陪着，等哭声停了才起身。

`lines`（首句即全句）：

- `2`：「师兄，药名我写手心里了。攥一路，字都花了。」
- `3`：「我一个人上过山了。半路歇了三回，你别笑——反正我上去了。」
- `4`：她先把矮凳往你这边挪了挪，才想起倒水；水是凉的，她又要去热，被你按住了。

`invite`（`need` 仍 35，只换 accept / refuse）：

- `accept`：「我去跟师姐说一声，就说采药。等我拿筐。」
- `refuse`：「我得看着筐。你要是不急……就等我一会儿。」

避开的东西：不写药圃对账（`mx_xiao_ledger` 七株）、不写分老根（`mx_xiao_share`）、不写「采满一筐」（原 bio 60）、不写「最矮的草」（原 bio 85）。45 段走「记得人」的落实（谁家老人咳），70 段走「能独立担事」的落实（带更小的药童），与原 bio「手笨 / 要强 / 笑点低」同一路。

### 2.2 沈三 `shen`

`bioExtra`（0/15/35/**45**/60/**70**/85）：

- `45`：剑没了以后他照样背着鞘。鞘口塞着半幅旧布，走路没有声音；他嫌太静，又往里头丢了一颗石子。
- `70`：册子上那两个字，他没让人擦，也没拿去问。那一页被他折了个角，折痕磨得发白，翻册子的人一翻就到。

`lines`：

- `2`：「坐。鞘里有颗石子，走一路响一路，烦。」
- `3`：「名字划了，人还在。你别替我可惜，可惜不值钱。」
- `4`：他拍了拍身边那块石头，把鞘横到膝上；石子滚了一下，他没去管。

`combat`（role `攻` / power `8` 未变）：

- `atk`：沈三没拔剑，横着鞘磕在对方腕上，闷响一声
- `win`：「看见没？鞘比剑好使。」他把鞘往肩上一搁。
- `cover`：他把你往石栏后一按，自己横在前面，鞘握得比剑还稳

避开的东西：不重复筑基那天没摆酒（原 bio 60）、不重复内门来信画小剑（原 bio 85）、不重写「闭关没人听」（原 bio 35）。45 段接 `mx_shen_sheath`（剑没了、鞘还背着、要布堵鞘口），70 段接 `mx_shen_roll`（内门册子上名字后添两个字），但只写「他没让人擦、也没去问」，不给除名定性、不写他下山。

### 2.3 绛衣 `jiangyi`

`bioExtra`（0/15/35/**45**/60/**70**/85）：

- `45`：丑玉嵌进石头那天她回来得晚。第二天袖口上一层石粉，问她去了哪儿，她说走错了路。
- `70`：门封死以后她还在附近。有人问等什么，她说等风从缝里出来。风真出来了，她又不进去，只说还没到时候。

`lines`：

- `2`：「石头凉。坐半边。」
- `3`：「你问的那件旧物，我认得。它上一任主人怎么死的，你也想听？」
- `4`：她伸手把你衣领上的一根线头拈掉，才开口：「那半块玉，我留着了。」

`combat`（role `援` / power `9` 未变）：

- `atk`：绛衣看了一眼对面腰上挂的东西，说了句什么，那边的手就慢了
- `win`：「他手上那件，是抢的。」说完她就不说了。
- `cover`：她拽着你袖口往后一带，正好避开；自己半个肩露在外头

避开的东西：不重复「原先在谁手上，我早知道」（原 bio 60）、不重复「成对的东西不该只剩一半」（原 bio 35）、不重复「两块玉都放进你手里」（原 bio 85）。45 段接 `mx3_jiangyi_balance`（丑玉嵌进封门石缝、玉归石头）；70 段接 `jiangyi_seal` / `mx_jiangyi_return` 那扇封死的门与门缝里的风。台词 3/4 仍是她「认旧物」的本行，没有把她写成解释型旁白。

### 2.4 三人语气区分（自检口径）

- 小满是短句 + 结巴 + 师兄 + 手边动作（攥、挪凳子、端凉水），情绪落在「怕被笑」上。
- 沈三全是省字和干巴巴的自嘲，不解释、不诉苦，靠「石子 / 折角」两个实物带情绪。
- 绛衣专给人留半句，用问句和「你想听？」把人架住，动作用「拈线头」这种不请自来的近。

## 3. 引用与冲突核对

| 类型 | 引用 | 仓库落点 | 结果 |
|---|---|---|---|
| 心事 | `mx_shen_sheath`（空鞘 / 布堵鞘口） | `src/data_mind_ext.js` 324 | 存在，45 段据此 |
| 心事 | `mx_shen_roll`（名册上除名两字） | `src/data_mind_ext.js` 339 | 存在，70 段据此 |
| 心事 | `mx3_jiangyi_balance`（丑玉嵌回石缝） | `src/data_mind_ext3.js` 172 | 存在，45 段据此 |
| 心事 | `mx_jiangyi_return`（封门前要回丑玉） | `src/data_mind_ext.js` 290 | 存在 |
| 心事 | `xiao_name`（药圃挂牌、不会写） | `src/data_mind.js` 446 | 存在，45 段「木牌背面」据此 |
| 账本 | `sweep`（小满扫阶 / 落叶） | `src/data_ledger_ext3.js` 96 | 存在，未复述 |
| 账本 | `shenquit`（沈三划名要作保） | `src/data_ledger_ext2.js` 53 | 存在，`lines[3]` 只说「名字划了，人还在」 |
| 账本 | `qizhi`（空了一截的袖子） | `src/data_ledger_ext5.js` 55 | 存在；本卡**没有**写断袖，避免绑定该分支 |
| 双人 | `chen|xiao`、`qingwu|xiao`、`baitang|shen`、`chen|jiangyi` | `data_people.js` `PAIR_BONDS` | 4 对均未改动，台词未与之抢同一场景 |

- 跨人物查重：三人新增 `lines` 9 句 + `bioExtra` 6 段，与其余 37 人全部 `lines` / `bio` 逐字比对，**0 重复**（临时脚本 `/tmp/n09check2.mjs`，未入库）。
- 与本人原文查重：三人新 `lines` 与原 2/3/4 档无整句重合；`bioExtra` 六段与本人原 5 段无整句重合。
- 合并后实测：`xiao/shen/jiangyi` 均 `bio` 7 段（at 0/15/35/45/60/70/85）、`lines` 键 `01234`，`lines[0]`、`lines[1]` 仍是原句。

## 4. 自检原始输出

```
$ node --check src/data_people_over.js
（无输出，退出码 0）

$ node scripts/validate-content.mjs
事件 550 · 心事 183 · 账本开头 34 · 回响链 38 · 人物 40

-- 1. 事件卡 EVENTS --
   [PASS] 550 项 · id 唯一 550 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 183 项 · id 唯一 183 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 40 项 · PEOPLE_ORDER 23 人 / NPCS 11 人 · 错误 0 · 提示 6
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
   [WARN] PEOPLE:shen — bio 应为 5 段（现 7 段）
   [WARN] PEOPLE:shen — bio.at 应为 0/15/35/60/85（现 0/15/35/45/60/70/85）
   [WARN] PEOPLE:xiao — bio 应为 5 段（现 7 段）
   [WARN] PEOPLE:xiao — bio.at 应为 0/15/35/60/85（现 0/15/35/45/60/70/85）
   [WARN] PEOPLE:jiangyi — bio 应为 5 段（现 7 段）
   [WARN] PEOPLE:jiangyi — bio.at 应为 0/15/35/60/85（现 0/15/35/45/60/70/85）
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 8
全绿：内容校验通过（退出码 0）

$ node scripts/test-ledger.mjs
PASS L15 情转手后 who=青梧 · got=qingwu want=qingwu
PASS L15b 转手不算清账 · got=0 want=0

===== 222 PASS / 0 FAIL =====

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 78，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40

$ node /tmp/n09check2.mjs
跨人物重复 = 0
xiao | bio 7 | lines 01234
shen | bio 7 | lines 01234
jiangyi | bio 7 | lines 01234
```

说明：
- `WARN` 里前 2 条是 main 上的旧账（`丹房起火` 重名、`med` 第一幕选项数），与本卡无关；后 6 条见 §5.1。
- `sim-events` 的「事件种类」在未改动的基线上也测到 77 / 78 / 79 / 80 几个值（随机采样，未播种），年均 0.80、每世 64 次稳定不变。本卡只改人物台词文本，不参与事件池。

## 5. 待 lead 定

1. **`bioExtra` 与人物校验规则冲突（主要一条）**：`scripts/validate-content.mjs` 第 268 行要求 `bio.length === 5`、第 271 行要求 `at` 严格为 `0/15/35/60/85`，而 `bioExtra` 的定义就是追加，N-10..N-13 五张卡会同样各撞 6 条 WARN。建议 lead 改一处（我没有权限改）：
   - 268 行：`p.bio.length < 5` 时 WARN，5–7 段放行；
   - 271 行：改为「必须包含 0/15/35/60/85 五档，且 `at` 严格递增」，追加段不判错。
   改完本卡可直接到「ERROR 0 · WARN 2」。若 lead 选择维持现状，本卡交付即按 WARN 8 验收。
2. **`bioExtra` 的 `at` 口径**：`docs/lore/cast-and-chains-w4.md` §6.1 写「建议使用 45、70 岁等新年龄」，但 `data_people.js` 的 `bio.at` 实际是亲疏阈值（`FAVOR_TIERS` 0/15/35/60/85），不是角色年龄。本卡按亲疏阈值取 45 / 70（落在 35–60、60–85 之间），不按年龄理解。若 lead 原意是年龄，需要另立字段，本卡两段文本不用改。
3. **小满的人称**：人物词条与全部心事用「她」（`小姑娘`、`她自己采的一筐`），但 `lg_save_open`、`save` 两幕回响（`小满来还命`、`小满送来一炉丹`）通篇用「他」。本卡随人物词条用「她」。这个不一致不在我的文件范围，建议 lead 统一后一次性替换（C/E 轨的链正文）。
4. **沈三 70 段的「那两个字」**：沿用 `mx_shen_roll` 的「除名」事实，但刻意不写死「除的什么名、他后来有没有回内门」，因为原 bio 85 写的是「内门规矩多，他还是隔一阵捎一封信来」。若 lead 要明确他最终是否在册，这句需要跟着改。
5. **绛衣 70 段的门**：写的是「门封死以后」，对应 `jiangyi_seal` / `mx_jiangyi_return` 的封门；如果主线里门还会重开（`q2_*` 的秘境后续），这句「还没到时候」可以留作伏笔，也可以删掉后半句退回纯旁白。
6. **`combat.power` 未动**：沈三 8、绛衣 9 沿用原值，只改文案。若 A 轨数值审计要调，属另一张卡。

## 6. 提交

- 分支：`deliver/N-09`（`git switch -C deliver/N-09 origin/main`，base `432bc85`）
- 改动：`src/data_people_over.js`、`docs/handoff/REPORT_N-09.md`
- 只推 `deliver/N-09`，不推 `main`、不 force。
