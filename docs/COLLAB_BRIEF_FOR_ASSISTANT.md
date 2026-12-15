# 《灵墟》协作说明书 · 给内容协作者（助手）

> 版本：2026-12-15 · 维护者：lead（主程/主策，同一项目）
> 你是「内容协作者」：和 lead 并行工作，把《灵墟》推到**发售级**。先读完本文件，再动第一个任务。
> 一句话分工：**lead 管代码/系统/构建/发布/验收；你管内容生产（新因果链、事件卡、人物文本、结局/三问等）与独立审计。产出写进约定文件，lead 验收合并后上线。**

---

## 0. 30 秒版（先看这段）

- 项目：**《灵墟》**，中式修仙叙事游戏（"一世的账本"：寿元/因果账/命簿/渡劫三问/多世轮回）。已上线：<https://xiuxian1-a10.pages.dev/>（主游戏 `/scenes`；全景 `/panorama`；后山秘境 `/shijing`；风回原 `/petal2d` 已冻结不做）。
- 本地仓库：`C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu`（Windows；`src/` 是源码，`docs/` 是设计与评审，`dist/` 与根目录 `*.js` 是构建产物）。
- 当前阶段：**游戏主体长期迭代**（不做风回原/不重做 3D）。目标：内容量、玩法深度、首小时体验、UI/文案质量全面上一个台阶，**发售级**。依据：`docs/release-grade-deep-dive.md`（现状差距与 90 天路线）、`GAME_RELEASE_OPTIMIZATION.md`（优化手册+硬约束）、`docs/13-game-design.md`。
- 你**只写**：`src/data_ledger_ext.js`、`docs/handoff/ASSISTANT_REPORT_*.md`（后续任务会给你新的 `*_ext.js` 文件，以任务板为准）。**其它文件一律先问/等 lead 指定。**
- 你**不做**：改代码系统、改共享数据文件、跑 `publish.sh`、`git push`、动 `dist/`/根目录 bundle/`assets/`/`docs/review/`、提交任何 key/token。
- 协作方式：共享本机工作区（首选）→ 直接写上面的文件即可，**不用 commit**（lead 验收后统一提交）；若你是独立工作区/只能连 GitHub，见 §4。
- 第一个任务：`docs/handoff/TASKS.md` 的 **T-01** —— 两条「记忆点因果链」：**守剑人（`nvzi`）** 与 **守台老人（`laozu`）**，写进 `src/data_ledger_ext.js`。详见 §5。

---

## 1. 这个项目现在是什么样

- **核心循环**：一局「一世」= 从 16 岁到寿元尽（或渡劫/大限），每年在舆图/全景上选去处 → 触发事件卡 → 做选择 → 记进**因果账**（欠/恩/仇/约）→ 到期回响 → 若干世之后账本、因果、命簿、图鉴、渡劫三问一起结算。多世轮回，但**每一世的选择都留痕**。
- **入口与页面**：标题页 `index.html` → 入场/全景 `panorama.html` → 主游戏 `scenes.html`（2.5D 账本页：舆图+全景+事件卡+命簿/人物/储物袋/本事/因果/心事/图鉴/神功/宗门/斗法/后山秘境五景 `shijing.html`/风回原 `petal2d.html`/剑狱 `dungeon.html`）。
- **数据文件**（都在 `src/`，CRLF 历史文件，请用 `read` 工具或 `Get-Content -Encoding utf8` 读；不要用默认编码读中文）：
  - `data_ledger.js`（56KB）：因果账：`LEDGER_OPENERS`（开头卡）+ `LEDGER_RETURNS`（回响卡，按 chain 分组）。**你写的新链放 `data_ledger_ext.js`。**
  - `data_people.js`：人物（28 位 + 熟人），`nvzi`=那个女子·守剑人、`laozu`=守台老人。
  - `data_mind.js`：心事 54 条；`data_early/mid/act2/chain/chain2/...`：各类事件卡；`data_way/dan/runes/arts/items/...`：三途与物品；`data_chapters.js`：主线四章。
  - 逻辑：`life.js`（约 9.5K 行）、`scenes.js`（约 1.1MB 的 2.5D 主游戏）、`pano.js`（全景）、`shijing.js`（后山秘境）、`craft.js`/`arts.js`/`items.js`/`observe.js` 等。**这些不要动。**
