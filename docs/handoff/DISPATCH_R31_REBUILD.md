# R-31 派单：第一眼、进入流程、事件呈现重做（2026-12-23）

> 对象：接手 lead（云端 VM `/home/user/lingxu`）+ 后续协作助手
> 依据：用户 2026-12-23 19:0x 的 20 张实机截图 + 逐条原话；方案详见 `docs/handoff/OPTIMIZATION_PLAN_2026-12-23_REBUILD.md`（先读它，本派单是执行版）。
> 状态：**用户已拍板，可开工**（原话「你看着来」= 剩余项按本派单默认执行；3D 宗门不做）。
> 基线：线上 `1.0.0-rc.10`（`index-CcsilSd0.js` / `index-ZGnJuis7.css` / `scenes.js` 3,225,063B）；本轮交付按 `1.0.0-rc.11` 起编号。
> 红线：**先改"看得见"的，不要再去动后台系统/新玩法**；每张卡要能对着用户截图验收；3D 宗门不做；旧 85 张立绘一张不删；合规入口、旧页（后山/云游/风回原/剑狱）、存档兼容、R25 样张页不动。

---

## 0. 用户已拍板（照做，不要再问）

1. **旧动态背景**：一直那一版、从未换过（W7 之前：`assets/scenes/keyart-v3-a` + 原 `gate-lite` 动效层）。首页恢复它；现在首页那三张 keyart 轮换图（title/yujian/backhill）挪去**等待页**。
2. **命格**：改**抽签**（不列池子、不展示全部；摇签→翻开一张→确定；最多「再摇一次」1 次；新 UI）。
3. **出身**：**展示槽位 + 锁定项**（如「剑冢守墓人 · 第二世解锁」「云游散修 · 完成第一世任一大限解锁」），锁的置灰不可选；可「摇一签」/「再摇一次」（限 1 次）；抽/选完再揭示出身故事。
4. **立绘**：默认**全部回旧立绘**（H-04R 层与 W7-B3 层先关；恢复 `portraitUrl()` 旧兜底）。w7/h04r 文件保留；出**新旧对比图**后按"画风统一 + 不重复"再挑个别换回（默认不动）。**不撤、不删、不重画旧立绘。**
5. **删卡**：按「无人物无场景 / 浮空选项 / 无前因决定走向」先出 `EVENT_AUDIT_R31.md` 存档，再删；首 30 分钟（16–24 岁）事件全重写。
6. **3D 宗门**：不做（用户 19:20「3d宗门不要你做 这个不用管」）；我们只在事件数据里留 `who` / `scene` 地点 id 供将来读取。

---

## 1. 批次与优先级

| 批 | theme | 卡片 | 目标（用户可感知） |
|---|---|---|---|
| **R-31-A**（先做，做完先发对比图+录屏给用户看再合） | 第一眼 + 进入流程 | A-01 … A-12 | 重开新一世前 10 分钟：不再有黑屏字卡/四选一择路/三张命格/四出身直选/乱弹；首页是旧动态背景；切换有等待页；事件像对话游戏 |
| **R-31-B**（A 通过后） | 事件内容 + 出场逻辑 + 人物 | B-01 … B-06 | 755→约 620–650 卡有 who/scene/why；事件按玩家行为触发；立绘对比图与遗留人物；弹层收敛 |
| **R-31-C**（收口） | 回归 + 真人试玩 + 发布 | C-01 … C-03 | 双视口 + 首 30 分钟/首小时剧本回归 + 录屏；真人试玩问题逐条闭环；rc.11/rc.12 发布回执 |

> 每批：先在自己的分支/工作区做 → `release:check` + 全测试 + 截图/录屏 → `REPORT_R31-A.md` 写"改前/改后"与证据 → 发用户看 → 用户点头后合入 `assist` 并发布（或按 lead 约定）。**不要等用户逐张确认**，但每张卡必须有 before/after 截图。

---

## 2. R-31-A 卡片（逐张，含锚点；行号以 rc.10 为准，动手前先 grep）

