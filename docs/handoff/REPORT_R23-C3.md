# REPORT_R23-C3 · 灵墟 R-23 第 2 批 C3：简单直观复检

> 日期：2026-12-20 · 卡：C3 简单直观复检（第一次玩的陌生人视角）
> 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git`
> 基线：`origin/deliver/W8-INT2 @ fb2852fbedc8c7a0f6f6525c2be71b679984fa83`
> 交付分支：`deliver/R23-C3`
> 范围：只新增本报告与 `docs/review/r23/C3/screens/**`；**未改任何源码、未改版本号、未 force、未推 main / integration**。
> 证据构建：截图使用 `origin/deliver/R23-E1` 的 `lingxu-rc3-candidate-fb2852f-playtest.zip`（E1 报告注明由同基线 `fb2852f` 构建，仅做 `file://` 适配），解压到 `/workspace/playtest/lingxu-rc3-candidate-fb2852f`，用本地静态服务 `http://127.0.0.1:8799` 拍摄。Chrome 157 headless，1920×1080 / 390×844。未跑 `build-*` / `vite` / `release-check` / `publish.sh`。

## 0. 结论（先看结果）

| 检查面 | 判定 | 关键证据 |
|---|---|---|
| 标题页主按钮是否唯一 | **PASS** | 无存档时 `#menu-new` 为 `.primary`、`#menu-continue` 为 disabled；有存档时由 `src/main.js:1149-1157` 反转。截图 `c3-title-1920.png` / `c3-title-390.png`。 |
| 标题页次入口是否收敛 | **FAIL（P1）** | 8 个次入口（`index.html:561-571`）+ 1 条云游提示（`index.html:573-576`）+ 5 个合规按钮；提示条与「云游」按钮重复入口。 |
| 存档条是否干扰 | **P2** | 无存档时仍占 390 下 39px（y=515–554），文案与 `title-quick` 重复；见 `c3-title-390.png`。 |
| 身份层文案是否讲人话 | **FAIL（P1）** | 写「测灵根，择一条路。」但这一步实际只问性别/名字；主按钮「启航·落第一笔」是行话。`scenes.html:4837` / `:4845`，截图 `c3-identity-1920.png` / `c3-identity-390.png`。 |
| 首卡文案是否讲人话 | **PASS 主体 / P1 术语** | 标题「你从哪儿来」、正文、4 个出身选项可读；数值 chip 9–10px，尾注「沙漏在底栏一格一年」是未解释术语。`src/scenes.js:8949`、`src/data_origin.js:70`。 |
| 首卡选项是否一眼能分 | **P1** | 4 个选项里第 1 项固定 `btn gold`，其余 `ghost`（`src/scenes.js:8952`），像「已选中/推荐」；第 3 项 chip 换行。截图 `c3-firstcard-390.png`。 |
| 舆图/十二场景进入与返回同一手势 | **PASS** | 2D 场景 `#back-map`「‹ 回舆图 · Esc」+ Esc（`src/scenes.js:3858-3868`）；全景页 `‹ 回舆图` + Esc（`src/pano.js:2089-2100`）；后山/云游子页均有「回舆图」。 |
| 舆图是否有死角 | **FAIL（P0/P1）** | **P0：**底栏「破境」在 0 道行时仍可见、`onclick=null`，点击无反应（`scenes.html:1480` + `:4768`，`src/scenes.js:1957-1962`）。**P1：**390 下 6/13 舆图热点被目标条/引导条视觉盖住（`c3-map-390.png`，实测坐标见 §5）。 |
| 后山/云游字样是否分得清 | **FAIL（P1）** | 「云游 / 御剑云游 / 云游·御剑」「后山秘境 / 后山·三界门径 / 入山寻物 / 后山秘境·寻物试炼」多套并存；完整表与替换句见 §6。 |

> 一句话给 lead：**主按钮与首卡主线是通的；真正挡「第一次玩的陌生人」的是三处：标题次入口和重复的云游提示、身份层说「测灵根」却问名字、以及 390 舆图被目标条盖住 6 个地点 + 底栏「破境」点不动。**

---

## 1. 方法与边界

- 实机路径：`index.html` → 点「新开一世」→ `panorama.html?first=1` → 点「跳过」→ 点「山门 · 叩门入宗」→ `scenes.html?first=1` 身份层 → 首卡「你从哪儿来」→ 选 1 → 结果「继续」→ 命格三选一 → 「去广场 · 测灵根」→ 测灵根 → 回舆图 → 年度行动卡 / 静修 / 斗法 / 大限。
- 截图：1920×1080 共 10 张、390×844 共 9 张，均在本报告 §8 列出；原始图在 `docs/review/r23/C3/screens/`。
- 运行时探针：标题布局、身份层/首卡 DOM、390 舆图热点与浮层矩形交集、`#dock-break` 的 hidden/display/onclick 状态、`#mind-call` 与底栏矩形。
- 门禁：`node --check` 6/6 OK（`src/main.js`、`src/scenes.js`、`src/pano.js`、`src/data_origin.js`、`src/annual-cards.js`、`src/life.js`）；`git diff --stat` 只有本报告与截图，无源码改动。
- 环境说明：E1 试玩包未带 `sw.js`，标题页控制台有 1 条 `sw.js` 404（`A bad HTTP response code (404) was received when fetching the script.`）；这是试玩包裁剪产物，**不是 fb2852f 源树缺陷**。全程 `pageErrors = 0`。

---

## 2. 从标题到首卡的逐步判定表

| # | 步骤 / 画面 | 玩家看到什么 | 看得懂吗 | 要不要读说明 | 唯一明显动作？ | 判定 | 证据 / 改法 |
|---:|---|---|---|---|---|---|---|
| 0 | 标题页 | 「灵墟」字标；`继续命途`（灰）/`新开一世`（金）；8 个次入口；云游提示条；命簿条；页脚合规 5 键；健康忠告 | **部分**：新开一世懂；命途/命簿/云游/后山秘境要猜 | 是：要读 `title-quick` 才知新开一世先过山门 | **是**：`新开一世` 唯一金色主按钮 | 主按钮 PASS；次入口 P1 | `c3-title-1920.png` / `c3-title-390.png`；`index.html:548-581`；`src/main.js:1149-1157` |
| 1 | 新开一世 → 进场门槛 | 黑底「灵 墟 / 点 击 · 入 墟」+ 右下「跳过 ›」 | **部分**：字很淡；「点击·入墟」与「跳过」两个动作并存 | 否，但需要知道点一下 | 否（点击/跳过两个都可） | P2 | `c3-intro-1920.png` / `c3-intro-390.png`；`src/pano.js:2234` |
| 2 | 山门全景 | 3D 山门；「山门 · 叩门入宗」「石灯 · 点灯」等光点；底部「拖动 环视四野 · 松手 停下 · 靠近光点可入」 | **部分**：山门入口懂；其余 6–7 个热点在画面外/被树挡 | 是：要读底部小字才知道能拖动环视 | **是**：`山门 · 叩门入宗` 是唯一主入口 | 主入口 PASS；发现性 P2 | `c3-panorama-1920.png` / `c3-panorama-390.png`；DOM 9 个 `.spot`，截图只露出 2–3 个 |
| 3 | 身份层「第一世 · 启航」 | `灵墟` / `测灵根，择一条路。` / 少年 / 少女 / 名字 / `启航·落第一笔` / `细看` | **否**：写「测灵根」但这一步只问性别名字；「落第一笔」是行话 | 是：要点开「细看」才解释「先定下你是谁，再落第一笔」 | **是**：`启航·落第一笔`（未选性别时 disabled） | **P1** | `c3-identity-1920.png` / `c3-identity-390.png`；`scenes.html:4833-4854`；`src/scenes.js:9982-10010` |
| 4 | 首卡「你从哪儿来」 | 出身·进门 / 十六岁 / 正文三行 / 4 个出身按钮 + 数值 chip / 尾注 | **标题正文懂**；chip 小；尾注「沙漏在底栏一格一年」不懂 | 否（故事）；是（尾注/数值） | 4 个选项；第 1 项金框像已选中 | 主体 PASS；术语/金框 P1/P2 | `c3-firstcard-1920.png` / `c3-firstcard-390.png`；`src/data_origin.js:70-132`；`src/scenes.js:8949` / `:8952` |
| 5 | 首卡结果 | 卡面加「已录 · 十六岁 … 寿元 +4 年 · 草药 +2」+ 单按钮「继续」 | **是** | 否 | **是**：`继续` | PASS | `src/scenes.js:9037-9046`；本次实拍结果见 C4 报告 `c4-cardresult-1920.png` |
| 6 | 命格三选一 | `命格 · 三选一` / 三张卡（缘/情/财）/ `推荐` + `首世推荐` / `换三张`(disabled) / `跳过` / `就定这个命格` | **是**；两个「推荐」徽章重复 | 否 | **是**：`就定这个命格` | P2 | `src/scenes.js:10075-10175`；`c4-fate-1920.png` |
| 7 | 下一步 | `第一笔 · 已落` / `你从哪儿来，已经写进命簿了。` / `去广场 · 测灵根` | **是** | 否 | **是**：`去广场 · 测灵根` | PASS | `scenes.html:4855-4864`；`c4-firstnext-1920.png` |

> 首卡到达时间：E1 机器自测（1440×900，跳过进场）点「新开一世」到首卡 `o_pick` 为 **10.86s**；本次 1920×1080 全流程（含「点击·入墟」门槛、跳过、身份层人工停顿）为 **21.17s**。不作为超时证据，但说明进场门槛 + 跳过 + 身份层额外增加了 2 次点击。

---

## 3. 标题页专项

### 3.1 主按钮是否唯一：PASS（但 disabled 态需要说明）

- 代码：`src/main.js:1149-1157`
  - 无存档：`continueBtn.disabled = true; newBtn.classList.add('primary')`
  - 有存档：`continueBtn.classList.add('primary'); newBtn.classList.remove('primary')`
- 实测（无存档）：`#menu-new` class `title-item primary`；`#menu-continue` `disabled:true`，1920 下 400×58、390 下 334×58。
- 问题：无存档时「继续命途」仍以同尺寸显示，只是变暗（`index.html:288` 只隐藏 `::after` 箭头）；390 下灰字几乎融进背景，陌生人会先点它再发现点不动。

**改法（具体控件/位置）**
- `src/main.js:1149-1152` 无存档分支增加 `continueBtn.hidden = true;`（有存档分支 `continueBtn.hidden = false;`），无存档只留「新开一世」一个主按钮。
- 若 lead 要求保留占位，则把 `index.html:552` 文案改为 `继续命途（尚无命簿）`，并在 `.title-item` 加 `aria-disabled="true"` + 说明；推荐前者（主按钮唯一）。

### 3.2 次入口是否收敛：FAIL（P1）

- 现状：`index.html:561-571` 共 8 个：`云游`、`后山秘境`、`命簿`、`分享卡`、`存档`、`设置`、`说明`、`制作名单`；`index.html:573-576` 又有一条可点的 `云游 · 御剑已接入主游戏 · 点此御剑入山`。1920 下 3 列 3 行（y=522–654），390 下 3 列 3 行（y=313–445）。
- 具体问题：
  1. **云游双入口**：`#menu-yujian` 与 `#title-yujian-open` 都走 `openYujianFromTitle()`（`src/main.js:941-956`、`:1184`），陌生人不知道点哪个。
  2. **低频项占主视觉**：`分享卡`（无存档时只 toast「此簿尚白」`src/main.js:360-366`）、`制作名单` 与主流程无关，却与 `设置/说明` 同权重。
  3. **390 垂直拥挤**：标题 → 8 入口 → 提示 → 命簿条 → 页脚 → 合规 → 健康忠告，一直排到 y=832。

**改法（具体替换/移动）**
- `index.html:563`：`云游` → **`御剑云游`**（与舆图、更多抽屉统一）。
- 删除 `index.html:573-576` 的 `#title-yujian-hint` 整块（`src/main.js:941-956` 的 `setupYujianHint` 一并停用）；首次提示若要保留，改成**不可点的**一行小字 `御剑云游已接入主游戏`，不再做第二个按钮。
- `#title-secondary` 收敛为 6 项、3×2 网格：`御剑云游 / 后山秘境 / 命簿 / 存档 / 设置 / 说明`；把 `#menu-share`、`#menu-credits` 移进 `#menu-about` 的「附录」区（`src/main.js:698` `openAbout` 已有附录结构）。
- 390 下 `.title-secondary button` 字号 11px（`index.html:31`）可保持，但 6 项后高度从 3 行降到 2 行，少 44px。

### 3.3 存档条是否干扰：P2

- 现状：`index.html:578-581`，文案 `命簿 / 此簿尚白 · 新开一世，第一笔由你落`；1920 下 y=726–774（48px），390 下 y=515–554（39px）。
- 判断：不遮挡主按钮，但与 `title-quick` 的「新开一世…」重复；390 下把页脚继续往下推，和健康忠告一起占掉底部 ~220px。
- **改法**：无存档时隐藏 `.title-save`（`src/main.js:1158-1161` 无 `saveInfo` 分支 `saveText.parentElement.hidden = true`）；有存档时再显示，文案改为 `命簿 · 第 N 年 · 寿元 M`（直接给信息，不再重复「新开一世」）。若 lead 要求保留无存档文案，改为 `尚无命簿 · 点「新开一世」开始第一世`。
- 健康忠告（`#health-notice`，390 下 y=721–832，111px）：P2，建议 390 默认收成一行 `健康游戏忠告 · 查看`，点开再展开全文。

---

## 4. 身份层与首卡专项

### 4.1 身份层：文案与动作不一致（P1）

| 位置 | 现在 | 问题 | 建议替换 |
|---|---|---|---|
| `scenes.html:4837` | `测灵根，择一条路。` | 这一步只问性别/名字，测灵根在下一步广场；玩家以为要测灵根 | `先定下你是谁，再入山门。` |
| `scenes.html:4845` | `启航·落第一笔` | 「启航」「落第一笔」都是行话；未选性别时 disabled 也不解释 | `定下身份 · 入山门` |
| `scenes.html:4848-4851` | `细看` + 两段解释 | 关键解释藏在折叠里 | 把 `先定下你是谁，再落第一笔。` 直接提到按钮上方一行；折叠标题改 `看这一步会做什么` |
| `scenes.html:4858` | `你从哪儿来，已经写进命簿了。` | 「命簿」术语；但下一步说明是清楚的 | `第一笔已写下。`（保留下一行「下一步只做一件事：去宗门广场，把手按在测灵石上。」） |

- 交互：性别按钮 `少年/少女` 44px 高，选中态 `.on` 有边框（`scenes.html` CSS）；主按钮 disabled 时 `opacity` 可见。建议未选性别时按钮文案直接写 `先选少年 / 少女`，或在按钮下加一行 `先选性别，才能入山门`（替换 `启航·落第一笔` 的 disabled 文案）。
- 证据：`c3-identity-1920.png`、`c3-identity-390.png`；运行时 `#first-run` 文本为 `第一世 · 启航 / 灵墟 / 测灵根，择一条路。/ 少年 / 少女 / 名字 / 启航·落第一笔 / 细看`。

### 4.2 首卡：讲人话与术语（P1/P2）

- 好的一面：标题 `你从哪儿来`、正文三行、四个选项标题（山里人家·种地出身 / 镇上商户·铺子出身 / 没落的书香·读书出身 / 无姓孤儿·被捡回来的）都是人话；选项标题差异明显。
- 问题 1（P1）：尾注 `沙漏在底栏一格一年：读卡时它停着，选完才走。`（`src/scenes.js:8949`）——首卡时底栏是收起的（`body.first-run` 隐藏 dock），玩家根本没见过「底栏/沙漏」。
  - **替换**：`每过一年，寿元减 1；读这张卡时不扣时间，选完才走。`
- 问题 2（P1）：选项 chip 使用 `寿元 +4 年 · 药 ×2 · 落籍山里人家`（截图 1920/390）；`落籍` 是术语，`药` 与资源条 `草药` 名称不一致（顶部资源条写 `草药`）。
  - **替换**：`寿元 +4 年 · 草药 ×2 · 出身：山里人家`；`寿元 −2 年 · 灵石 +30 · 符 ×1 · 出身：镇上商户`；`寿元 −2 年 · 灵石 +6 · 悟 +3 · 闭关 +5% · 出身：没落的书香`；`寿元 −3 年 · 剑意 +4 · 出身：无姓孤儿`。数据源在 `src/data_origin.js:77-129`，chip 生成在 `src/scenes.js:8954-8956`。
- 问题 3（P1）：第 1 项固定 `btn gold`、其余 `ghost`（`src/scenes.js:8952`）。在 1920/390 截图中，第 1 项明显像「默认选中/推荐」；玩家可能直接按 Enter 或以为已经选了。
  - **改法**：所有选项统一 `btn ghost`（或统一 `gold` 只在 hover/focus 时出现）；如确实要推荐，加显式 `<i class="ev-chip">推荐</i>`，不要用整框金色。
- 问题 4（P2）：chip 字号在 390 约 10px、1920 约 10px，且第 3 项在 390 换行；建议 `.ev-chip` 最小 11px（390）/12px（1920），或把「寿元/灵石/悟」拆成两行小表。
- 证据：`c3-firstcard-1920.png`、`c3-firstcard-390.png`；运行时首卡文本与按钮坐标见 `docs/handoff/REPORT_R23-C3.md` §8 原始输出（1920：按钮 492×50/50/72/50；390：334×73/73/91/73）。

---

## 5. 舆图与十二场景专项

### 5.1 十二场景入口 / 返回手势（PASS）

| # | 场景 | 舆图入口文案（`src/scenes.js:177-199`） | 实际进入（`src/scenes.js:3740-3833`） | 返回 | 判定 |
|---:|---|---|---|---|---|
| 1 | 山门 | 山门 · 出宗门 | `panorama.html?pano=gate&nointro=1` | `‹ 回舆图` / Esc → `scenes.html?scene=map` | PASS |
| 2 | 宗门广场 | 宗门广场 · 测灵根 | `tryPano('plaza')` → 全景/`openPanel('gate')` | 同上 | PASS |
| 3 | 藏经阁 | 藏经阁 | `tryPano('library')` | 同上 | PASS |
| 4 | 炼丹房 | 炼丹房 | `tryPano('alchemy')` | 同上 | PASS |
| 5 | 剑冢 | 剑冢 | `tryPano('sword')` | 同上 | PASS |
| 6 | 后山秘境 | 后山秘境 | `tryPano('realm')` → `openPanel('realm')` | 同上 | PASS（命名见 §6） |
| 7 | 渡劫台 | 渡劫台 | `tryPano('tribulation')` | 同上 | PASS |
| 8 | 外围迷雾森林 | 外围迷雾森林 | `tryPano('forest')` | 同上 | PASS |
| 9 | 洞府 | 洞府 · 你的地方 | `tryPano('cave')` → 兜底 `openPanel('cave')` | 同上 | PASS |
| 10 | 宗门百宝阁 | 宗门百宝阁 | `tryPano('shop')` | 同上 | PASS |
| 11 | 符山 | 符山 · 朱砂崖 | `tryPano('fu')` | 同上 | PASS |
| 12 | 阵眼 | 阵眼 · 旧阵窟 | `tryPano('zhen')` | 同上 | PASS |
| + | 御剑云游 | 御剑云游 | `yujian.html?from=scenes` | `回舆图` → `scenes.html?scene=map` | PASS |

- 进入与返回**同一个手势**：2D 场景顶部/窄屏底部 `#back-map` 文案 `‹ 回舆图 · Esc`，Esc 同样返回（`src/scenes.js:3858-3868`，`scenes.html:1548-1556`）；全景页注入 `‹ 回舆图` 且 Esc 返回（`src/pano.js:2089-2100`）；后山/云游子页均有 `回舆图`（`shijing.html:772`、`yujian.html:646`）。
- 进入方式不统一：大部分舆图热点先 `tryPano` 进 3D 全景，只有全景探测失败才退 2D 场景（`src/scenes.js:3679-3687`）；后山/云游直接整页跳。对玩家可接受（都是「点地点 → 进那处 → 回舆图」），但 `probeImage` 无超时、无 loading，慢网下点击后会有一小段「没反应」（见 C4 断点表）。

### 5.2 舆图死角：底栏「破境」点不动（P0）

- 代码链：
  - `scenes.html:4768`：`<button class="dock-act ready" id="dock-break" hidden ...>破境</button>`
  - `scenes.html:1480`：`.dock-act { display: flex; ... }` 覆盖了 UA 的 `[hidden] { display: none }`；没有 `#dock-break[hidden] { display: none }` 规则。
  - `src/scenes.js:1957-1962`：`brk.hidden = !ready; brk.onclick = ready ? () => openPanel('breakthrough') : null;`
- 实测（1920 舆图，0 道行 / 0/80）：
  - `hiddenAttr: true`，但 `display: "flex"`，`vis: true`，坐标 `x=1203,y=1021,w=72,h=44`，`onclick: false`。
  - 点击后：`panelOpen=false`，`toast=""`，无任何变化。
- 玩家感受：底栏明明亮着一枚「破境 / 冲关」（`.ready` 金色渐变，`scenes.html:1493-1496`），点了完全没反应；同时底栏从 7 键变成 8 键（多出 `行动卡`，`scenes.html:4761`）。
- **改法（具体控件/位置）**：
  1. 在 `scenes.html` 样式区（`#dock-break` 附近，约 1496 行后）加：`#dock-break[hidden] { display: none; }`。
  2. 或改 `src/scenes.js:1959-1961`：`brk.style.display = ready ? '' : 'none'; brk.classList.toggle('ready', ready);`，不依赖 `hidden`。
  3. 若按 dispatch §2 C3「年度行动 7 键」口径，把 `#dock-cards`「行动卡」收进「更多」或与 6 键并列但不算第 8 键；`破境` 只在 `ready` 时出现，出现后点击才有效。
  4. 验收：0/80 时 `#dock-break` bounding rect 为 0×0；`document.querySelectorAll('#dock-actions button')` 可见数 = 7（不含隐藏破境）。

### 5.3 390 舆图：6/13 热点被浮层视觉盖住（P1，390 若为目标机型则升 P0）

运行时在 390×844 舆图实测（`probe_map2.py`）：

| 热点 | rect (x,y,w,h) | 被哪个浮层盖住 |
|---|---|---|
| 渡劫台 | 66,433,63,46 | `#hour-guide` (10,429,370,65) |
| 外围迷雾森林 | 241,433,102,46 | `#hour-guide` |
| 洞府 · 你的地方 | 40,496,115,46 | `#life-goal` (12,502,366,103) |
| 宗门百宝阁 | 248,496,89,46 | `#life-goal` |
| 符山 · 朱砂崖 | 47,559,102,46 | `#life-goal` |
| 阵眼 · 旧阵窟 | 242,559,102,46 | `#life-goal` |

- 关键：`#life-goal` 与 `#hour-guide` 都是 `pointer-events: none`（`scenes.html:4369`、`:4455`），所以**点击会穿透到下层热点**。实测点击被盖住的「渡劫台」中心 (97,456) 后，页面仍进入了 `panorama.html?pano=tribulation`。这比「点了没反应」更隐蔽：玩家看不到牌子，却可能误触进入。
- 另：1920 下 `#hour-guide` (x=680–1240, y=793–931) 与「山门 · 出宗门」(x=592–721, y=778–824) 有 41×31 的角部重叠，中心点 (656,801) 尚可点，但牌子被压住一角。
- **改法（具体控件/位置）**：
  - 390 下把 `#life-goal` 收成一行：在 `@media (max-width: 820px)`（`scenes.html:4392-4398`）加 `#life-goal .lg-meta, #life-goal .lg-bar { display: none; }`，高度从 103px 降到 ~48px；`#hour-guide` 的 `.hg-text` 默认收成一行或 3 秒后自动收起。
  - 或者给 `#spots` 设 390 专用安全区（`top: 160px; bottom: 390px`），把 `src/scenes.js:177-199` 的 13 个坐标按百分比重排到安全区，保证与 `#hud`/`#vitalcard`/`#life-goal`/`#hour-guide`/`#map-dock` 矩形交集为 0。
  - 验收：390×844 下自动核验 13/13 `.spot` 与上述 5 个浮层 `getBoundingClientRect()` 交集 = 0；截图 `c3-map-390.png` 上 13 个牌子全部可见。

### 5.4 其他舆图/场景问题

- **P1 三重「入门」提示**：390 舆图同时出现 HUD `入门 1/7`、`#hour-guide` 的 `入门 1/7 · 下一步 / 测灵根`、底部通栏 `入门 1/7`（见 `c3-map-390.png`）。代码入口：`scenes.html:4770` `#dock-guide`、`:4795` `#btn-guide-step`、`src/scenes.js:1080-1120` 的 `hour-guide` next 模式。建议同一屏只留一个「入门」入口：390 保留底栏 `#dock-guide`，隐藏 `#btn-guide-step` 与 `hour-guide` 的 next 模式；或反过来只留 `hour-guide`。
- **P2 全景发现性**：1920 山门全景 DOM 9 个 `.spot`，截图只露出 2 个标签（山门/石灯）；390 露出 3 个（山门/石灯 + 光点）。底部提示 `拖动 环视四野 · 松手 停下 · 靠近光点可入` 字号约 10px（`panorama.html:760`）。建议把提示提到 12px、首次进入加一次 1.2s 的左右轻摆或边缘箭头。
- **P2 `tryPano` 无处理中反馈**：`src/scenes.js:3679-3687` 用 `new Image()` 探测 `assets/pano/<id>.jpg`，无 loading、无超时；慢网/缺图时玩家点了地点可能几百毫秒无反应。建议点击即 `toast('前往 ' + 名称 + '…')` 或置灰按钮，探测 4s 超时走 fallback。

---

## 6. 后山 / 大世界入口命名专项

### 6.1 现状（同一件事，至少 4 套叫法）

| 位置 | 文案 | file:line |
|---|---|---|
| 标题页次入口 | `云游` | `index.html:563` |
| 标题页提示条 | `云游 · 御剑已接入主游戏 · 点此御剑入山` | `index.html:574` |
| 标题页次入口 | `后山秘境` | `index.html:564` |
| 舆图热点 | `后山秘境` / `御剑云游` | `src/scenes.js:191` / `:198` |
| 秘境场景热点 | `后山 · 三界门径` | `src/scenes.js:243` |
| 更多抽屉 | `后山秘境 · 寻物` / `御剑云游` | `scenes.html:4806` / `:4807` |
| 秘境面板按钮 | `入后山秘境 · 寻物试炼` / `御剑云游 · 三区见闻（带回奖励）` | `src/scenes.js:6296` / `:6297` |
| 后山页 title / 按钮 / 标题 | `灵墟 · 后山秘境` / `入山寻物` / `后山 · 山坳` / `三界门径，都在后山这一道山坳里。` | `shijing.html:7` / `:764` / `:786` / `:787` |
| 后山页副标 / 寻物标题 | `LINGXU · 后山秘境` / `后山秘境 · 寻物试炼` / `入山寻物` | `shijing.html:756` / `:819` / `:820` |
| 云游页 title / 品牌 / 横屏提示 / 加载 | `灵墟 · 云游` / `云游` / `请横屏游玩 · 云游` / `云游 · 御剑` | `yujian.html:9` / `:631` / `:752` / `:783` |
| 云游页返回 | `回舆图` / `回标题` / `重开一程` | `yujian.html:646-648` |

**判定：分不清（P1）。** 尤其是：
1. 标题页同时有「云游」按钮 + 「云游 · 御剑…」提示条，像两个不同入口；
2. 「后山秘境」既指舆图北边的 2D 秘境（`act:'realm'`），又指 3D 后山页（`shijing.html`），还指「后山 · 三界门径」；
3. 「入山寻物」与「后山秘境 · 寻物」是同一动作的两种写法。

### 6.2 统一方案（具体替换句）

**主名只保留两个：`后山秘境`（3D 后山页/入口）、`御剑云游`（3D 云游页/入口）。** 其余词只作子标题/动作。

| 位置 | 现在 | 改为 |
|---|---|---|
| `index.html:563` | `云游` | `御剑云游` |
| `index.html:574` | `云游 · 御剑已接入主游戏 · 点此御剑入山` | 删除提示条；如保留一次性提示，改不可点小字：`御剑云游已接入主游戏` |
| `src/scenes.js:243` | `后山 · 三界门径` | `后山秘境 · 三界门径` |
| `src/scenes.js:6296` | `入后山秘境 · 寻物试炼` | `后山秘境 · 寻物试炼` |
| `src/scenes.js:6297` | `御剑云游 · 三区见闻（带回奖励）` | `御剑云游 · 三区见闻` |
| `shijing.html:7` | `灵墟 · 后山秘境` | 保留 |
| `shijing.html:764` / `:820` | `入山寻物` | `开始寻物`（按钮/标题）；副标保留 `后山秘境 · 寻物试炼` |
| `shijing.html:786` | `后山 · 山坳` | `后山秘境 · 山坳` |
| `shijing.html:787` | `三界门径，都在后山这一道山坳里。` | `三界门径，都在后山秘境这一道山坳里。` |
| `yujian.html:9` | `灵墟 · 云游` | `灵墟 · 御剑云游` |
| `yujian.html:631` | `云游` | `御剑云游` |
| `yujian.html:752` | `请横屏游玩 · 云游` | `请横屏游玩 · 御剑云游` |
| `yujian.html:783` | `云游 · 御剑` | `御剑云游` |

- 验收：标题 / 舆图 / 更多 / 秘境面板 / 后山页 / 云游页的入口与页面标题，搜索 `云游` 只剩「御剑云游」、搜索 `后山` 只剩「后山秘境」（子标题「山坳 / 三界门径」除外）。
- 待 lead 定：标题页提示条（J-00E）是否保留一次性引导；若保留，是否接受改成不可点文字。

---

## 7. 改法清单（交主线实现）

| 优先级 | 位置（file:line） | 现状 | 改法（具体文案 / 控件 / 位置） | 验收 |
|---|---|---|---|---|
| **P0** | `scenes.html:1480` + `:4768`；`src/scenes.js:1957-1962` | 0 道行时「破境」仍可见（hidden 被 `.dock-act{display:flex}` 覆盖），`onclick=null`，点击无反应 | 加 `#dock-break[hidden]{display:none}`；或 `brk.style.display = ready ? '' : 'none'; brk.classList.toggle('ready', ready)`；按 7 键口径把「行动卡」收进更多 | 0/80 时 `#dock-break` rect 0×0；可见年度行动 7 键；点击破境仅在 ready 时有反应 |
| **P1** | `index.html:561-576`；`src/main.js:941-956` | 8 个次入口 + 云游提示条重复入口 | `云游`→`御剑云游`；删 `#title-yujian-hint`；分享卡/制作名单移进「说明」附录；次入口 6 项 3×2 | 标题页只一个「御剑云游」入口；390 次入口区高度减 44px |
| **P1** | `scenes.html:4837` / `:4845` / `:4858` | 身份层写「测灵根」但问名字；「启航·落第一笔」行话 | `先定下你是谁，再入山门。`；按钮 `定下身份 · 入山门`；结果页 `第一笔已写下。`；折叠标题 `看这一步会做什么` | 陌生人读身份层 3 秒内知道要选性别+名字 |
| **P1** | `src/scenes.js:8949` / `:8952`；`src/data_origin.js:77-129` | 尾注「沙漏在底栏…」；首项金框；`落籍` 术语 | 尾注 `每过一年，寿元减 1；读这张卡时不扣时间，选完才走。`；选项统一 ghost（或显式「推荐」chip）；chip 改 `出身：…`、`草药 ×2` | 首卡无未解释术语；4 项视觉同权重；390 chip 不换行/不超 2 行 |
| **P1** | `scenes.html:4369` / `:4455`；`src/scenes.js:177-199` | 390 下 6/13 热点被 `#life-goal` / `#hour-guide` 盖住；pointer-events none 点击穿透 | 390 收窄 `#life-goal`（隐藏 `.lg-meta/.lg-bar`，高度 ≤48px）与 `#hour-guide`；或给 `#spots` 390 安全区并重排 13 个坐标 | 390×844 下 13/13 `.spot` 与 5 个浮层矩形交集=0 |
| **P1** | §6.2 表 | 后山/云游 4 套叫法 | 按 §6.2 逐行替换；主名只留「后山秘境」「御剑云游」 | 页面标题/入口/按钮统一；子标题仅保留「山坳/三界门径」 |
| **P2** | `src/main.js:1149-1157`；`index.html:578-581` | 无存档时「继续命途」灰显不可点；命簿条重复 | 无存档隐藏 `#menu-continue` 与 `.title-save`；有存档显示 `命簿 · 第 N 年 · 寿元 M` | 无存档首屏只有一个主按钮；无重复文案 |
| **P2** | `src/scenes.js:1080-1120`；`scenes.html:4770` / `:4795` | 390 同时出现 3 处「入门 1/7」 | 390 只留 `#dock-guide` 一处；隐藏 `#btn-guide-step` 与 hour-guide next | 390 舆图「入门」入口计数 = 1 |
| **P2** | `src/pano.js:2234`；`panorama.html:760` | 「点击·入墟」低对比；环视提示 10px | 点击层文案对比提到 `rgba(240,231,212,.82)`；环视提示 12px，首次进入轻摆一次 | 首屏文字可读；山门全景至少 2 个可发现热点 |
| **P2** | `src/scenes.js:3679-3687` | `tryPano` 探测无 loading/超时 | 点击即 toast `前往 <名称>…`，4s 超时走 fallback | 慢网点击 200ms 内有反馈 |

---

## 8. 证据：截图与原始输出

### 8.1 截图（1920×1080 10 张 / 390×844 9 张）

| 屏 | 1920×1080 | 390×844 |
|---|---|---|
| 标题页 | [c3-title-1920.png](../review/r23/C3/screens/c3-title-1920.png) | [c3-title-390.png](../review/r23/C3/screens/c3-title-390.png) |
| 进场门槛 | [c3-intro-1920.png](../review/r23/C3/screens/c3-intro-1920.png) | [c3-intro-390.png](../review/r23/C3/screens/c3-intro-390.png) |
| 山门全景 | [c3-panorama-1920.png](../review/r23/C3/screens/c3-panorama-1920.png) | [c3-panorama-390.png](../review/r23/C3/screens/c3-panorama-390.png) |
| 身份层 | [c3-identity-1920.png](../review/r23/C3/screens/c3-identity-1920.png) | [c3-identity-390.png](../review/r23/C3/screens/c3-identity-390.png) |
| 首卡 | [c3-firstcard-1920.png](../review/r23/C3/screens/c3-firstcard-1920.png) | [c3-firstcard-390.png](../review/r23/C3/screens/c3-firstcard-390.png) |
| 舆图 | [c3-map-1920.png](../review/r23/C3/screens/c3-map-1920.png) | [c3-map-390.png](../review/r23/C3/screens/c3-map-390.png) |
| 年度行动卡 | [c3-annualcards-1920.png](../review/r23/C3/screens/c3-annualcards-1920.png) | —（C4 有 390 同类证据） |
| 更多抽屉 | [c3-more-1920.png](../review/r23/C3/screens/c3-more-1920.png) | [c3-more-390.png](../review/r23/C3/screens/c3-more-390.png) |
| 后山秘境 | [c3-shijing-1920.png](../review/r23/C3/screens/c3-shijing-1920.png) | [c3-shijing-390.png](../review/r23/C3/screens/c3-shijing-390.png) |
| 御剑云游 | [c3-yujian-1920.png](../review/r23/C3/screens/c3-yujian-1920.png) | [c3-yujian-390.png](../review/r23/C3/screens/c3-yujian-390.png) |

关键截图直接嵌入：

![标题页 1920](../review/r23/C3/screens/c3-title-1920.png)
![标题页 390](../review/r23/C3/screens/c3-title-390.png)
![身份层 390](../review/r23/C3/screens/c3-identity-390.png)
![首卡 390](../review/r23/C3/screens/c3-firstcard-390.png)
![舆图 390](../review/r23/C3/screens/c3-map-390.png)
![云游 390 横屏提示](../review/r23/C3/screens/c3-yujian-390.png)

### 8.2 原始输出（节选）

**标题页布局（无存档）**

```text
1920: #menu-continue disabled=true  x=170 y=346 w=400 h=58
      #menu-new      primary    x=170 y=404 w=400 h=61
      secondary 8 项 x=170..570 y=522..654
      #title-yujian-hint x=170 y=664 w=470 h=46
      .title-save x=170 y=726 w=484 h=48
      #health-notice x=490 y=1006 w=940 h=62
390:  #menu-continue disabled=true  x=28 y=135 w=334 h=58
      #menu-new      primary    x=28 y=193 w=334 h=60
      secondary 8 项 x=28..362 y=313..445
      #title-yujian-hint x=28 y=455 w=334 h=46
      .title-save x=28 y=515 w=334 h=39
      #health-notice x=12 y=721 w=366 h=111
```

**身份层 / 首卡文本（运行时）**

```text
#first-run: 第一世 · 启航 / 灵墟 / 测灵根，择一条路。/ 少年 / 少女 / 名字 / 启航·落第一笔 / 细看
首卡: 出身 · 进门 / 十六岁 / 你从哪儿来 / 正文三行 /
      沙漏在底栏一格一年：读卡时它停着，选完才走。/
      1 山里人家 · 种地出身 寿元 +4 年 · 药 ×2 · 落籍山里人家 /
      2 镇上商户 · 铺子出身 寿元 −2 年 · 灵石 +30 · 符 ×1 · 落籍镇上商户 /
      3 没落的书香 · 读书出身 寿元 −2 年 · 灵石 +6 · 悟 +3 · 闭关 +5% · 落籍没落的书香 /
      4 无姓孤儿 · 被捡回来的 寿元 −3 年 · 剑意 +4 · 落籍无姓孤儿
```

**390 舆图热点与浮层交集（`probe_map2.py`）**

```text
overlays:
  hud         x=0   y=0   w=390 h=156
  vitalcard   x=18  y=158 w=236 h=83
  map-dock    x=8   y=613 w=374 h=221
  life-goal   x=12  y=502 w=366 h=103
  hour-guide  x=10  y=429 w=370 h=65
covered:
  渡劫台          coveredBy=["hour-guide"]
  外围迷雾森林    coveredBy=["hour-guide"]
  洞府 · 你的地方 coveredBy=["life-goal"]
  宗门百宝阁      coveredBy=["life-goal"]
  符山 · 朱砂崖   coveredBy=["life-goal"]
  阵眼 · 旧阵窟   coveredBy=["life-goal"]
  （其余 7 个无交集）
```

**底栏「破境」状态（1920 舆图，0 道行）**

```text
#dock-break: hiddenAttr=true, display="flex", vis=true,
             x=1203 y=1021 w=72 h=44, onclick=false, text="破境\n冲关"
点击后: panelOpen=false, toast=""
```

**门禁**

```text
$ node --check src/main.js   -> OK
$ node --check src/scenes.js -> OK
$ node --check src/pano.js   -> OK
$ node --check src/data_origin.js -> OK
$ node --check src/annual-cards.js -> OK
$ node --check src/life.js   -> OK
$ git diff --stat            -> 无源码改动（仅新增 docs/review/r23/C3/screens/ 与本报告）
```

### 8.3 待 lead 定

1. 390 是否为本轮发售目标机型；若是，§5.3 的舆图遮挡按 P0 处理。
2. 底栏是否保留第 8 个「行动卡」按钮；dispatch §2 C3 写的是「年度行动 7 键」。
3. 首卡第 1 项金色是否为有意推荐；若不是，按 §4.2 改统一权重。
4. 标题页 J-00E 云游提示条是否可删除（改成不可点一行字）。
5. 后山/云游主名统一涉及 `shijing.html` / `yujian.html` 与 B6 的界面口径，需与 B6 主线对齐后再落。