- **上线状态**：发布走 `scripts/publish.sh`（lead 专用）：构建 → 发布仓库 `Hangee-AI/xiuxian-little-game-` → Cloudflare Pages。源码仓库（私有）`Hangee-AI/xiuxian-src`，当前工作分支本地 `slim3`。**发布仓库只有构建产物，没有 `src/`，不要把它当代码库改。**
- 当前基线（2026-12-15 中午，已上线）：`裴七「替他守一夜」`三幕因果链 + 命簿多账显示（`memory-debts`）；线上发布 commit `4edc868`；源码 `slim3` 提交 `2822184`。本文件与 `data_ledger_ext.js` 接线是其后新增。

---

## 2. 为什么现在需要你：差距在哪

来自 `docs/release-grade-deep-dive.md`（现状：Demo 8/10，商业 3/10）：

| 维度 | 现在 | 发售级门槛 |
|---|---|---|
| 玩家可见文本 | ≈10–11 万字 | 20–40 万字 |
| 单世内容 | 31 卡 / ≈4,000 字 / 20–30 分钟 | 45–60 卡 / 40–60 分钟 |
| 首轮通关 | ≈1 小时 | 5–10 小时 |
| 主线 | 18 节点 | 45–60 节点 |
| 因果链（记忆点） | 2 条（陈执事、裴七） | 9–12 条（至少再做 4 个固定人物） |
| 事件池 | 269 张 | 450–550 张 |
| 心事 | 54 条 | 90 条 |
| 结局 | 8 类 | 10–12 |

**你的工作是直接把这两列之间的差距填上**——最稀缺的是「有记忆点的内容」：具体、克制、有代价、能让人记住并愿意讲给朋友听。数量要涨，但**每一条都要过质量门槛**（见 §6）。

lead 同时在做的：账本系统升级（可操作的账、三问读真账、代价互斥、首小时节奏、事件预算、结局分化、HUD/引导等）与所有代码/构建/发布。

---

## 3. 分工与文件边界

### 你负责（Owner）
| 范围 | 文件 | 说明 |
|---|---|---|
| 因果链内容 | `src/data_ledger_ext.js` | **当前唯一可写源码文件**；lead 已接线进 `life.js`，写入即生效（新文件；LF 可以；UTF-8 无 BOM） |
| 任务报告 | `docs/handoff/ASSISTANT_REPORT_<NN>.md` | 每轮一份；报告含自检原始输出（见 §8） |
| 临时脚本 | `%TEMP%\assistant-*.mjs` | 自检用，**不要提交/不要放进仓库** |
| 后续任务 | 由 lead 在 `docs/handoff/TASKS.md` 指定 | 如新 `*_ext.js`、`docs/audits/assistant_*.md` 等 |

### lead 负责（不要动）
`src/life.js`、`src/scenes.js`、`src/pano.js`、`src/shijing.js`、`src/data_ledger.js`、`src/data_*.js`（除任务指定的 ext 文件）、`src/index*`、`page` 级 html/css、`scripts/**`、`dist/**`、根目录 `*.js`（构建产物）与 `*.html`、`assets/**`、`public/**`、`docs/review/**`（截图，~80MB，别翻）、`docs/screens/**`、`.publish-token`、`.publish-tree/`。