### A-01 首页恢复旧动态背景
- 现状：`src/main.js` 标题帧表（约 L960–990）：`Hr` 三帧 `keyart-title / keyart-yujian / keyart-backhill`（`./assets/art/w7/*.webp`），`startTitleBg()`（约 L1020–1060）每 7.2s（低画质 9s）交叉淡入+慢推；`index.html` `#title-bg` 首帧 `keyart-title-16x9.webp`；`title-bg-motion` 只叠 `gate-lite`。
- 改：首页背景 = 旧版 `./assets/scenes/keyart-v3-a.jpg`（或按旧版 `<img>`/`background-image` 原引用）+ 原动效层（`gate-lite.webp` 慢推/淡入，旧参数可查 `git show ed32e10d^:src/main.js` 之前版本或 `git log -S'keyart-v3-a' --oneline -- src/main.js`）；删掉三帧轮换逻辑；`image-set`/webp 走已有响应式图（`assets/scenes/resp/keyart-v3-a-*`）。
- 验收：首页稳定显示旧 v3-a 画面（同机位截图 vs 用户图一）；无 7.2s 换图；三帧 keyart 不再出现在首页。
- 证据：`docs/review/r31/title-before-after.png`（1440）。

### A-02 新等待/加载页（三张 keyart + 进度条 + 跑步小人 + 小提示）
- 新文件：`src/wait-screen.js` + `src/wait-screen.css`（或并入现有 `style.css` 的 `wx-` 段）；`index.html` 引入；对外 `showWait({to, minMs=2400, tips})` / `hideWait()`，由 `transitionTo()`（`src/main.js`）与 `scenes.js` 的页面切换调用。
- 画面：全屏三张 keyart 轮换（title/yujian/backhill，慢推、淡入淡出，2.4s+ 周期）；底部横向进度条（0→100% 与真实加载进度结合，资源秒完也走满 2.4s）；进度条上一个小人（SVG 小人跑步两帧循环）沿条跑；条上方轮播 12–20 条小提示（每次随机不重复，例："丹田引气忌贪快，收住比引气更难""山门石灯亮着，说明夜里有执事巡山""测灵石认三样：根、骨、心头那口气""旧账别拖，利息会自己长"）；可点击/空格跳过（跳过=直接到目的地）；`prefers-reduced-motion`：不跑动画、只留进度条+提示。
- 接入点：新开一世→山门全景、「叩门入宗」→首局、舆图↔后山/剑冢/渡劫台/云游/风回原/剑狱、回舆图、章节切换、`?from=` 入口；至少覆盖用户会反复看到的 6 处。加载期间**不黑屏、不闪白**。
- 验收：慢网/秒开两种情况下等待页都 ≥2.4s 可见后淡出；三张图轮换；进度条+跑步小人+提示轮播可见；`qa-walk` 双视口 0 未捕获错误；录屏（秒开+节流两种）。证据：`docs/review/r31/wait-*.png` + `wait-*.webm/mp4`。

### A-03 删黑屏字卡（山门云阶 / 命数 / 落账 / 一页 系列）
- 位置：`index.html`/`src/main.js` 的 `#intro`「山门云阶」态（"石阶自云里下来，人自石阶上进去"）；`src/scenes.js` 的 `cardOut`（约 L2782 起，含「落账」「一页 命数 有些事不是巧合」「一页 落账 这一页翻过去，账还在」及章节/命数字卡）；`style.css` 相关 `.cardout*`/`.intro-*`。
- 改：整组移除黑屏字卡展示逻辑（可留空函数/开关恒 false）；页面切换改由 A-02 等待页或 ≤0.25s 淡出承接；新开一世：CG →（等待页/淡出）→ 山门全景。
- 验收：全流程 grep 不到「山门云阶」「有些事不是巧合」「这一页翻过去」「一页 · 命数」等展示文案；实机新开一世→进宗无黑屏字卡；`qa-walk` 全过；用户图三/图十一/图十二不再出现。

