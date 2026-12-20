# REPORT_R23-C4 · 灵墟 R-23 第 2 批 C4：目标与反馈

> 日期：2026-12-20 · 卡：C4 目标与反馈（玩家做了动作 → 看到反馈）
> 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git`
> 基线：`origin/deliver/W8-INT2 @ fb2852fbedc8c7a0f6f6525c2be71b679984fa83`
> 交付分支：`deliver/R23-C3`
> 范围：只新增本报告与 `docs/review/r23/C4/screens/**`；**未改任何源码、未改版本号、未 force、未推 main / integration**。
> 证据构建：同 C3，使用 `origin/deliver/R23-E1` 的 `lingxu-rc3-candidate-fb2852f-playtest.zip`（同基线 `fb2852f` 构建，仅 `file://` 适配），本地 HTTP `http://127.0.0.1:8799`；Chrome 157 headless，1920×1080 / 390×844。未跑 `build-*` / `vite` / `release-check` / `publish.sh`。

## 0. 结论（先看结果）

| 链路 | 判定 | 关键数字 / 证据 |
|---|---|---|
| 可点击项「点下 → 处理中 → 完成 → 失败」 | **1 个 P0 断点 + 3 个 P1** | P0：底栏「破境」0 道行时可见但 `onclick=null`，点击无任何反馈（`scenes.html:1480` + `:4768`，`src/scenes.js:1957-1962`；实测 `panelOpen=false, toast=""`）。P1：年度确认后结果延迟、年结果 3.6s 自动消失、`tryPano` 探测期无 loading。 |
| 斗法 2.0 处理中反馈 | **PASS** | 出招后按钮禁用 + `cd-resolving` 360ms，再翻结果（`src/scenes.js:2614-2625`）；胜率/敌方意图/拆招同屏。截图 `c4-duel-1920.png` / `c4-duel-390.png`。 |
| 事件卡选择结果 | **PASS** | 点选项 → 卡面出现「已录…」+ 单按钮「继续」（`src/scenes.js:9037-9046`）；截图 `c4-cardresult-1920.png`。 |
| 年度行动卡/确认页 | **PASS 内容 / P1 时机** | 三张卡写清收益/风险/耗时；确认页写清「失了/换来的/仍要担的」（`src/scenes.js:2103-2245`）；但点确认后先墨幕→事件卡→斗法→年结果，行动本身结果滞后。 |
| 目标提示（本世目标 / 下次可解锁） | **P1** | 本世目标条在舆图/事件卡显示（`src/scenes.js:1679-1718`），但 390 下与 `#hour-guide` 一起盖住 6/13 热点且 `pointer-events:none` 可穿透；文案「闭关、跑腿或奇遇」与按钮「静修/营生/游历」不一致（`src/act_goals.js:91`）；「下次可解锁」只在命格/百册面板里（`src/scenes.js:11236-11237`），结算页没有。 |
| 结算页死因/亮点/下局建议 | **PASS 结构 / P1 可读性** | 有大限标题/正文、「没走的那条路」「这一世做成的」「没做完的」「下一世会带走的」「翻百册」；不是只有「再来一次」（4 个按钮，`src/scenes.js:9789-9791`）。但 390 页高 1946px / 视口 774px，主 CTA 在 2.5 屏以下；普通大限死因只写「死在山上，没有渡劫」。 |

---

## 1. 反馈链逐项判定（点下 / 处理中 / 完成 / 失败）

| 可点击项 | 点下 | 处理中 | 完成 | 失败 | 判定 / 断点 | 证据 |
|---|---|---|---|---|---|---|
| 标题主按钮 / 次按钮 | 有 `click` 音（`src/main.js:1197-1201`）+ hover 变色 | `transitionTo` 到站过场（`src/main.js:901-903`） | 进入下一屏 | 无失败路径 | **P2**：CSS 无 `:active`（`grep ':active' index.html` = 0），按下无视觉态 | `index.html:267-306` |
| 标题「继续命途」（无存档） | disabled，无音 | 无 | 无 | 无解释 | **P2**：灰显但不说明为什么；见 C3 §3.1 | `src/main.js:1149-1152`；`c3-title-390.png` |
| 山门全景热点 | 有 `panoSfx('click')`（`src/pano.js:1662`） | 直接切/弹面板 | 面板/场景出现 | 图缺时回 `‹ 回舆图` 提示 | **PASS** | `c3-panorama-1920.png` |
| 舆图热点 | 无即时提示；先 `new Image()` 探测（`src/scenes.js:3679-3687`） | 探测期无 loading / 无超时 | 进全景/面板/子页 | 探测失败走 fallback（`tryScene`/panel） | **P1/P2**：慢网点击后短时无反应；390 下 6/13 被浮层盖住但可穿透误触 | `src/scenes.js:3679-3687`；C3 §5.3 |
| 底栏年度行动（静修/游历/访友/营生/探秘境/休养） | 立即打开行动面板 | 选做法 → 确认页 | 确认后进结算链 | 无选项时 toast「这一刻做不成这件事。」（`src/scenes.js:2262`） | **PASS**（入口） | `c3-annualcards-1920.png`；`c4-annualconfirm-1920.png` |
| 底栏「破境」 | 无反应：`onclick=null` | 无 | 无 | 无 toast | **P0**：0 道行时仍显示 `.ready` 金色；实测 `panelOpen=false, toast=""` | `scenes.html:1480` / `:4768`；`src/scenes.js:1957-1962` |
| 底栏「行动卡」 | 立即打开三张卡 | 选卡 → 确认页 | 确认后结算 | 无卡时 toast（`src/scenes.js:2108`） | **PASS**（但使底栏 8 键，见 C3 §5.2） | `c4-annualcards-1920.png` |
| 年度确认「就这一年，去做」 | 无禁用/无「处理中」；点击后先墨幕 | 350ms 时实测为全屏墨幕「事至/命数」 | 之后依次事件卡 → 斗法 → 年结果；年结果 3.6s 自动收 | 无 | **P1**：行动结果被事件/斗法打断；按钮可重复点（无 busy） | `c4-processing-350ms-1920.png` / `-390.png`；`src/scenes.js:2398-2425` |
| 年结果卡 | 点一下可收起 | 无 | 3600ms 自动收起（`src/scenes.js:2002`） | 无 | **P1**：3.6s 太短；390 实测截图时已自动消失 | `c4-yearresult-1920.png`；`c4-map-after-seclude-390.png` |
| 事件卡选项 | 点击后卡面更新为「已录…」 | 无（即时） | 单按钮「继续」 | 无 | **PASS** | `c4-cardresult-1920.png`；`src/scenes.js:9037-9046` |
| 命格三选一 | 翻牌 1780ms 锁输入（`src/scenes.js:10027-10175`） | 锁定期按钮 inert | 选卡高亮 + 说明；确认后关闭 | 换三张点数不足时 disabled（无解释） | **PASS 主体 / P2**：`推荐`+`首世推荐` 双徽章 | `c4-fate-1920.png` |
| 斗法 2.0 出招 | 点击即禁用按钮 + `cd-resolving` | 360ms 留一拍（`src/scenes.js:2614-2625`） | 回合日志/血条/意图刷新；结算 `cd-result` | 不可用招式按钮 disabled + title 说明 | **PASS**（本审计中反馈最完整的一处） | `c4-duel-1920.png` / `-390.png` |
| 后山 / 云游入口 | 墨幕/加载页（`yujian.html:771`） | 云游加载进度条 | 3D 页面 | 后山缺失时 toast「后山秘境在完整版里…」 | **PASS**（390 云游多一道横屏弹窗，见 P2） | `c3-shijing-390.png`；`c3-yujian-390.png` |
| 结算页按钮 | 生成分享卡 / 抄下来 / 重入轮回均有事件 | 分享卡异步动态导入（`src/main.js:360-391`） | 弹窗/下载/跳新一世 | 分享卡失败 toast（`src/main.js:388-390`） | **PASS 功能 / P1 位置**：390 主 CTA 在页底 | `c4-death-bottom-390.png` |

---

## 2. 目标提示（本世目标 / 下次可解锁）时机与遮挡

| 提示 | 出现时机 | 是否被盖住 / 盖住别人 | 判定 | 证据 |
|---|---|---|---|---|
| 本世目标条 `#life-goal` | 舆图 `on-map` 且无面板；事件卡 `.ev-panel` 时置顶（`src/scenes.js:1680-1690`）；首局 `body.first-run` 隐藏 | **390 下盖住 4 个舆图热点**（洞府/百宝阁/符山/阵眼）；`pointer-events:none`（`scenes.html:4369`）导致点击穿透 | **P1** | 运行时矩形表见 C3 §5.3；`c4-goalbar-390.png` |
| 首小时引导 `#hour-guide` | 首世第一年 `intro` → 前三年 `early3` → 六条一次性 tip；舆图/面板打开时自动收（`src/scenes.js:1080-1120`） | **390 下盖住 2 个热点**（渡劫台/迷雾森林）；`pointer-events:none`（`scenes.html:4455`） | **P1** | C3 §5.3；`c4-goalbar-390.png` |
| 「入门 1/7」 | HUD `#btn-guide-step`、`hour-guide` next、底栏 `#dock-guide` 三处（`scenes.html:4770` / `:4795`，`src/scenes.js:1080-1120`） | 390 舆图同屏可见 3 处「入门 1/7」 | **P1** | `c3-map-390.png` |
| 本世目标文案 | 第一幕：`还差 80 道行：闭关、跑腿或奇遇都能攒，攒够 80 去洞府破境。`（`src/act_goals.js:91`） | 与底栏按钮「静修 / 营生 / 游历」不一致 | **P1** | 截图 `c4-goalbar-1920.png` / `-390.png` |
| 下次可解锁 | 仅命格面板「传承点：活过 25 岁 / 金丹 / 有收场，下一世带来」「解锁后从下一世起会出现在三张里」（`src/scenes.js:11236-11237`）；百册面板「翻翻百册，下一世换条路走」（`:9424`） | 舆图/结算页没有「下次可解锁」摘要；结算页「下一世会带走的」只列旧物（`:9781-9784`） | **P1** | `c4-death-top-1920.png` / `c4-death-bottom-390.png` |
| 人物叫住 `#mind-call` | 场景渲染后出现，15s 自动收（`src/scenes.js:3100`） | 390 实测 rect `x=4,y=613,w=382,h=135`，与 `#map-dock`（top=613，z-index 10）完全重叠；`#mind-call` z-index 8（`scenes.html:1692-1706`），会被底栏压住 | **P2**（若挡住按钮升 P1） | 运行时输出见 §5.2 |
| Toast `#toast` | 全局 top 20%，z-index 20（`scenes.html:617-622`） | 390 结算页封面出现残留 toast「先不理它。」压在封面上 | **P2** | `c4-death-top-390.png` |

**文案改法（具体替换句）**
- `src/act_goals.js:91`：
  - 现在：`还差 ${80 - dao} 道行：闭关、跑腿或奇遇都能攒，攒够 80 去洞府破境。`
  - 改为：`还差 ${80 - dao} 道行：静修、营生或游历都能攒，攒够 80 去洞府按「破境」。`
- 390 舆图：按 C3 §5.3 把 `#life-goal` 收成一行（隐藏 `.lg-meta`/`.lg-bar`），`#hour-guide` 默认一行；并在 `#spots` 设 390 安全区，验收 13/13 热点与浮层交集=0。
- 结算页新增「下一世可解锁」块（位置：`src/scenes.js:9781-9784`「下一世会带走的」之后、`codexLifeBlock` 之前）：
  - 标题：`下一世可解锁`
  - 内容：取当前最近 1–3 条未解锁项，例如 `传承命格 · 需 3 点（现有 1 点）`、`百册旧册 · 0/244`、`新玩法 · 0/73`；无则写 `这一世没有新解锁；下一世从广场测灵根重新起笔。`
- 首小时引导：390 只保留 `#dock-guide` 一个「入门」入口，隐藏 `#btn-guide-step` 与 `hour-guide` 的 `next` 模式（`src/scenes.js:1080-1120`）。

---

## 3. 结算页判定（死因 / 亮点 / 下局建议 / 再来一次）

实拍对象：`showDeath()`（`src/scenes.js:9666-9830`），第 84 年大限；1920 与 390 均实拍。运行时文本（节选）：

```text
寿尽 · 坐化
灯还亮着，油只剩一夜。
大限 / 第 84 年 · 练气 · 享年 84 / 终
第 84 年。腊月。你死在山上，没有渡劫。
故事停在第四幕。台上，你终究没有上去。
你今年八十四岁，道行未成，还没有择路，手里没有剑，账上还没人记恨你。
没走的那条路
若你从书里来，你会先信道理，再信剑。
四章：山门 · 未完 ／ 内门 · 未到 ／ 山底 · 未到 ／ 井口 · 未到
这一世做成的：一、你出身山里人家。执事说：农家子弟，骨头结实。
没做完的：还有一件心事没做完：先立住脚。
下一世会带走的：没从谁手里接过什么。下一世还是白纸。
这一世新收录 · 0 项：这一世没有新收录。翻翻百册，下一世换条路走。
[翻百册 · 看还差什么] [生成分享卡] [把这一世抄下来] [重入轮回]
```

| 要求 | 现状 | 判定 | 改法 |
|---|---|---|---|
| 死因 | 标题 `大限` + 正文 `第 84 年。腊月。你死在山上，没有渡劫。`；普通大限没有具体死因（寿元尽/伤重/心魔）；`death.kind` 已有 `ending/heir/unfinished`（`src/scenes.js:9692-9704`） | **PASS 有 / P1 不够具体** | 在 `body` 按 `death.kind` 分支：`寿元尽了（享年 ${l.year}）` / `旧伤未愈，死在山上` / `渡劫台上三问答完，雷没有落`；保留现有文学句作副句。 |
| 亮点 | `这一世做成的` 列表（`lifeRecapBlock`，`src/scenes.js:9376` 定义、`:9749` 调用）；空档期只有 1 条 | **PASS**（有结构；稀疏局不硬凑） | 可在标题下加一行摘要：`这一世做成 ${n} 件 · 没做完 ${m} 件 · 新收录 ${k} 项`，让 390 首屏先看到结论。 |
| 下局建议 | `没走的那条路`（flavor）+ `下一世会带走的`（旧物/白纸）+ `翻翻百册，下一世换条路走`；没有可执行步骤 | **P1** | 新增 `下一世先做这三件`：① 去宗门广场测灵根；② 十八岁立愿（结丹/报仇/护山/寻人）；③ 攒 80 道行去洞府破境。位置：`下一世会带走的` 之后、按钮之前（`src/scenes.js:9781-9786`）。 |
| 是否只有「再来一次」 | 4 个按钮：`翻百册 · 看还差什么`、`生成分享卡`、`把这一世抄下来`、`重入轮回`（`src/scenes.js:9789-9791`） | **PASS**（不是只有再来一次） | 保留；但 390 需固定主 CTA。 |
| 390 可读性 | `scrollH=1946 / clientH=774`；封面图占约 480px；主 CTA 在页底，需滚 2.5 屏 | **P1** | 390 把 `end-cg` 高度压到 32vh（`scenes.html:3890` 已有 `max-height:34vh`，可再压）；把「重入轮回」做成 `position:sticky; bottom:0` 的底栏按钮，或把主 CTA 复制到顶部摘要下。验收：390 首屏可见「大限 + 死因 + 下一世先做这三件 + 重入轮回」。 |
| 残留 toast | 390 结算封面顶部出现 `先不理它。`（前一个 `mind-call` 的 toast） | **P2** | `showDeath()` 开头清 toast / `hideMindCall()`：`document.getElementById('toast')?.classList.remove('show'); hideMindCall();` |

---

## 4. 断点表（位置 / 现状 / 玩家感受 / 改法 / 优先级）

| # | 位置 | 现状 | 玩家感受 | 改法 | 优先级 |
|---:|---|---|---|---|---|
| 1 | `scenes.html:1480` + `:4768`；`src/scenes.js:1957-1962` | 0 道行时 `#dock-break` `hidden=true` 但 `display:flex`，金色 `.ready` 可见，`onclick=null`；实测点击 `panelOpen=false, toast=""` | 「底栏破境亮着，点了没反应，是不是卡了？」 | 加 `#dock-break[hidden]{display:none}`；或 `brk.style.display = ready ? '' : 'none'; brk.classList.toggle('ready', ready)`；0/80 时只显示 7 键 | **P0** |
| 2 | `src/scenes.js:2398-2425`；`c4-processing-350ms-*.png` | 点「就这一年，去做」后 350ms 才墨幕；随后事件卡/斗法/年结果串行；按钮无 disabled/busy | 「我点的是静修，怎么先出了别人的事？刚才那一下到底成没成？」 | 点击后立刻禁用确认按钮并改文案 `结算中…`；先落一张 0.2s 的「已记下这一年」轻提示，再进事件/斗法；或把年结果前置到事件之前 | **P1** |
| 3 | `src/scenes.js:1990-2003` | `showYearResult` 3600ms 自动 `remove('show')`；390 实测截图时已消失 | 「结果还没看完就没了」 | 去掉自动消失，或 ≥8s + hover/触摸暂停；保留「点一下收起」 | **P1** |
| 4 | `scenes.html:4369` / `:4455`；`src/scenes.js:177-199` | 390 下 `#life-goal` + `#hour-guide` 盖住 6/13 热点，且 `pointer-events:none` 可穿透 | 「这 6 个地点怎么找不到？点空白处怎么突然进渡劫台了？」 | 390 收窄两条提示（各一行）；或给 `#spots` 安全区并重排坐标；验收 13/13 交集=0 | **P1**（390 目标机型则 P0） |
| 5 | `src/act_goals.js:91` | 目标条写「闭关、跑腿或奇遇」，按钮叫「静修/营生/游历」 | 「闭关是哪个按钮？」 | 改为 `静修、营生或游历都能攒，攒够 80 去洞府按「破境」。` | **P1** |
| 6 | `src/scenes.js:11236-11237`；`:9424`；`:9781-9784` | 「下次可解锁」只在命格/百册面板；结算页无 | 「这一世白玩了吗？下一世能解锁什么？」 | 结算页加「下一世可解锁」块（最近 1–3 条 + 所需点数/进度）；无则写「这一世没有新解锁」 | **P1** |
| 7 | `src/scenes.js:9692-9704` | 普通大限死因固定「死在山上，没有渡劫」 | 「我到底怎么死的？」 | 按 `death.kind` 给具体死因句（寿元尽/旧伤/未竟/雷未落） | **P1** |
| 8 | `src/scenes.js:9789-9791`；390 实测 `scrollH=1946/clientH=774` | 结算页很长，主 CTA「重入轮回」在 2.5 屏以下 | 「看完不知道下一步点哪；还要一直往下滑」 | 390 sticky 底栏主 CTA；封面压到 32vh；顶部加摘要「做成 n / 没做完 m / 新收录 k」 | **P1** |
| 9 | `scenes.html:4770` / `:4795`；`src/scenes.js:1080-1120` | 390 同屏 3 处「入门 1/7」 | 「到底点哪个入门？」 | 390 只留 `#dock-guide`；隐藏 `#btn-guide-step` 与 hour-guide next | **P1** |
| 10 | `src/scenes.js:3679-3687` | `tryPano` 探测无 loading/超时 | 「点地点没反应，以为卡了」 | 点击即 toast `前往 <名称>…`；4s 超时走 fallback | **P2** |
| 11 | `index.html:267-306`；`scenes.html:381-387` | 按钮无 `:active` 态（grep 0） | 触屏按下没有「按到了」的即时感 | 加 `.btn:active{transform:scale(.98);filter:brightness(.95)}`、`.title-item:active{...}` | **P2** |
| 12 | `scenes.html:1692-1706`；`:1472` | `#mind-call` z8、bottom 92/108px；390 实测 y=613–748，与 `#map-dock`（top 613,z10）重叠 | 人物叫住你，但卡片被底栏压住 | 390 把 `#mind-call` 的 `bottom` 提到 `calc(100% - 613px + 8px)` 之上，或 `z-index: 11` 并上移；实测不与 dock 交集 | **P2** |
| 13 | `scenes.html:617-622`；`src/scenes.js:9666` | 进入结算未清 toast / mind-call | 结算封面飘着「先不理它。」 | `showDeath()` 开头清 toast + `hideMindCall()` | **P2** |
| 14 | `yujian.html:749-754` | 390 竖屏进入云游先弹「请横屏游玩 · 云游」全屏弹窗 | 多一步；但文案清楚、可「仍要竖屏游玩」 | 保留；把标题改为「请横屏游玩 · 御剑云游」；若可，改为顶部非模态条 | **P2** |
| 15 | `src/scenes.js:10075-10175` | 命格三选一同时出现「推荐」「首世推荐」；「换三张」无点数时 disabled 无解释 | 两个推荐徽章重复；为什么不能换 | 合并成一个徽章「首世推荐」；「换三张」下方补 `需 1 传承点（现有 0）` | **P2** |

---

## 5. 证据：截图与原始输出

### 5.1 截图（1920×1080 12 张 / 390×844 7 张）

| 屏 | 1920×1080 | 390×844 |
|---|---|---|
| 首卡结果（已录+继续） | [c4-cardresult-1920.png](../review/r23/C4/screens/c4-cardresult-1920.png) | —（C3 首卡图） |
| 命格三选一 | [c4-fate-1920.png](../review/r23/C4/screens/c4-fate-1920.png) | — |
| 第一笔已落 / 下一步 | [c4-firstnext-1920.png](../review/r23/C4/screens/c4-firstnext-1920.png) | — |
| 舆图目标条 | [c4-goalbar-1920.png](../review/r23/C4/screens/c4-goalbar-1920.png) | [c4-goalbar-390.png](../review/r23/C4/screens/c4-goalbar-390.png) |
| 年度行动三张卡 | [c4-annualcards-1920.png](../review/r23/C4/screens/c4-annualcards-1920.png) | — |
| 年度确认「这一年会失去什么」 | [c4-annualconfirm-1920.png](../review/r23/C4/screens/c4-annualconfirm-1920.png) | — |
| 确认后 350ms（墨幕） | [c4-processing-350ms-1920.png](../review/r23/C4/screens/c4-processing-350ms-1920.png) | [c4-processing-350ms-390.png](../review/r23/C4/screens/c4-processing-350ms-390.png) |
| 年结果 | [c4-yearresult-1920.png](../review/r23/C4/screens/c4-yearresult-1920.png) | [c4-map-after-seclude-390.png](../review/r23/C4/screens/c4-map-after-seclude-390.png)（已自动收） |
| 事件卡 | [c4-event-1920.png](../review/r23/C4/screens/c4-event-1920.png) | [c4-event-390.png](../review/r23/C4/screens/c4-event-390.png) |
| 斗法 2.0 | [c4-duel-1920.png](../review/r23/C4/screens/c4-duel-1920.png) | [c4-duel-390.png](../review/r23/C4/screens/c4-duel-390.png) |
| 大限结算（上） | [c4-death-top-1920.png](../review/r23/C4/screens/c4-death-top-1920.png) | [c4-death-top-390.png](../review/r23/C4/screens/c4-death-top-390.png) |
| 大限结算（下） | [c4-death-bottom-1920.png](../review/r23/C4/screens/c4-death-bottom-1920.png) | [c4-death-bottom-390.png](../review/r23/C4/screens/c4-death-bottom-390.png) |

关键截图直接嵌入：

![舆图目标条 390](../review/r23/C4/screens/c4-goalbar-390.png)
![年度行动确认 1920](../review/r23/C4/screens/c4-annualconfirm-1920.png)
![确认后 350ms 1920](../review/r23/C4/screens/c4-processing-350ms-1920.png)
![年结果 1920](../review/r23/C4/screens/c4-yearresult-1920.png)
![斗法 390](../review/r23/C4/screens/c4-duel-390.png)
![大限结算上 390](../review/r23/C4/screens/c4-death-top-390.png)
![大限结算下 390](../review/r23/C4/screens/c4-death-bottom-390.png)

### 5.2 原始输出（节选）

**年度确认 → 反馈链（1920，实测）**

```text
点击「就这一年，去做」后 350ms：
  duel=false, panelOpen=true, toast="成就解锁 · 又一年"
  （画面：全屏墨幕「事至 / 纸上落下一笔，命就拐了个弯。」）
随后：
  event: 又梦见（第 17 年 · 路上）
  duel : 洞府外 · 有人递剑（第 1/3 回合，胜率 78%）
  year-result:
    第 17 年 / 静修 · 闭关打坐
    做了什么　你在洞里坐了一年。
    得到什么　悟 +1
    付出什么　寿元 -1 年
    什么都没发生。这是最好的一年。
    斗法　你收剑。对方退了一步，抱拳。（灵石 +3 · 剑意 +1 · 道行 +5）
    点一下收起
```

**年结果自动收起（390）**

```text
390 同一链路：
  after confirm 350ms: duel=false, panelOpen=true
  year-result 输出: {"vis": true, "text": "第 18 年 / 静修 · 闭关打坐 ..."}
  但 700ms 后截图 390-42-after-seclude.png 中已不可见；
  代码 showYearResult 定时 3600ms 自动 remove('show')（src/scenes.js:2002）
```

**底栏「破境」（1920，0 道行）**

```text
#dock-break: hiddenAttr=true, display="flex", vis=true,
             x=1203 y=1021 w=72 h=44, onclick=false
click -> panelOpen=false, toast=""
```

**390 目标条 / 热点交集**

```text
life-goal  x=12 y=502 w=366 h=103  (pointer-events:none)
hour-guide x=10 y=429 w=370 h=65   (pointer-events:none)
被盖住：渡劫台/外围迷雾森林（hour-guide）、洞府/宗门百宝阁/符山/阵眼（life-goal）
点击被盖住的渡劫台中心 (97,456) 后仍进入 panorama.html?pano=tribulation（穿透）
```

**`#mind-call` 与底栏（390 舆图）**

```text
#mind-call: x=4 y=613 w=382 h=135, z=8, cls=""（未 show 时已与底栏同区）
#map-dock : top=613, z-index=10
```

**结算页尺寸（`showDeath`）**

```text
1920x1080: scrollH=1429, clientH=948, 面板按钮: 翻百册/生成分享卡/把这一世抄下来/重入轮回
390x844 : scrollH=1946, clientH=774（约 2.5 屏）, 同一组 4 按钮
```

**门禁**

```text
$ node --check src/main.js src/scenes.js src/pano.js src/data_origin.js src/annual-cards.js src/life.js -> 6/6 OK
$ git diff --stat -> 无源码改动（仅新增 docs/review/r23/C4/screens/ 与本报告）
```

### 5.3 待 lead 定

1. 年度确认后的「事件卡/斗法」串行是否可接受；若不可接受，是否允许调整 `resolveAnnualOption` 顺序（先年结果再余事/斗法）——涉及数值/结算时序，标「待 lead 定」。
2. 结算页「下一世先做这三件」的具体三条文案是否按 `life.nextStep` 动态生成。
3. 390 是否把结算主 CTA 做 sticky 底栏（需 B6 UI 口径点头）。
4. `#mind-call` 与底栏在 390 的层级/位置由谁改（C1/C2 或 B6）。
5. 破境按钮的 P0 修复是否与 C3 同一提交落地（避免两卡重复改同一行）。