### 红线（任何一条都不行）
1. 不跑 `scripts/publish.sh`、不 `git push`、不 `git reset/checkout/stash`、不 `git add -A`、不删改别人的未提交改动。
2. 不改未授权文件；不重命名/删除已有 id、chain、人物 key；不新增 NPC / 新道具 key / 新系统字段。
3. 不引入未定义的系统/道具/术语；不把 token/key/密码写进任何文件或报告。
4. 不写现代词、网络语、外文、meta 梗；不写「命运齿轮/这一刻/仿佛在说」这类 AI 腔。
5. 不虚构自检结果；不把没跑过的命令写成跑过；不连续追问用户——任务要求不明确时，按常理做一版，把不确定项写进报告的「待 lead 定」。
6. 不在仓库里留临时文件/调试脚本；`%TEMP%` 里用完即弃。

---

## 4. 协作方式（先选一种）

**方式 A（首选）：共享本机工作区。** 你的工作目录/关联仓库指向 `C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu`。直接读文件、改上面「你负责」的文件、把报告写进 `docs/handoff/`。**不用 commit**；lead 会看到改动、验收、构建、提交、上线。改完给用户发一句「T-01 已交，报告在 docs/handoff/ASSISTANT_REPORT_01.md」，用户转告 lead 即可。

**方式 B：GitHub 源码库。** 关联 `Hangee-AI/xiuxian-src`（私有；不是发布库 `xiuxian-little-game-`）。最新代码在 `slim3` 分支（lead 本地已含最新；若远端缺，请用户让 lead 先推）。clone `slim3` → `git checkout -b assistant/<topic>` → 只改你负责的文件 → commit（`content(ledger): ...`）→ push 该分支 → 把分支名与报告发给用户/lead；lead 合并、验收、上线。不要在 `slim3`/`main` 上直接提交。

**方式 C：只能对话（没有文件/终端工具）。** 也能干：让用户在 AgentTeam 里把 `src/data_ledger.js`、`src/data_people.js`、`src/data_mind.js` 相关段落和本文件贴给你/或上传；你按 §5 直接产出**完整可落盘的 `src/data_ledger_ext.js` 文本 + 报告文本**，用户转交 lead 落盘。你仍要做逻辑上的人工自检，并在报告里注明「未实际运行」。

**沟通节奏**：主通道是 `docs/handoff/`（你写报告，lead 写任务/回执 `docs/handoff/LEAD_NOTES.md`）；用户是信使。每条链/每批内容做完就交一版，不等「全做完再给」——**先交 1 条给 lead 看方向**，通过后按同一手感放量。lead 验收结果会写在 `docs/handoff/LEAD_NOTES.md`，下轮开工前先看它。

---

## 5. 第一个任务：T-01「记忆点因果链」×2

> 先读（按顺序，30–45 分钟）：① 本文件；② `GAME_RELEASE_OPTIMIZATION.md` §3.2.6（L137–142，两个已做范例的标准）；③ `src/data_ledger.js` 的 `lg_night_open`（约 L132–171）与 `night` 回响（约 L495–562），再看 `lg_med_open`/`med`；④ `src/data_people.js` 里 `nvzi` 与 `laozu` 两条词条；⑤ `src/data_mind.js` 里搜索 `nvzi`、`laozu` 的所有心事（避免撞桥段）；⑥ `docs/naming-consistency.md`（守剑人 vs 守门人等旧坑）；⑦ `docs/release-grade-deep-dive.md` §6.2 生产方法与质量清单（L303–307）。
> 已有 chain（不要重名）：`lend`(沈三)、`med`(陈执事)、`night`(裴七)、`save`(小满)、`grudge`(裴七)、`swordlend`(白棠)、`herbhelp`(青梧)、`jiangdan`(绛衣)、`coal`、`rub`、`boy`、`tea`。

### 写什么
在 `src/data_ledger_ext.js` 写两条**新链**（结构照搬 `night`）：