### A-04 性别+昵称提前到进宗前（背景换 CG 同款）
- 现状：`_openFirstRun` / `openFirstRunIdentity` 在「叩门入宗」之后才弹（`first-run-identity`：少年/少女 + 名字 + 启航·落第一笔）；底图=宗门广场石柱大殿（用户图四/图五）。
- 改：新开一世→CG（`panorama.html?first=1` 或旧进场 CG）结束后**在 CG 最后一帧/山门全景上**叠一张轻量身份卡（少年/少女两枚大选项 + 昵称输入 + 一个主按钮「启航」）；进宗后不再弹身份卡；原落第一笔入口并入此卡；底图与 CG 同画面压暗+轻雾（不再出现石柱广场图）。
- 验收：进宗前能选性别+填名；点进宗后不再弹身份卡（`first-run-identity` 不出现第二次）；身份卡背景=CG 同款；`test-first-card`/`test-title-page`/`test-first-hour` 适配改绿；截图。

### A-05 标题菜单极简 + 修「本版新事」rc.9 文案 + 收云游 toast
- 现状：首屏 8 个二级入口平铺（云游/后山秘境/命簿/分享卡/存档/设置/说明/制作名单）；`index.html` 静态文案仍是「本版新事 · 1.0.0-rc.9 更新了什么」（rc.10 已发，JS 没改按钮字样）；常驻 toast「云游·御剑已接入主游戏·点此御剑入山」。
- 改：首屏只留 **继续命途**（有档时高亮）+ **新开一世** + **更多 ▾**（展开：存档、设置、说明、制作名单、分享卡、命簿、云游、后山秘境）；更新笺并入页脚一行小字或更多里（保留功能，文案随 `site_news.js` 版本自动更新，修 rc.9→rc.10 硬编码）；去掉常驻云游 toast（入口进更多；可保留首次进游戏一句轻提示，仅一次）；页脚合规入口（适龄 12+/健康忠告/用户协议/隐私政策/第三方授权）收小可点。
- 验收：首屏可见按钮 ≤6（继续/新开/更多/更新笺/页脚合规…）；更新笺显示当前版本号；无云游 toast；`test-title-page` 适配；截图 before/after。

### A-06 删「修行路线·择路」四选一
- 位置：`o_pick`（18 岁「你要往哪边用力」剑修/丹修/符修/体修）及其 flag/后续判断（grep `o_pick`/`sect`/`择路`/`修为路线`/`daoxiu` 类）；数据 `src/data_chapters.js` 或 `life.js` 的 OPENERS/首章脚本。
- 改：整张卡删除；不再写入"择定剑修"等 flag；旧档里有该 flag 的只读兼容（不展示、不报错）；"玩法路线靠行为自己形成"：人物/命簿面板显示倾向读数（如 丹道/剑道/符道/体修 的百分比，由行动统计派生），不承诺"择定"；事件里不再出现无行为后果的元选择。
- 验收：18 岁不再弹择路；grep 无该卡；旧档载入不崩；人物面板有倾向读数（或明确留到 B 批）；`test-*` 适配；截图。

### A-07 命格改抽签
- 位置：`index.html`/`src/main.js` 的 `#fate-pick`（3 张并排：福缘深厚/情种/丹心，细看三张/换三张/跳过/就定这个命格）；`data_fates.js` OPENERS；`openFates` 相关。
- 改：删 3 张并排大卡与"细看三张/换三张/跳过"；新抽签 UI：签筒/纸签（墨色+暖金）→「摇一签」→签落动效→翻开**一张**命格（名 + 1–2 句命数话 + 效果）；不列池子、不展示全部；最多「再摇一次」1 次；「就定这个命格」→确定；抽到后不可改；已抽到的命格进图鉴/命簿可查；配轻音效（可复用现有合成音/新 sfx 候选）；reduced-motion 降级为快速翻牌。
- 验收：首屏/开局不再出现 3 张并排命格；流程 ≤3 步；无命格池列表；抽后不可改；`test-fates` 适配绿；截图 before/after。

