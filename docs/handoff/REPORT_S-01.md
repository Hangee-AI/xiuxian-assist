# REPORT_S-01 · 结局判词 / 章节转场 / 对头卡文本（`src/data_fate.js` + `src/data_chapters.js`）

> 交付分支：`deliver/w1-NS01`（基于 `origin/main` 0c74825）· 内容提交 `860a2bc` · 2026-12-15 · 只改这两个文件的文本字段；导出名、key、函数签名、判定逻辑一律未动。

## 给用户的三行话（请转给 lead）

- **已交**：5 条结局判词全部重写（各 17–23 字）、3 条结局正文/1 条收尾改成画面、幕名「分岔/收束」→「岔口/末了」、收束卡 kicker 同步、`fateVerdict` 的「你先走」歧义改成「你走在前头」、一章一句转场与一张对头卡的一句话去掉 AI 腔。
- **自检**：`node --check` 三个文件都退出 0；自写脚本断言 `ENDINGS` 仍 5 个 key、每条 verdict 17–23 字且无 AI 味词、`body/title/log/close` 在最小结构下都能求值、`RIVAL_CARDS / CHAPTER_CARDS / CHAPTERS` 的 id 与 HEAD 逐一相同 —— `全部通过`；`node scripts/sim-events.mjs 40` 每世 64 次不变。
- **要 lead 定**：卡面「7 类 → 8–12 类」和代码结构对不上（`ENDINGS` 只有 5 个 key，`endingOf` 是 7 个分支，`codex.js` 图鉴也列 7 条、注释却写「据说有六种」）。扩类要改 `life.js`/`scenes.js`，属 S-02；本卡只做文本。另外 5 个结局 `name` 我判断已是最好的一组短词、没有改，要不要换请 lead 定。

---

## 1. 结局判词（`ENDINGS`，5 个 key 未增未减）

| key | 原判词（字数） | 现判词（字数） | 改法 |
|---|---|---|---|
| `together` | 后来很多年，她都在。（10） | 后来很多年，她都在山上。你出门，她总先看见你。（23） | 把「都在」落成两个可见的瞬间 |
| `debt` | 你帮过她，她记着。那份人情，到死也没还。（20） | 你帮过的那一份，她记着，到死没还。（17） | 去「那份人情」这种书面复指，句子更短 |
| `apart` | 你们后来各走各的。没有谁对不起谁。（17） | 你们后来各走各的。山门口碰见，点个头就过去了。（23） | 删掉替玩家下的结论，换成一次照面 |
| `estranged` | 你们最后没有再说话。（10） | 山道上遇见，她先让半步，点一下头，走过去。（21） | 原句只有「没有」，改成一整套让路的动作 |
| `died` | 她走在你前头。你后来每次路过那处，都慢一步。（22） | 她走在前头。你路过那处，脚下会慢半步。（19） | 「每次……都」太整齐，改「脚下会慢半步」 |

- 判词签名仍是 `(f) => string`，只收 `f`（呼应性别用现成的 `P(f)`），没有读 `state`，也没有改 `fateVerdict` 的调用方式。
- 每条 17–23 字，均在卡面要求的 ≤60 字内（脚本逐条断言）。
- `ENDINGS.name`（同行 / 欠着 / 各走各的 / 反目 / 死别）**未改**：这五个都是 2–4 字口语词，`scenes.js` L7539 直接当标签显示，换成更花的词只会变差。「层次」我放在判词、正文、收尾里。要改请 lead 一句话，我按新词替换。

### 1.1 正文与收尾（`body` / `close`）

- `apart.body` 原结尾：「有些人不是走散了。是各自都还站着，只是不再往同一个方向看。」——这是替玩家总结人生，属评审里的「升华句」。改为：**有一年你下山，路过她从前说过的那个镇子。你在路口站了一会儿，没进去。**
- `apart.close` 原句：「她的名字还在人物栏里。只是往后，不会再自己亮起来。」——「人物栏」是 UI 词，写进叙事里出戏（元叙述）。改为：**她的名字，后来你很少再念。**
- `died.body` 原句有两处问题：「……都旧了，**像是**放了很久」（禁用词）、「**不是难过。只是觉得**，那里本该还有一个人」（先否定再解释情绪）。改为：**……都旧了。** / **那里本该还有一个人。**
- `together / debt / estranged` 的 `body`、`log` 我逐句读过，已达标，未动（`log` 是命簿原文，改了会和老存档里的记忆不一致，风险大于收益）。

## 2. 幕名与两处「术语」（`FATE_ACTS`）

- `ACT_NAMES`：`['相识', '共难', '分岔', '收束']` → `['相识', '共难', '岔口', '末了']`。
  - 「收束」是写作术语，玩家在人物卡上看到「命里人 · 收束」会出戏；「末了」是口语。
  - 「分岔」偏说明书，改「岔口」——这一幕本来就是「他在山门口等你，走不走」。
  - 数组仍是 4 项，`actName()` 逻辑没动；`scenes.js` L4473 / L7866 / L7869 只做展示，不受影响（grep 过，没有别处按字符串比较这几个词）。