1. **守剑人 · `nvzi`（剑冢）**：主题方向自定，但必须抓住「剑冢守剑人」的气质（她守的是什么、她为什么一直在、什么让她破例）。建议链名 `swordkeep` 或你自拟（小写字母）。
2. **守台老人 · `laozu`（渡劫台）**：主题方向自定（守台一辈子、看过太多人上去没下来、一碗茶/一盏灯/一句问话/替人记名字……）。建议链名 `taikeep` 或自拟。

每条链必须包含**三幕**：开头卡 + 两次回响（第一幕回响→挂第二笔账；第二幕→清账收束）。

### 硬性要求
- **开头卡**（`LEDGER_OPENERS_EXT` 里一项）：
  - `id: 'lg_<chain>_open'`、`once: true`、`sig: true`（与范例一致）；`scenes` 选 2–3 个（`nvzi`→含 `sword`，可加 `map`/`forest`；`laozu`→含 `tribulation`，可加 `map`）；`ageMin: 20, ageMax: 60`；`title` ≤ 8 字；`body` 2–4 句、约 70–120 字。
  - `opts` 恰好 3 个：至少一个有真实代价（`spend(s, 1)` 寿元−1 年 / 灵石 / 时间 / 好感−），至少一个「不按对方期待来」（拒绝/绕开/换一种帮法），**拒绝也要有代价**（好感−、失机会、留个记性，写进 `log(s,'omen',...)`）；`ledger: 1` 标在会记账的选项上；只有「会记账」的选项里 `ledgerAdd(...)`。
  - 记账：`ledgerAdd(s, { id: 'lg_<chain>_<who>', chain:'<chain>', kind:'favor'|'debt'|'pact', who:'nvzi'|'laozu', name:'那个女子'|'守台老人', amount:1, due: y(s)+6~10, scene:'<触发场景>', note:'<一句账名，像人话>' })`。
- **回响**（`LEDGER_RETURNS_EXT['<chain>']` 数组，2 项）：
  - 第一幕：`title`（≤8 字）、`body: (s,e)=>...`（约 60–100 字）、3 个 `opts`；每个 opt 有 `res` 与 `fx`；**至少 2 个选项**是「会让第二笔账挂上」的（`ledgerSettle(s, e.id); next(s, e, { kind:'favor', amount:2, years:10, note:'...', stage:1 });`），1 个可以是「让他/她再欠着 / 换别的还法」分岔（`e.due = y(s)+5; e.shown = -99;`，或另一种不经过 `next` 的写法，但须保证第二幕仍能来）。
  - 第二幕：`title`、`body`、至少 2 个 `opts`，每项都 `ledgerSettle(s, e.id)` 收束，**不再 `next`**；可给一件实物/一句旧话/一个轻量数值（寿元上限 `addSpanYears(s,1)` 很少用，谨慎；功德/好感/2–4 灵石/旧物）。
  - 第二幕的选项收益要有记忆点（例如还一件旧物、留一个字、一个以后再也见不到的人），不要「收下/不收」两连。
- **数值区间（与现有链对齐，别通胀）**：好感 +8~+18 / −5~−6；功德 +6~+12；寿元上限 +1（极少数）；灵石 ±2~4；`log` 用 `'deed'|'omen'|'bond'|'grudge'` 四类，第三参数传 `who` id。
- **文本质量（逐条过）**：具体名词/动作/物件 > 形容词；每张卡至少 1 个「只有灵墟才有」的细节；不写「仿佛/像是/仿佛在说/这一刻/命运/齿轮」；不解释情绪，让动作说话；短句；结尾留半句白；对白像人说话（读一遍，不顺就改）；不喊口号、不升华、不总结。
- **不冲突**：不新增 NPC/道具/系统字段；不改既有链的 id/文本；写之前搜 `nvzi|laozu` 现有文本，别把人家刚说过的话重复一遍。
- **不改** `src/data_ledger.js`；只写 `src/data_ledger_ext.js`（已内置同款 helper：`y/nm/next` + 从 `./life.js` import 的 `ensure/ledgerAdd/ledgerSettle/addLingshi/spendLingshi/addItem/gainMerit/log/addFavor/spend/addSpanYears/addTribBoost/addIntent`）。