### A-08 出身改抽签 + 锁定项（第二世解锁）
- 位置：首卡「你从哪儿来」`k_*`（4 条等宽出身：山里人家/镇上商户/没落的书香/无姓孤儿；`data_firstrun.js`/`life.js` 的 FIRST）；`test-first-card`。
- 改：展示出身槽位（已解锁可摇/可选；未解锁置灰+条件文案，例：「剑冢守墓人 · 第二世解锁」「云游散修 · 完成第一世任一大限解锁」「丹房学徒 · 丹道倾向≥…」——条件自定 2–3 个锁）；「摇一签」从当前已解锁里抽 1 个（或"自选已解锁"）；最多「再摇一次」1 次；抽/选完后**再揭示**出身故事（1–2 句 + 加成说明）；UI 换签文/纸笺样式（非等宽大条）；需有"已完成世数"存档口径（`meta`/localStorage，已有可复用）。
- 验收：首卡无 4 条等宽直选；有 2–3 个锁定槽+条件；有摇签路径；选后揭示故事；新档默认 4 个里部分解锁（至少 2–3 个可选）、锁 1–2 个；老档兼容；`test-first-card` 适配；截图。

### A-09 测灵根延后 + 仪式感演出
- 位置：`state.spirit` 未测时的自动 `fogTo('plaza')` + 自动弹测灵根（`src/scenes.js` 首局流程 / `panorama` 叩门后）；`src/spirit.js`（测灵根结果计算/面板）；场景热点「测灵石 · 按手其上」。
- 改：① 进宗后**不自动**弹、不自动传广场；改 HUD/目标提示「去宗门广场 · 测灵根」，玩家自己走到广场点「测灵石 · 按手其上」才触发（可提供"去广场"按钮但需点击）；② 点后播 3 段演出（约 6–8s，可点击/空格跳过）：镜头推近测灵石特写（模糊→清晰、石纹亮起、环境音）→ 手按石上、五行光粒/石纹按金木水火土逐条点亮、光柱/铭文亮起 → 灵石一震、结果面板**分步**浮现（灵根名→品级→五行条逐条长出→本命法器/渡劫加成→分派峰名+旁白）；配 sfx（至少 3 个节点）；reduced-motion 降级（直接分步，不抖动/不缩放）。
- 验收：进宗后 30s 内不自动弹测灵根；点击后结果出现前 ≥5s 演出（跳过除外）；有光效/镜头/音效/分步；双视口截图+录屏；`qa-walk` 适配（自动走"去广场点测灵石"）；旧档已测的跳过。

### A-10 立绘恢复旧库（"之前那么多立绘"）
- 位置：`src/scenes.js` `portraitUrl()`（约 L395）、`portraitIsH04r()`、`portraitSrcset()`、`portraitFbAttr()`、`portraitAttrs()`；`W7B3_PORTRAITS`（约 L329，`ready:true`）、`H04R_PORTRAITS`（约 L290，`ready:true`）。
- 改：① `portraitUrl()` 末尾恢复旧兜底：`return './assets/npc/' + art`（仅当旧文件存在——85 张旧库 tracked 且线上 200；`dist/assets/npc` 已含 85 张；构建剪枝别排除）；② 先把 `W7B3_PORTRAITS.ready=false`、`H04R_PORTRAITS.ready=false`（文件/映射保留，可回滚）；③ 出对比图 `docs/review/r31/portraits-compare.png`（旧 vs w7 vs h04r，12+5 人）供用户挑；④ 人物志/命簿/事件卡走同一 `portraitUrl`，自然全恢复；⑤ `H04R` 里 `chen` 的映射保留文件但默认不生效（陈执事显示 `elder_danfeng.png`）。
- 注意：旧数据里 周砚/沈三 共用 `b_01.png`、8 个新人物（苏持 a_02 / 姜蘅 a_10 / 阿拾 b_08 / 石大壮 b_09 / 洛清 c_06 / 宋绫 c_07 / 顾青 c_08 / 阿九 c_09）与旧人物同图——先按旧图显示，对比图里注明"重复待定"，B 批再定（如需给周砚/8 新人单独 W7/重画）。
- 验收：人物志 54 条全部有图（无「立绘暂缺」/首字，除真的无图者）；陈执事=旧写实 `elder_danfeng.png`（对比用户图十五）；周砚/沈三同图注明；`qa-walk` 截图；对比图交付。