- `closeCard` 的 kicker：`命里人 · 收束` → `命里人 · 末了`（死别分支保持「死别」）。只改文案，`dead` 三元判断没动。
- `fateVerdict` 的「你先走」：原文 `${f.name} · 你先走。${P(f)}还在山上。` ——「你先走」在中文里首先是客气话（您先请），放在「寿元耗尽」的语境里会读错。改为 **`你走在前头`**，与 `died` 判词的「走在前头」用同一套说法。函数签名与分支结构未动。

## 3. 四章（`CHAPTERS`）与转场句

四章的 `enter / missed / done` 我逐条对照了 `life.js` 的 `chapterGoalMet` 语义，多数已经写得很准（例如 ch2「这里的路比外面短，人比外面少」、ch4「走得越近，越听得清下面在数名字」），**不做为改而改**。实际改动一处：

- `ch1.done`：「你在这道门里站住了脚。往下走，身后有东西垫着。」→「你在这道门里站住了脚。**再往下走，脚下的石阶是实的。**」——「身后有东西垫着」是抽象比喻，换成能踩到的石阶。

- `CHAPTERS` 的 `id / scene / span / goal / goalShort / reward / cost` 全部未动：`goal` 与 `goalShort` 是三种达成条件的功能文案，改词容易和 `chapterGoalMet` 的判定对不上；`reward / cost` 里的数字必须和 `life.js` 实际发放一致。
- `chapterLine(n, ok)` 函数体未动（仍返回 `c.done` / `c.missed`），所以转场句的改动只可能来自上面 `CHAPTERS` 的文本。
- 卡面提到「章节转场」：这个项目里四章之间没有独立的转场卡，转场句就是 `chapterLine()` 取的那两句，位置在 `data_chapters.js` L348–351，函数签名未动。

## 4. 对头卡（`RIVAL_CARDS`）与章节签名卡（`CHAPTER_CARDS`）

- `RIVAL_CARDS`：4 张的 `id / once / sig / art / who / scenes / ageMin / ageMax / cond / opts.fx` 全部未动。只改一句：
  - `rv_meet_4` 第三选项 `res`：「剑插回土里。他坐着没动，**像是终于放下了什么**。」→「……**肩膀慢慢松了下去**。」——「像是」是禁用词，且「放下了什么」把意思说尽了。
- `CHAPTER_CARDS`（`ch1_coal / ch2_rub / ch3_boy / ch4_tea`）：**一个字未改**。这四张是 lead 近期写的，`res` 已经全是具体动作（「第二天一早，他那屋的烟囱冒了烟」「听不出是不是在咳」「半路他醒过一次，问你：我是不是要死了」），我去 AI 味清单逐条对过，没有可改的硬伤。硬要动只会把好的写坏。
- `RIVAL_DEF`（周砚的人物档）：不在本卡「写」的清单里（清单只到 `RIVAL_CARDS` / `CHAPTER_CARDS`），**未动**。若 lead 要一并打磨，加进 S-02 即可，改动量约 300 字。

## 5. 「7 类 → 8–12 类」与代码实际结构不符（本卡不做扩类）

- `src/data_fate.js` 的 `ENDINGS` 只有 **5 个 key**：`together / debt / apart / estranged / died`。这是「命里人」这条人物线的结局，不是全局结局。
- 全局结局在 `src/life.js`：`endingOf` → `endingOfBase` 共 **7 个分支**：`out / thunder / return / push / back / stele / nameless`（L6462–6553）。`src/codex.js` L42 的图鉴也正好列了这 7 条，但 `CATS.endings.note` 写的是「据说有六种」——**图鉴注释与条目数自相矛盾**，这是我在本卡范围外发现的事实问题，列在这里给 lead。
- 因此「8–12 类」在代码里没有落点：真要扩，是给 `ENDINGS` 加 key（改 `data_fate.js` + `life.js` 的 `computeEnding`，还要动 `scenes.js` 的结局页），或者给 `endingOf` 加分支（`life.js` + `scenes.js`）。两者都属 **S-02**（第二波、等 K-01 完成）。本卡只做文本，`ENDINGS` 的 key 一个没加。
- 卡面「文案上做出 8–12 类的命数感」我理解成「五个 key 各自读起来要像五种不同的人生」，已按这个方向重写判词；若要真的 8 类，必须等 S-02。

## 6. 自检原始输出（逐字粘贴）

```
$ node --check src/data_people.js
node --check data_people exit=0
$ node --check src/data_fate.js
node --check data_fate exit=0
$ node --check src/data_chapters.js
node --check data_chapters exit=0
```