### 自检（必须真跑，贴原始输出）
1. `node --check src/data_ledger_ext.js`（在 `lingxu` 目录）。
2. 写临时脚本 `%TEMP%\assistant-check.mjs`（**不要放仓库**），从 `src/life.js` 导入（用 `file:///C:/Users/18007/.../src/life.js` 绝对 URL），参照 `scripts/check-chain.mjs` 的写法：
   - 打开链的记账选项：直接取 `life.LEDGER_OPENERS.find(c=>c.id==='lg_<chain>_open')` 的 `fx`（先构造合法 state：照 `scripts/check-chain.mjs` 的 `mk()`；先 `life.newLife` 之类，再看 `life.ensure`；若某选项有 `cond`，先满足它）；确认账本里多了一笔（`life.ensure(s).ledger` 里出现 `lg_<chain>_<who>`）。
   - 把 `l.year` 推到 `due+1` 上下，逐年在触发场景调 `life.drawEvent(s, scene, true)`（或查 `life.ledgerEventFor`），确认两幕回响依次弹到；第一幕后 `ledger` 里挂上 `lg_<chain>_<who>_2`、原账 `settled`；第二幕后账清、不再挂新账。
   - 三个选项各验一遍（至少验证「拒绝/绕开」分支不会卡死链）。
3. `node scripts/sim-events.mjs 40`（频率没崩、无异常即可）。
4. `node scripts/release-check.mjs` → 末行应为「全部通过」（你若改了 ext 文件，构建产物 `dist/` 不会自动变——**不要自己重建**；这一步只验现有检查不因你的文本/结构报错）。
> 注：`release-check` 不检查 ext 内容；最终验收由 lead 构建后实机抽卡（opener 能抽到、两幕能到、选项生效）。

### 交付物（两样）
1. 改好的 `src/data_ledger_ext.js`。
2. `docs/handoff/ASSISTANT_REPORT_01.md`，格式见 §8。

**建议节奏**：先把守剑人一条写完 + 自检 → 写报告（标「第一版可看，待 lead 反馈」）→ 用户转告 lead → lead 审后回执（`docs/handoff/LEAD_NOTES.md`）→ 再写守台老人（或按反馈改守剑人）。如果你两条都有把握，也可以一起交，但要分别自检。

---

## 6. 后续任务池（等 T-01 通过后按顺序放）

lead 会在 `docs/handoff/TASKS.md` 更新状态与解锁。大致顺序（能力/体验已按投入产出比排）：

| 编号 | 内容 | 交付 | 备注 |
|---|---|---|---|
| T-02 | 记忆点链 ×2：沈三 `shen`、白棠 `baitang`（或青梧 `qingwu`、小满 `xiao`） | `data_ledger_ext.js` 追加 | 与既有 `lend/swordlend/herbhelp/save` 链错开主题；同样三幕 |
| T-03 | 事件卡放量：山门日常/游历见闻/宗门琐事/魔道/三途专属，目标 +40~60 张 | lead 建 `data_*_ext.js` 并接线后写入 | 参考 `data_act2.js` 格式（`opts`、`fx`、`cond`、`once`、`scenes`）；每张卡必须过「代价」与「去 AI 味」清单 |
| T-04 | 心事新条目（54→90）：按人物/场景补，`data_mind.js` 的 `scene` 轮转要覆盖 | lead 指定 ext 文件 | 与 `data_mind.js` 现有条目同格式（need/pay/due/weight） |
| T-05 | 人物文本：`data_people.js` 的小传/台词补写（重点：守剑人、守台老人、赵阈、沈红绡、哑剑客、山脚阿婆） | 报告 + ext | 不改 key；只补文本字段（lead 确认字段位置后） |
| T-06 | 结局/三问/章节过渡文本：8–12 类结局、`data_fate.js` 三问、四章开场/转场 | lead 指定 ext | 需先读 `data_fate.js`/`data_chapters.js` 现有结构 |
| T-07 | 独立审计（不改代码）：① 300 世模拟触达/卡池覆盖；② 首小时试玩笔记（lead 给截图或 CDP 脚本）；③ 术语/命名一致性扫描；④ AI 味与长句扫描；⑤ 数值异常（寿元/道行/灵石/好感曲线） | `docs/audits/assistant_<topic>.md` | 只报问题+位置+建议，不直接改；lead 排修 |