### A-11 事件 UI 视觉小说化（通用样式 + 首章 16–22 岁 10–12 张）
- 位置：`src/scenes.js` 的 `openEvent`/`paintEventCard` 一带（`panelRoot.innerHTML = <div class="panel ev-panel ...">` 约 L8917+；`ev-opts`/`yc-card` 选项渲染；`style.css` `.ev-*`/`.yc-card`/`.d4-opt-card`）；事件数据 `data_*.js`。
- 改（先把通用层做好，再套首章 10–12 张）：
  - 布局：全屏场景图打底（`card.scene` 或 `card.img`；缺省按地点 `scene` 取场景图）；事件框/对话区在下方（半透明墨色/纸色，最大宽约 760–880px，居中或贴下），文字**逐句**出现（点/空格/回车推进；可一键显示全句）；顶部只留极简「第 X 张 · 阶段 / 地点 / 岁数」小字；去掉原来大卡片居中堆叠 + 4 条等宽大按钮。
  - 人物：有 `who` → 显示该人物立绘（用 A-10 的 `who→art` 映射：`who` 可为人物 id 或姓名，经 `PEOPLE` 查 `art`；也可事件自带 `art`），立绘放左/右下（约 300–420px 高，半身/头肩），配姓名牌；无 `who` → 只场景+旁白；同一张卡最多 1–2 人。
  - 选择：**右下角小按钮**（竖排 2–4 个，宽约 260–320px，带数字键 1–4 提示与悬停/选中态；可选 1–2 行小字预览后果，不剧透远处）；点击/数字键选择；保留 Esc/返回；不用大横条等宽按钮。
  - 兼容：`sig`/`ledger`/`chapterIntro`/`act` 等标记卡换成新样式（保留信息，不保留旧大卡片外观）；无立绘的老卡不报错；双视口 + 窄屏（390）可用（选择按钮可改底部横排）。
  - 先重写首章 16–22 岁 10–12 张（见 B-01 的清单雏形）：山门登记 → 入宗/身份（A-04）→ 测灵根（A-09）→ 安顿 → 第一件差事（陈执事丹房/小满/青梧）→ 第一笔账/第一份人情 → 入宗第一课（行为选择，非路线）→ 第一个小目标达成（入门 1/7）；每张都有 who/scene/why/具体行为选项/后果与回声。
- 验收：10–12 张首章卡截图（含有人物、无人物、2/3/4 选项各一）；选择区在右下且面积 ≤1/4 屏；逐句推进可用；无「一大段+等宽按钮」旧样式（或老卡已不可达）；对应事件测试/`qa-walk` 适配；录屏 60s。

### A-12 全局弹层收敛（开局 30 分钟）
- 位置：`mind-call`（人物叫住）、`hour-tip`（后山引导）、云游 toast、公告条、`hourModal`、引导气泡等；`syncHourGuide`/`syncHud`。
- 改：开局 30 分钟内除 3 条必要引导（目标指引/第一次账本/第一次测灵根）外不弹任何东西；`mind-call` 改成玩家靠近人物/主动点击才出现（或每 30 分钟最多 1 次且不挡操作）；云游/后山提示只在首次或菜单入口；把"余事/传音"改为玩家主动查看（HUD 红点，不弹）。
- 验收：新档开局 30 分钟非必要弹层 0（用 `qa-walk`/手动计时记录）；`mind-call` 不再自己冒出；截图/日志。

---

## 3. R-31-B 卡片（A 批通过后；可按 A 的实际完成度调整）

### B-01 事件全量审计 + 删改 + who/scene/why 补齐
- 产出 `docs/handoff/EVENT_AUDIT_R31.md`：逐文件/逐卡列出 `id / title / who / scene / why / 处理（保/改/删/合并）/ 理由`；755 卡全量过一遍。
- 删卡标准（用户认可）：无人物且无场景的"随机感慨/纯数值题"→删；对后续零影响的浮空选项→删/并入真实后果；无前因的元选择（择路/命格直选/出身直选等）→删；与人物/门规/章节矛盾的→改/删；保留有真实人物/场景/后果（账/心事/亲疏/寿元/物品）或能牵出 2–3 张连续剧的。
- 目标：755 → 约 620–650（约 15%）；删后同步清 `chains`/`returns`/`openers`/`r25`/`trial` 引用；`verify:chain`、`metrics:content`、`check-chain`、`release:check` 全过；旧档引用到已删卡（存档里 `seen`/`flags` 有旧 id）不崩。
- 补 `who`/`scene`/`why`：`scene` 用 8 个地点 id：`gate`/`plaza`/`library`/`alchemy`/`sword_tomb`/`backhill`/`tribulation`/`mist_forest`；`who` 用人物 id 或姓名（统一优先 id，姓名兼容）；至少覆盖 16–60 岁主路径与 40 条以上人物线；`why` 一句话写进审计表（可作卡片小字）。
- 16–30 岁事件重写（who/scene/why + 具体行为选项 + 后果与回声），与 A-11 首章衔接；数字口径重算后在 LEAD_NOTES 记。