```
$ node /tmp/s01-check.mjs        # 仓库外临时脚本
ok   ENDINGS key 未变（together / debt / apart / estranged / died）
ok   together.verdict 23 字：后来很多年，她都在山上。你出门，她总先看见你。
ok   debt.verdict 17 字：你帮过的那一份，她记着，到死没还。
ok   apart.verdict 23 字：你们后来各走各的。山门口碰见，点个头就过去了。
ok   estranged.verdict 21 字：山道上遇见，她先让半步，点一下头，走过去。
ok   died.verdict 19 字：她走在前头。你路过那处，脚下会慢半步。
ok   FATE_ACTS 相识 / 共难 / 岔口 / 末了
ok   RIVAL_CARDS 4 张，id 未变：rv_meet, rv_meet_2, rv_meet_3, rv_meet_4
ok   CHAPTER_CARDS 4 张，id 未变：ch1_coal, ch2_rub, ch3_boy, ch4_tea
ok   CHAPTERS 4 张，id 未变：ch1, ch2, ch3, ch4
ok   chapterLine(0,true)= 你在这道门里站住了脚。再往下走，脚下的石阶是实的。
ok   chapterLine(3,false)= 你走到井口，账上还挂着没还完的东西。

全部通过
```

```
$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 62，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

另跑两次同命令的末行：`事件种类 64` / `事件种类 62` / `事件种类 65`，随机抽样波动；每世 64 次三次一致。

### 6.1 自检脚本查了什么（`/tmp/s01-check.mjs`）

1. `ENDINGS` 的 key 列表与 `git show HEAD:src/data_fate.js` 抽取的列表逐项相同；
2. 每条 `verdict(fakeF)`：`typeof === 'string'`、非空、长度 ≤60、不含 `仿佛|像是|这一刻|命运|齿轮|救赎|绽放|璀璨|说不出的|某种意义`；
3. 每条 `title(f)` / `body(f, {daoLv:null}, {act:0})` / `log(f)` / `close(f)` 都能求值且非空；`body` 也跑禁用词正则；
4. `favor/merit/wu/karma/intent/guard/keep` 若存在必须是 number/boolean（防止手误把数值写成字符串）；
5. `FATE_ACTS` 仍是 4 项；
6. `RIVAL_CARDS / CHAPTER_CARDS / CHAPTERS` 的 `id` 与 HEAD 抽取结果逐一相同（`CHAPTER_CARDS` 里 `ledgerAdd` 的内嵌 id 已排除，只比卡片自身的 4 空格缩进 id）；
7. `RIVAL_ID === 'zhouyan'`；`chapterLine(0,true)` 与 `chapterLine(3,false)` 能正常返回。

未覆盖的部分（诚实说明）：脚本不验证「`fx` 数值与选项文案里的代价是否一致」，这部分我靠读 diff 人工核对——本次 `RIVAL_CARDS / CHAPTER_CARDS` 的 `fx` 一行未动。

## 7. 待 lead 定 / 风险

1. **5 个结局 `name`**：未改。理由是它们已是 2–4 字口语词、直接当标签用。要换成更有区分度的词（例如 `apart` 改「没走成」），说一声即可。
2. **`ENDINGS.bits`**（如「护身 +1 / 道行 +6 / 亲疏 +8」）：未动。它们是给玩家的收益标签，必须和 `favor/merit/guard` 的实际值一一对应；本次没改数值，所以标签也没动。若 S-02 调数值，`bits` 要同批改。
3. **四章 `goal / goalShort`**：未动。它们是三种达成条件的功能文案，改词可能和 `chapterGoalMet` 判定脱节。若 lead 认为「目标句」也要更文学，我需要同时读 `chapterGoalMet` 确认可改范围。
4. **`CHAPTER_CARDS` 一字未改**：我判断它已达标（理由见 §4）。若 lead 的验收标准是「每张卡都要有 diff」，请指定要改哪张、改哪一句，我按句改，不从结构上下手。
5. **`RIVAL_DEF`（周砚）未动**：不在卡面「写」的清单。要不要并入本轮，请 lead 定。
6. **`codex.js` L80「据说有六种」与图鉴实际 7 条不符**：本卡不改（不是我的文件），但这是玩家可见的事实错误，建议 lead 排修（一行字）。
7. **`fateVerdict` 的「你走在前头」**：这句在「寿元耗尽」页出现，属玩家可见文案；我改了词但没改逻辑。grep 过 `src/`，「你先走」现在只剩 `data_people.js` 哑剑客 `join` 里的「示意你先走」——那一处就是「您先请」的本义，是对的，不用改；歧义只在结局页这一处，已修。

## 8. 改动文件清单

- `src/data_fate.js`：`ACT_NAMES` 两词、5 条 `verdict`、`apart.body/verdict/close`、`died.body/verdict`、`closeCard` kicker、`fateVerdict` 一处措辞、四幕卡一句 `res`（去「像是」）。
- `src/data_chapters.js`：`ch1.done` 一句、`rv_meet_4` 第三选项 `res` 一句。

## 9. 未做的事

- 未新增/删除 `ENDINGS` 的 key，未改 `verdict` 签名，未碰 `life.js` / `scenes.js` 的判定。
- 未做「结局扩到 8–12 类」（属 S-02，需要改 `life.js` 的 `computeEnding` / `endingOf` 与 `scenes.js` 结局页）。
- 未跑 `build-*` / `vite` / `release-check.mjs` / `publish.sh`；未部署；未 push。
- 未实机看结局页与人物卡渲染（clone 无 `public/assets`、无 `dist`），只做了模块层求值与结构断言。