> 不是所有任务都做——T-01 的质量决定后续。**宁可 1 条链让人记住，不要 20 张卡像 AI 生成的。**

---

## 7. 内容规范（写任何东西都按这个来）

**语气与文风（来自项目评审）**
- 短句；具体名词/动作/物件 > 形容词；每张卡至少 1 个「只有灵墟才有」的细节；让动作说话，不解释情绪；结尾留半句白；对白要像人说话（可朗读测试）。
- 禁用/少用词：仿佛、像是、仿佛在说、这一刻、命运、齿轮、救赎、绽放、璀璨、心底最柔软的地方、某种意义、说不出、仿佛整个世界……（评审列出的 AI 味清单；见 `docs/release-grade-deep-dive.md` §6.2）。
- 不写总结句/升华/口号；不写「他终于明白了——」式顿悟；不把选项收益写成「你获得了……」。

**世界观与命名**
- 玩家是「无名」（可自命名），山门/宗门/丹房/剑冢/藏经阁/后山秘境/渡劫台/迷雾森林/舆图；称呼按 `docs/naming-consistency.md`：守剑人（那个女子）、守台老人、陈执事、沈三、小满、白棠、青梧、绛衣、裴七、赵阈、沈红绡……
- 资源/数值：寿元（年）、寿元上限、道行、功德、悟、业力、灵石、好感（0–100）、旧伤、心事、因果账（欠/恩/仇/约）、丹/符/阵/剑意。**不要发明新货币或新数值**。
- 年份用 `y(s)+n`，不要硬编码。

**选项设计**
- 每个选项都要有真实代价或取舍（时间/寿元/好感/功德/业力/灵石/机会）；没有代价的选项不许交。
- 至少一个选项「不按对方的期待来」；拒绝/回避也要有后果。
- 选项文本 ≤ 12 字（带「（−1 年）」这类代价提示可到 14 字）；`res` 30–60 字，写画面，不写评价。

**结构对照**
- 开头卡：`{ id, once:true, sig:true, scenes:[...], ageMin, ageMax, title, body, opts:[{ t, ledger?, res, cond?, fx }] }`
- 回响：`{ title, body:(s,e)=>string, opts:[{ t, res, fx:(s,e)=>{} }] }`
- 回响第一幕：`ledgerSettle(s, e.id)` + `next(s, e, {...stage:1})`；第二幕：`ledgerSettle(s, e.id)`，不 `next`。
- `fx` 可用的 helper（`data_ledger_ext.js` 已 import 或本地定义）：`y(s)`、`nm(e)`、`next(s,e,patch)`、`ensure`、`ledgerAdd`、`ledgerSettle`、`addLingshi`、`spendLingshi`、`addItem`、`gainMerit`、`log`、`addFavor`、`spend`、`addSpanYears`、`addTribBoost`、`addIntent`。

---

## 8. 报告模板（`docs/handoff/ASSISTANT_REPORT_<NN>.md`）