### B-02 事件出场逻辑（"别乱弹"）
- 自动卡冷却：每张自动卡后 ≥1 年或 ≥1 次玩家操作；同人物 2 年内不重复；每 3 年最多 1 张"有分量的选择"；"破境前兆/心魔"只在玩家闭关/行动后；"余事"每年 ≤1 张可忽略；开局 30 分钟最多 1 次"被叫住"。
- 必讲卡（3–4 张线性）与 世界卡（玩家动作触发）分离；年度行动/地点/人物/余事入口 UI 给明确反馈（点了有东西）。
- 验收：用新 `qa-walk` 走首 30 分钟脚本：连弹 ≤1、自动卡间有操作、0 乱弹；可玩性说明（无脑路径也应遇到 1 次斗法/1 次年度行动/1 次余事）。

### B-03 立绘对比图 & 重复人物处理
- 交付 `docs/review/r31/portraits-compare.png`（旧 85 / w7 16 / h04r 5）；周砚/沈三 + 8 个新人物同图问题给出方案（保留旧图注明重复 / 或单独留 W7 周砚等）；按用户挑选结果再启用个别 w7/h04r（默认不动）。
- 新人物若确需立绘：只列清单与规格（不重画全部）。

### B-04 立绘重复/缺失清理 + 陈执事映射核对
- 核对 `PEOPLE` 54 条 art 与旧库 85 张一一对应，无错配；`陈执事→elder_danfeng.png` 确认；H-04R `chen` 映射已失效；`docs/handoff/人物立绘对应表.md`。

### B-05 内容/UI 细节（依 A 后用户反馈调整）
- 测灵根/抽签/出身/命格音效与动效收尾；等待页小提示文案 12–20 条过审；「本版新事」自动版本号；无障碍（reduced-motion/字号/高对比）回归；390 竖屏适配。
- 旧页（后山/云游/风回原/剑狱）与新 UI 的过渡/入口一致；旧页不删不改玩法。

### B-06 文档/交接
- `REPORT_R31-B.md`：删卡清单、前后数字、who/scene 覆盖率、测试、截图；`LEAD_NOTES.md` 记录；口径更新（755→新数）。

---

## 4. R-31-C 收口
- C-01 真人试玩（3–5 人）问题逐条闭环 + 首 30 分钟/首小时剧本回归（`scripts/qa-walk` + 新 `r31-first30` 脚本）；双视口 1440/390 + 录屏。
- C-02 `release:check` 全绿、全测试（含 test-actions/first-hour/first-card/endings/fates/heartdemon/breaking*/check-chain）、`verify:chain`、`metrics:content`；版本 `1.0.0-rc.11`（或按 lead 定）；发布回执 + 线上核对。
- C-03 给用户的"改了什么/还差什么/下一步"清单（对照 20 张截图逐条勾）。

---