```md
# ASSISTANT_REPORT_01 · T-01 记忆点因果链（守剑人 / 守台老人）

## 给用户的三行话（请用户转给 lead）
- 交了：……
- 自检：……（真实命令 + 结果）
- 想请 lead 定：……（没有就写「无」）

## 1. 链清单
| chain | 人物 | 开头卡 id | 场景/年龄 | 账 kind/due | 两幕回响年份 | 选项数 |
|---|---|---|---|---|---|---|
| swordkeep | 守剑人 nvzi | lg_swordkeep_open | sword,map / 20–60 | favor / +8 | +8、+18 | 3/3/2 |
| taikeep | 守台老人 laozu | ... | ... | ... | ... | ... |

## 2. 逐链说明（每条 150–250 字）
- 为什么是这个事、这个价、这个还法；它和人物现有文本/心事怎么错开；玩家会在哪一句记住它。
- 选项与代价表（开头 3 项 / 回响1 3 项 / 回响2 2 项）：选项 | 代价/收益 | 记不记账/挂不挂第二笔。

## 3. 自检原始输出（逐字粘贴，不许改）
- `node --check src/data_ledger_ext.js` → ……
- 模拟脚本输出：……（opener 记账 / 第一幕 / 第二幕 / 拒绝分支）
- `node scripts/sim-events.mjs 40` → ……
- `node scripts/release-check.mjs` → 末行 ……

## 4. 与既有内容的对照（读过的文件/冲突检查）
- 搜过 `nvzi|laozu` 的旧文本：……；没有撞的桥段：……；刻意避开：……

## 5. 待 lead 定 / 风险
- ……（没有就写「无」）

## 6. 下一轮建议（可选）
```

---

## 9. 环境与常见坑

- 工作目录：`C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu`（命令都在这里跑）。`node` 用 PATH 里的即可；若找不到：`C:\Users\18007\CodeBuddy\20261203131719\.tools\node-v22.14.0-win-x64\node.exe`。
- Windows 读中文文件：`read` 工具最稳；PowerShell 里用 `Get-Content -Encoding utf8`。`docs/naming-consistency.md` 等是 UTF-8。
- `src/data_ledger_ext.js` 是新文件（LF 即可）；其它 `src/*.js` 很多是 CRLF 历史文件——**你不用改它们**。
- 别运行 `scripts/build-*` / `vite` / `publish.sh`（会重建 dist/根 bundle，和 lead 的构建撞车）。你的自检只需要 `node --check`、`node scripts/sim-events.mjs`、`node scripts/release-check.mjs`、以及你自己的 `%TEMP%` 脚本。
- 本地预览（如果你要自己看页面）：端口已被占用；**不要另起服务器**；需要看效果就请 lead 出截图/录屏或让 lead 跑。
- 如果你的环境不能访问 `C:\Users\18007\...`，按 §4 方式 B/C 走，别猜路径。

---

## 10. 参考文档（按需再翻）

- `docs/release-grade-deep-dive.md`：发售级差距、账本 2.0 六机制、四层内容、90 天路线（§5/§6/§9 最相关）。
- `GAME_RELEASE_OPTIMIZATION.md`：优化手册与硬约束（§3.2.6 两个记忆点范例；§7 红线；§8 完成度）。
- `docs/13-game-design.md`：2D 设计原则与各地点可做的「修仙事」（灵感来源）。
- `docs/naming-consistency.md`：命名一致性（先看 §0 摘要）。
- `docs/content-audit-v2.md`：内容审计（§11「还差什么」）。
- `docs/ART_DIRECTION.md`：美术/文案气质（关键词：残卷、因果、山风；暗底、墨绿、暗金、暖灯；克制）。
- `docs/handoff/TASKS.md`：任务板（开工前看状态）；`docs/handoff/LEAD_NOTES.md`：lead 回执与已验收结论。

---

## 11. 最后

这是一个**有野心、长期迭代**的项目：不做「能跑就行」的交付，做**值得发售、值得被玩家记住**的东西。lead 在并行推进系统与构架，你负责把「内容」这条线做扎实——具体的人、具体的账、具体的还法。每次只做当前任务，做到能让人读出声、记得住，再放量。

开干前先看 `docs/handoff/TASKS.md` 的 T-01；有任何边界不清，写进报告的问题清单，不要停在这里等。