## 5. 验收与交付规则
- 每个批次：代码/数据 + `docs/handoff/REPORT_R31-<批>.md`（逐卡：改动文件/行号、before/after 截图、测试输出、遗留）+ `docs/review/r31/*.png`；改前先截 before（rc.10 线上=基准）。
- 先给用户看 R-31-A 的对比图/录屏，再谈合入发布；**不要等用户逐张确认**，但关键决策（旧背景版本、抽签 UI 细样）先出一版图确认。
- 测试命令：`npm run release:check`、`node scripts/test-*.mjs`（26+ 项）、`node scripts/qa-walk.mjs --browser "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --vp 1440 --dist <发布树> --out docs/review/r31/qa`；改动的测试同步适配，不许删断言。
- 红线：不删旧 85 立绘；不删合规入口/旧页/存档；不写 3D；不动 R25 样张；不泄露 token；`app-version`/版本号三处同步（`package.json`、`scripts/release-check.mjs`、`app-version.json`、`THIRD_PARTY_LICENSES.txt`）；发布只走 `scripts/publish.sh`。
- 给用户的话术：每批 ≤10 行 + 链接/截图，不堆术语。

---

## 6. 参考锚点（rc.10；行号会漂，先 grep 再改）
- 标题背景：`src/main.js` L~960–990 `Hr`/`keyart-*`；L~1020–1060 `#title-bg`/`startTitleBg`；`index.html` `#title-bg`/`#title-bg-motion`；旧图 `public/assets/scenes/keyart-v3-a.jpg` + `gate-lite.webp`；新三帧 `public/assets/art/w7/keyart-{title,yujian,backhill}-16x9.webp`。
- 黑屏字卡：`#intro`（`index.html`/`src/main.js` 山门云阶）；`src/scenes.js` `cardOut`（约 L2782）；`style.css` `.cardout*`。
- 首局/身份：`_openFirstRun`、`openFirstRunIdentity`、`#first-run-identity`、`?first=1`；`src/pano.js`。
- 命格：`#fate-pick`、`data_fates.js`、`openFates`。
- 出身/首卡：`data_firstrun.js`/`life.js` FIRST、`k_*`；`test-first-card.mjs`。
- 择路：grep `o_pick`、`择路`、`修行路线`、`sect`。
- 测灵根：`state.spirit`、`fogTo('plaza')`、`spirit.js`、场景热点「测灵石 · 按手其上」。
- 立绘：`src/scenes.js` `portraitUrl`（~L395）、`W7B3_PORTRAITS`（~L329）、`H04R_PORTRAITS`（~L290）、`W7B3` artMap/hintMap；事件立绘 `card.art` 处（~L8905）；`PEOPLE`（`data_people*.js`，`art` 字段）；旧库 `public/assets/npc/*.png` 85 张、`w7/` 16、`h04r/` 24。
- 事件卡：`openEvent`/`paintEventCard`（`src/scenes.js` ~L8800–8970）、`.ev-panel`/`.yc-card`/`.d4-opt-card`；`data_*.js` 的 `who`/`art`/`scene`/`body`/`opts`。
- 弹层：`mind-call`、`hour-tip`、`syncHourGuide`、`hourModalOpen`、云游 toast。
- 现有测试：`scripts/test-first-card.mjs`、`test-title-page.mjs`、`test-fates.mjs`、`test-first-hour.mjs`、`test-actions.mjs`、`qa-walk.mjs`。
- 数字口径：事件 755 / 中文 385,679 / 开篇 68 / 回响 72 / 单世 129 卡 / 纯读 77–80（删改后重算）。

---

## 7. 直接可转发的话（给接手 lead / 团队）
> R-31 来了，先读 `docs/handoff/OPTIMIZATION_PLAN_2026-12-23_REBUILD.md` 和 `docs/handoff/DISPATCH_R31_REBUILD.md`（12-23 用户 20 张截图反馈，已拍板）。核心：**先改第一眼和进入流程，不再动后台系统**；3D 宗门不做；旧立绘全恢复不删。
> 先做 **R-31-A**（A-01…A-12）：首页旧动态背景 + 等待页（进度条/跑动小人/提示）+ 删黑屏字卡 + 性别昵称提前 + 标题极简 + 删择路 + 命格抽签 + 出身抽签+锁定 + 测灵根延后+演出 + 立绘全回旧 + 事件对话化（首章 10–12 张）+ 弹层收敛。
> 每卡 before/after 截图 + 测试；A 批先发对比图/录屏给用户看再合入；B 批做事件全量审计删改（755→~620–650）+ who/scene/why + 出场节流；C 批真人试玩+回归+发布。红线：不删旧立绘/合规/旧页，不写 3D，不动 R25。
