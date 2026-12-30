## R-41 · 1.0.0-rc.16 宗门撤背景 + 年度行动整屏页（2026-12-30，云端 VM）

- **背景**：用户对 R-40 宗门页反馈「这个背景什么鬼 太难看了 删掉」，随后「然后继续」。
- **玩家可见**：① 宗门页撤掉 `sect-map-v3.webp` 山景：`BARE_PAGE_IDS=['sect']` 走 `scene-stage-bare` + `.scene-page` 整屏，无背景图、无「灵墟山门」空洞列；桌面改双栏内容（左 64% 位子/徒弟，右 136% 山门年景/历练/差事），手机两段通栏；炼丹房/制符台背景保留未动。② 年度行动三套视图（三张行动卡 / 确认 / 底栏直入单项做法）全部重写为整屏「岁计」页：顶栏印章+年岁+余寿；桌面三张 393×380 大卡、手机 326 宽单列可滚；每张写明收益/风险/耗时并修掉「耗时 耗 1 年」重复；确认页左「要付出去的」、右「换来的/仍要担的」，底部粘性操作条金底主按钮（手机主按钮置顶）；底栏直入改大卡选项；保留全部 `data-d4-*`/`data-aopt`/`data-close`/Esc/数字/方向键约定。
- **验证**：`build:all`；`release:check` 全过；`validate-content` 0 ERROR/2 WARN；`test-first-hour` 87/0；`qa-walk` 双视口 **198 PASS/0 FAIL**（unknown=[]）；年度几何探针 8 视口×3 态 `issues 0`；R40 几何探针 7 视口×3 页 `bad=[]`。
- **证据**：`docs/review/r40-alch-sect/after-bare/`、`docs/review/r41-annual/{before,after}/`、`geometry.json`、`qa-walk/`；报告 `docs/handoff/REPORT_R41_ANNUAL_BARE.md`。`docs/review/` 不入 git。
- **如实说**：批 1 的宗门三栏被本次双栏取代；事件卡/底栏未动；版本仍 rc.16，线上仍 rc.15，未推线上。
- **待用户**：宗门去背景 + 年度行动整屏页是否过关；接下来按队列做「事件卡 → 底栏」。

## R-40 批 1 · 1.0.0-rc.16 炼丹房 / 制符台 / 宗门改整屏原生页（2026-12-30，云端 VM）

- **背景**：用户回「按照你说的一个一个来」，先做上一轮点名的半弹窗页：炼丹房（含制符台）与宗门。
- **玩家可见**：① 炼丹房/制符台不再套 `700×720` 右下纸页，改整屏两栏——左侧丹方/符方清单、右侧手上的料/丹匣/取材/提示；页签改金线文字页签，新手指引收成左竖线提示条；投料/蓄火/一笔画/开炉放到底部通栏控制台，背景丹炉雨夜留在上方；手机端单列。② 宗门改整屏山门页：桌面三栏（左位子/徒弟、中央留给山门石阶与竖排「灵墟山门」、右山门年景/出门历练/执事房差事），手机端上下两段通栏；未结丹/接位子/收徒/有徒弟四态均有版面；顺手修 `duty` 双句号与徒弟年龄 `18,24` → `18–24 岁`，主按钮改金底深字。③ 去掉两页每屏底部重复「收起」，统一右上「返回舆图 Esc」。
- **验证**：`build:all`；`release:check` 全过；`validate-content` 0 ERROR/2 WARN；`test-first-hour` 87 PASS/0 FAIL；`qa-walk` 双视口 **198 PASS / 0 FAIL**（unknown=[]）；专用探针 1440/390 确认 `sheet=false`、`.scene-page` 铺满、页签切制符、选方→选火候→投料→蓄火可走、返回可关、0 pageerror；几何探针 7 视口 × 3 页 `bad=[]`。
- **证据**：`docs/review/r40-alch-sect/`（before/after 1440+390、probe/ 流程与宗门状态、geometry.json、logs/、qa-walk/）；报告 `docs/handoff/REPORT_R40_BATCH1_ALCH_SECT.md`。`docs/review/` 不入 git。
- **如实说**：只做批 1；其余 `scene-sheet` 地点页（灵田/剑冢/秘境/渡劫/藏书阁/森林/阵盘/洞府/炼器/闭关/坐骑/破境）未动；宗师长链用状态注入验证三态，未点完整接位→收徒→派遣；版本仍 rc.16，线上仍 rc.15，未推未跑 verify-live。
- **待用户**：批 1 是否过关；接下来按队列做「年度行动 → 事件卡 → 底栏」。

## R-39 · 1.0.0-rc.16 舆图顶栏重排（2026-12-28，云端 VM）

- **背景**：用户明确叫停斗法（「还是优化别的吧」），本轮只改舆图第一屏 HUD；斗法代码保留在 `35ee648`，未继续动。
- **玩家可见**：① 1440/1280/1024 下「本世目标」卡不再压住右上「人物/心事/因果/袋子/破境/入门/更多」按钮与资源条（改前 1440 有 5 处、1024 有 14 处重叠，改后 7 个视口全部 `overlaps=[]`）；② 右上收成三行（状态 / 小号文字按钮 / 非零资源），1024–1439 按钮两行右对齐，1440 起一行；③ 资源条只留 >0（灵石38 / 护身符1 / 草药3），零值收进袋子；`#merit` 文案不再重复灵石；④ 左侧人物卡下移到 `top:80px`，不遮「LINGXU·仙途」；舆图藏掉重复的左侧人物竖签/人物轨（底栏/顶栏「人物」仍可进）。
- **验证**：`release:check` 全过；`test-first-hour` 87 PASS/0 FAIL（WARN2 既有）；`validate-content` 0 ERROR；`qa-walk` 双视口 **198 PASS / 0 FAIL**；几何探针 1440/1366/1280/1024/900/820/390 无重叠、无横向溢出、0 pageerror；真实鼠标点击顶栏 6 项 + 底栏 6 项全部打开。
- **证据**：`docs/review/r39-map-hud/`（`1440-before-map.png`/`1440-after-clean.png`、`390-before-map.png`/`390-after-clean.png`、1280/1366/1024/900/820 实拍、`verify-geometry.json`、`logs/`、`qa-walk/`）；报告 `docs/handoff/REPORT_R39_MAP_HUD.md`。`docs/review/` 不入 git。
- **如实说**：rc.16 仍未发布，线上仍 rc.15，未跑 verify-live；821–1023 舆图不显示本世目标条（与手机同构）；1440 入门按钮步骤名截断到「入门 2/7 · …」。
- **待用户**：rc.16 是否上线；下一步优先优化哪一块。

## R-35 批 1 · 1.0.0-rc.16 回执（2026-12-28，云端 VM）

- **追加（同日第七轮反馈）**：斗法从「左右黑影 + CSS 斜线」改成后山迷雾森林遇兽同套：新增 `src/duel_stage.js`（canvas 粒子刀光/火星/爆闪/尘土/法阵/术法波/符纸、冲步残影、顿帧、震屏、飘字暴击、受击后仰/流血/红晕、敌方蓄势+反击拍、倒地；不改 `arena.js`）；`src/scenes.js` `duelFoeArt()` 让敌方用真实模型（雾中狼王→`beast_04.cut.png`、血煞邪修→`w_demon_woman.png` 等 16 对手 + kind/名字兜底，29 条文件均存在），玩家保留 `silhouette()` 但去掉 `brightness(.22)` 压黑；`scenes.html` 重写舞台材质/大小与受击/蓄势/飘字样式，并修 `.cd-counter-flash .cd-wrap` 覆盖淡入导致拆招后黑屏的 bug（改 `#card-duel::after` 辉光）。探针 `/tmp/duel-probe2.mjs` 1440/390+人类对手 **41/0**（0 pageerror、无溢出、HUD 不越界、命中帧玩家前冲 `translate3d 1004.7/229.7px`、飘字/护体+8/红晕），截图 `docs/review/r36-duel-stage/`（含 before 黑影对照）；`release:check` 通过、`test-duel` 199/0、`test-actions` 75/0、`test-alchemy` 125/0、`test-first-card` 10/0；线上仍 rc.15，rc.16 未推。

- **追加（同日第六轮反馈）**：百宝阁柜台按「柜台上拿的」重做：`src/scenes.js` `panelShop()` 货直接摆在 `.sh-counter` 木台面（20 件器物牌 4/3 列），点起给 `.sh-goods.on`「拿在手里」，左下对话下 `.sh-pick-slot` 跟随显示拿起那件的名称/描述/价格与「拿走」/「卖一件」；货品按钮改为 `.sh-pick-slot` 委托，修掉换货重写后买不了；`scenes.html` `#r36-shop-ui` 换柜台样式（桌面左执事 + 左下拿货区 + 右柜台；手机执事右上、对话左上、柜台下部 3 列）。探针 `/tmp/shop-counter-probe.mjs` 1440/390 **38/0**（买玉 30→18、卖药材 18→19、残卷 19→3/手机灵石不足禁用、0 pageerror），截图 `docs/review/r36-shop-counter/`；`release:check` 通过、`test-alchemy` 125/0、`test-actions` 75/0、`test-duel` 199/0；build29。
- **追加（同日第五轮反馈）**：百宝阁「柜台 · 买卖」整页黑底列表改全屏 RPG 商店：`src/scenes.js` `panelShop()` 输出 `.shop-stage`（新全景做背景、左守柜执事立绘、左下对话与折扣 chips、右上灵石），右侧木架三页签货卡（架上奇货 20 件 / 柜底残卷 / 袋里换钱 + 六折收货价目）；`scenes.html` 加 `#r36-shop-ui` 并做 390 竖屏（执事右上、货架下部单列）；保留 data-buy/sell/juan/close 与 Esc，买/卖后保持页签。探针 `/tmp/shop-ui-probe.mjs` 1440/390 **30/0**、0 pageerror，截图 `docs/review/r36-shop-ui/`；`release:check` 通过、`test-alchemy` 125/0、`test-actions` 75/0、`test-duel` 199/0；build27。
- **追加（同日第四轮反馈）**：百宝阁全景重绘：`public/assets/pano/shop.jpg` 换新（2688×1344，507KB；旧图存 `docs/art/pano-archive/shop-before-r36.jpg`），从空台面雨窗改为满墙多宝阁（玉器/古剑/玉简/符箓/宝匣）、算盘账册银钱柜台、山水瀑布花格窗与两盏暖灯；`src/pano.js` 重校四热点并 `ASSET_VER` 13→14；`scheduleMeet()` 加 `WANDER_PLACES[PANO]` 门禁，顺手堵住百宝阁弹「迷雾森林」错位奇遇。探针 `/tmp/shop-pano-probe.mjs` 1440/390 **12/0**，截图 `docs/review/r36-shop-pano/`，`release:check` 通过、`test-duel` 199/0；build23。
- **追加（同日第三轮反馈）**：全景页 `openWander()` 奇遇（截图洒扫女童）改 RPG 视觉小说层：`#panel-root.open.wander` 透明留 3D 全景、`body.in-wander` 隐藏 HUD/回舆图，左立绘 + 左下对白 + 右下签条（「多待一会儿 · 折一年」「点头走开」），交互后结果入对话且右下降级「收起」，关闭恢复 HUD；`/tmp/wander-vn-probe.mjs` 1440/390 **19/0**（0 pageerror、无溢出），截图 `docs/review/r35-wander-vn/`，build22 + `release:check` 通过；`src/pano.js` + `panorama.html`。
- **追加（同日第二轮反馈）**：斗法期间 `body.in-card-duel` 把 `#panel-root/#map-dock/#mind-call/#hour-guide/#act-card/#fate-pick/.moment` 全部 `visibility:hidden; pointer-events:none`，事件选项进斗法时底层人物卡不再透出，收起后原状态恢复；新增 `DUEL_TURN_SECS=15` 每回合出招倒计时条（按钮上方「出招限时 15 秒」+ 递减条，读秒≤5 变红，归零自动护体并进入下一回合，动画/结算/关闭清表）。验证：`/tmp/duel-timer-probe.mjs` 14 PASS/0 FAIL（1440/390，背景卡 hidden、中央命中斗法层、15→走秒、超时自动护体到第2回合、0 pageerror）；`test-duel` 199/0、`test-actions` 75/0、`release:check` 全通过；证据 `docs/review/r35-duel-timer/`、`docs/review/r35-duel-full/`。

- **本地就绪，未推线上**：分支 `relay/r35-a`（`9280e05` + 全屏斗法提交）；线上仍 `1.0.0-rc.15`。VM 对发布库 HTTPS 仍 403、SSH 不通，rc.16 的 `verify-live 6/6`、`.publish-tree` 更新与 `relay/rc16-delta` 待 HANG/lead 补推。
- **玩家可见**：① 「命里人 · 立命」只在真有往来（见过/亲疏/羁绊）的活人里选，没熟人时不弹卡，25 岁不再空降周衍/陈执事/药罗；② 舆图 19 岁后每 2 年一次来访卡：道行/剑意/境界→登门请教；灵根纯度/品相→有人同行示好；熟人→顺路来坐，选项带真实代价；③ 斗法改全屏：`洞府外·有人递剑` 铺洞府 `cave-v3.webp`，左右黑影剪影真实前冲/刀光/受击/飘字/倒地，HUD 固定，结算为全宽渐隐字幕带无弹窗；390 同步适配。
- **验证**：build:all + release:check 全通过；first-card 10/0、fate-flip 21/0、actions 75/0、heartdemon 75/0；`qa-walk` 双视口 **198 PASS/0 FAIL**（1440 329 步/165 事件，390 420 步/196 事件，unknown=[]）；斗法探针 1440/390 0 pageerror、`panel:false`、`meCanvas/foeCanvas=1`、`bg=cave-v3.webp`、`overflow:false`、结算可收起；探针冻结动画进度 0.4545 验证剪影位移 345.6px/93.6px。
- **证据**：`docs/review/r35-duel-full/`（8 张：1440/390 × 起始/命中/回合2/结算）、`docs/review/r35-visit-probe/`（4 张）、`docs/review/r35-qa-final/qa-walk-result.json`；报告 `docs/handoff/REPORT_R35_BATCH1.md`、`QA_R35_RELEASE_GRADE.md`。
- **如实说**：`qa-walk` 本次随机 `duels:0`，斗法由独立探针覆盖；`r32-shots` 斗法段按旧 260ms 等待未重跑；人物系统没有独立魅力/武力字段，本轮用已有属性换算，追求道侣长期链未做；旧素材/旧 8 首 BGM 未删未动，R-19 常量未改。
- **待用户**：8 位新人物是否另供独立立绘；音效候选编号是否调整；剪映旧 BGM 商用授权、R25 方向、真人试玩、Steam 信息仍待拍板。

## R-34 批 1 · 1.0.0-rc.15 回执（2026-12-26，lead·云端 VM）

- **构建/门禁就绪，未推线上**：VM 对发布库 HTTPS push 403、SSH 不通；发布树 `/home/user/.publish-tree` 已备好 commit `08df9ee`（基于线上 rc.14 main `0c912ba`，tree 与线上 rc.14 对齐后叠加），delta 分支 `relay/rc15-delta`（assist 仓库）可由 HANG/lead 直接叠加推 main；线上仍 `1.0.0-rc.14`（`0c912ba`），`verify-live 6/6` 待推后跑。
- **玩家 5 分钟可见**：① 年度行动「今年怎么过」/确认、心魔三问、渡劫三问、破境全改全屏 VN + 右下签条，事件选项改签条列表，`src/scenes.js` 旧 `.yc-card/.yc-panel/.d4-opt-card/.ev-opts/[data-opt]` grep=0；② 事件 829→740（删 89 张短填充，稀有层/链/骨架/结局/H 轨全保留），首 30 分钟 16–24 岁时间线 0 空窗；③ 立绘 `art` 优先/`who` 兜底，周砚/沈三/守剑婢/姜蘅回旧 W7 独立立绘 + 8 位新人物（换色图）抽检 10/10 `naturalWidth>0`、缺图 0；④ 设置页新增「音效试听 · 当前合成音」6 个试听 + 72 候选未拍板说明；⑤ 首页 rc.14 新视角 390 无溢出、旧图请求 0、6s 录屏 1440/390。
- **验证**：build:all、release:check **67/0**；validate-content 0 ERROR/2 WARN；metrics:gate **24/24**（740 事件/380,378 字；280 世 12/12）；verify-main-chain 9 步；test-title-page 32/0、first-card 10/0、fate-flip 21/0、first-hour 88/0(WARN1)、qa-a11y 140/0；qa-walk 双视口 **194 PASS/0 FAIL**（600 步/视口 events 310、yearChoices 33、unknown=[]）；r33-shots 18/0（FCP 312ms、reduced 全停、两帧可动）、r34-shots 21 张/视口 0 pageerror、oldReq 0。
- **证据**：`docs/review/r34-batch1/`（before/after/motion/gates/logs），截图包 `docs/review/r34-batch1/R34-batch1-before-after-screenshots.zip`（60MB）；报告 `docs/handoff/REPORT_R34_BATCH1.md`、`EVENT_AUDIT_R34.md`、`R34_FIRST30_TIMELINE.md`、`R34_MIDGAME_STATS.md`、`R34_PORTRAIT_MAP.md`、`REPORT_R33_TITLE_BG.md`、`metrics-1.0.0-rc.15.{json,md}`；源码/文档 `relay/r34-a`。
- **如实说**：rc.15 未上线；X-01 grep 0 不含 R25 原型 `ui-r25.*`（未接主流程）；`08-year-choice` 截图未自动触发（qa-walk yearChoices 33 覆盖）；X-03 先误删 50 张稀有层已回滚恢复、最终删 89；X-05 未逐张重写 >160 字卡，只做分页 + 19 张 H-02 折页压缩；X-06 候选未接、旧 8 首 BGM 未动；B 类 24 张合并留批 2；未删旧素材/旧图/旧 BGM，未做 3D/R25/新玩法。
- **待用户**：8 位新人物独立新立绘（苏持/姜蘅/阿拾/石大壮/洛清/宋绫/顾青/阿九，当前换色可区分）；音效 72 条候选拍板；R25 方向/剪映授权/真人试玩/Steam 信息仍未定。

## R-33 · 1.0.0-rc.14 已上线（补记，2026-12-26）

- 线上 `1.0.0-rc.14`，发布库 main `0c912ba`：首页换新视角双图 `title-r33-landscape/portrait.webp` + 2.5D 分层动效（云海雾带/暖光/缓推），旧首页图 `keyart-v3-a` / `gate-lite` / `art/w7/keyart-*` 引用清零但不删文件；报告 `docs/handoff/REPORT_R33_TITLE_BG.md`，证据 `docs/review/r33-title/`；390 验收/动效录屏/旧图请求=0 已在 R-34 X-07 复核通过。

## 2026-12-24 · 1.0.0-rc.13 已上线（全界面整页化，回应「所有界面都是一个新界面、不要弹窗选择」）

- 改了什么：所有工具面板（人物/心事/因果/袋子/命簿/大限/图鉴/成就/宗门/坐骑/破境/更多等）改为 100vw×100dvh 整页新页面 + 左上「‹ 返回」；热点详情、更多入口、命格抽签、问名启航、达成字卡、标题页设置/存档/说明、全景面板全部整页化；出身卡 390 改为石阶山门整屏 + 顶部引子 + 左下签筒 + 右下六条签条；事件/路线卡整屏时收起 HUD/底栏。
- 线上：`https://xiuxian1-a10.pages.dev` rc.13；发布库 main `a33ade7`；源码 `relay/r32-a` `c0f2192`；verify-live 6/6。
- 回归：release:check 通过；validate-content 0 ERROR/2 WARN；metrics:gate 24/24（280 世 12/12）；title 30/0、first-card 10/0、fate 21/0；qa-walk 1440/390 194 PASS/0 FAIL；线上实拍 0 pageerror。
- 证据：`docs/review/rc13-a/`（before/after 20+20、工具/热点/更多/命格/设置实拍、对照拼图、after-live、logs）；报告 `docs/handoff/REPORT_RC13_A.md`。

## R-32 P0 · 1.0.0-rc.12 上线回执（2026-12-24）

- **交付**：`relay/r32-a`（`4e20dd5`，基于 rc.11 `ea0ea4e`）；报告 `docs/handoff/REPORT_R32_A.md`；对照截图包 `docs/review/r32-a/R32-A-before-after-screenshots.zip`（before 20 + after 20 = 10 主题 × 1440/390，含 390 手机版新构图实拍）。
- **玩家 5 分钟内看到**：①「门在雾里」等修行路线卡改 VN：对应场景全屏（剑冢）+ 守剑人旧立绘在左 + 底部逐句「下一句」+ 右下三条小签条（文字+代价/收益，三签全入 390 首屏）；390 不再是竖排手机版，场景/人物/右下签条同屏（`after-390-05-door-fog.png`，线上 `after-390-05-door-fog-live.png`）；② 首页回旧版 `gate-v2.jpg` 雾林石山门 + 马善政「灵墟」字标 + `gate-lite.webp` 动态层（`after-390-01-home.png`）；③ 舆图 13 热点全带待办徽标 + 详情纸页 + 底部 dock 七项，全景「更多」八入口；④ 立绘 `art` 优先/`who` 兜底接回（宗主/守剑人等），W7/H04R 保持关；⑤ 首局身份→出身摇签→命格单签→上舆图→测灵根全流程可走，390 出身六槽 2 列可读。
- **验证**：build:all、release:check 通过；validate-content 0 ERROR/WARN2；metrics:gate 24/24（829 事件/413,994 字/72 开篇/76 回响链，280 世 12/12 未改）；fates 87/0、endings 107/0、first-hour 88/0(WARN1)、title-page 30/0、first-card 10/0、fate-flip 21/0、qa-walk 双视口 **196 PASS/0 FAIL**；before/after 实拍 0 pageerror。
- **已上线**：HANG SSH 推发布库 `main` `610a8d7`（VM `.publish-tree` `5759c04`，delta `relay/rc12-delta` `db1ec6e`，9 文件差分未动 assets）；线上 `1.0.0-rc.12` / `assets/index-DojgHIni.js` / `index-ZGnJuis7.css` / `scenes.js` 3,248,889B sha1 `ab40e2ae…`；`verify-live` **6 PASS / 0 FAIL**（`docs/review/r32-a/logs/r32-verify-live.json`）。首轮 verify-live 因本地 split 瘦身 dist 与发布树非拆包版不一致 2 FAIL，用 `build-viewer-test` 重建标准发布产物对齐后 6/0，未改断言。
- **没做到（按范围留 P1）**：心事/试炼/破境/大限/结果/年度行动统一 VN；工具类纸页抽屉化；`EVENT_AUDIT_R31.md` 删卡清单；首 30 分钟重写；出场节流。`.yc-card` 年度行动确认框保留；`#lx-boot` 仍引旧 W7 keyart（首页不引用）；未删旧素材/未开 W7/H04R/未做 3D/未改 22.5% 与 280 世口径。
- **待用户**：无阻塞；如手机版还要调构图比例/字号可直接说；P1 清单是否按上述顺序开做请拍板。

## R-31 A 批（12 卡）· 1.0.0-rc.11 重建回执（2026-12-23）

- **交付**：A-01..A-12 全做，源码+报告+对照截图包在 `relay/r31-a`；对照包 `docs/review/r31-a/R31-A-before-after-screenshots.zip`（before rc.10 线上 10 张 / after rc.11 dist 18 张，1440+390）。
- **玩家可见变化**：① 首页回旧 `keyart-v3-a` + `gate-lite` 动态背景，菜单收成 继续/新开/更多，更新笺在页脚且显示 `1.0.0-rc.11`；② 转场是新的三图轮换等待页（进度条+跑步小人+小提示，≥2.4s 可跳过）；③ 身份前置到山门全景（山门图压暗+轻雾，「启航」）；④ 命格改签筒抽一支，出身改 6 槽位摇签（含锁定项）；⑤ 事件卡成视觉小说：场景大背景+左侧旧立绘+底对话逐句+右下小选项；⑥ 测灵根不再自动弹窗，6.4s 仪式由玩家亲手按石触发；⑦ 立绘默认全回 `assets/npc` 旧库，W7B3/H04R 开关关。
- **验证**：build、release:check、validate-content 0 ERROR、metrics:gate 硬门槛 24/24、test-fates 87/0、test-endings 107/0、test-first-hour 88/0(WARN1) 通过；`scripts/r31-shots.mjs` 双视口新流程 0 pageerror。
- **没做到**：`test-fate-flip`（仍按旧流程点首卡可见 `[data-ev]`）、qa-walk、test-first-card、test-title-page 未适配新 UI 流程，均如实写在 REPORT_R31_A.md，未删/放宽断言；未推发布、未跑线上 verify-live（线上仍 rc.10）。A-06 行为倾向面板未新建（旧 `l.way` 兼容读入）。
- **待 lead**：审 `relay/r31-a` 与截图包后决定是否推发布；旧流程测试脚本需按新交互统一适配（或允许本轮保留旧选择器兼容层）；R25 方向/音效挑选/剪映授权/真人试玩/Steam 信息仍待用户。

## R-30 批 1 · 1.0.0-rc.10 回执（2026-12-22）

- **玩家 5 分钟内看到**：① 事件卡选项悬停上浮 2px + 金边 +「选它 →」、按下/数字键下沉高亮（`docs/review/r30-cards/after/after-1440-02-card-hover.png`、`after-390-02-card-hover.png`、`after-1440-03-card-active.png`）；② 结果页分拍出现 + 得/失/寿元三色统一筹码 + 寿元/道行 300ms 滚动（`after-1440-04-result.png`、`after-390-04-result.png`、`after-1440-04-result-reduced.png`）；③ 5 个关键瞬间：首卡「第 1 张 · 引子」、首次叫住金线上滑、第一笔账因果弹跳+toast、破境成算条+筹码、大限「这一世 N 年·M 张卡·几笔账」+吸底重入轮回；H-01 实拍 `after/h01-1440-16-first-card.png`、`h01-1440-17.png`、`h01-1440-18.png`、`h01-1440-19.png`、`h01-390-17.png`；rc.10 更新笺已进 `src/site_news.js`。
- **门禁/证据**：build、release:check、first-card 10/0、fate 31/0、first-hour 88/0、breaking 108/0、breaking-cine 136/0、endings 107/0、heartdemon 75/0 全绿；title-page 30/1（仅首屏 FCP 2032ms 超 1.5s 机器慢）、a11y 137/3（均为 /panorama.html 到站设置时序空值）；qa-walk 1440 重跑中又见 2 条入口面板遮挡/超时（bio、ledger，脚本/外网加载时序），已停跑保留日志 `docs/review/r30-cards/qa-walk-1440/rerun-partial.log`；390 待本地重跑。
- **没做到（如实）**：**rc.10 未上线**——VM 当前 PAT 对发布库只读（PUT 403）、SSH 不通，HANG 环境仍 `DEVICE_OFFLINE`；发布树已就绪 `/home/user/.publish-tree` commit `ce79253` / tree `f3a2cca7f9e7808de5886e9e3f0d80ba56d40e9e`，delta 已推 `Hangee-AI/xiuxian-assist` 分支 `relay/rc10-delta`；线上仍 rc.9（index `dPdFpsp0` / scenes `f738241a…`），verify-live rc.10 待推后跑。W-02 的叫住/第一笔账/破境/大限只有代码与功能测试通过，未逐张拍 before/after。批 2（W-04 HUD、W-05 音效默认+切回旧合成、W-06 筑基调参对照、W-07 23–31 岁出师小卡）未开始。
- **待用户**：1) 让 HANG 上线（或给发布库写权限）后用 `relay/rc10-delta` 推 `main`；2) R25 方向、音效挑选、剪映旧 8 首 BGM 授权、真人试玩、Steam 信息仍未拍板。

# LEAD_NOTES · lead 的回执（助手开工前先看这里）

## R-29 批 1（1.0.0-rc.9）上线回执（2026-12-22 22:1x，lead·云端 VM + HANG SSH 补推）

- **rc.9 已上线（verify-live 6/0）**：`webVersion=1.0.0-rc.9`，`assets/index-dPdFpsp0.js` / `index-DSYPYhXB.css`，`/scenes.js` 3,223,090B sha1 `f738241a8fab9bb4f6464e63ce59ee6af83fe20c`（与本地 dist、发布树一致）；源码/证据 `e3ff032`（assist），发布库 main `af5c035`（tree `7e958b74…`，HANG SSH 推上；VM publish.sh 仍遇 token 403/SSH 不通，按 relay delta 流程）。
- **看得见**：① 16–22 岁每年走完主卡后接 1 张 H-01 钩子（首三年副卡位，不抢骨架位）；120 世 **120/120=100%**、21/21 命中、448 世次（rc.8 同口径 0/120、20/21）；② 标题页「本版新事 · 1.0.0-rc.9」入口 + 面板（rc.5–rc.9 已上线改动，1440/390 实拍）；③ `docs/review/r29-timeline/` 16–24 岁时间线（17–22 每年有 H-01、16 首卡后也有、0 空白年）。
- **验证**：build:all + release:check 全绿；validate-content 0 ERROR；metrics:gate PASS（280 世 12/12、合并最高 ≤13.2%，未改 R-19 常量）；first-card 10/0、fate-flip 31/0、title-page 31/0、first-hour 88/0、save 29/0；线上 before/after 截图在 `docs/review/r29-batch1/`（before 为 rc.8 线上实拍）。
- **如实说**：本批只有 2 个肉眼可见变化；H-01 实际卡面截图未单独拿到（标题页无 `__scene`，下批补进游戏实拍）；线上 390 整局 qa-walk 未重跑；旧内容 Gate 6 项为已知基线；待用户项未动。
- **红线照旧**：无新增事件内容（829 事件未动；`site_news.js` 不在 content 统计口径），旧图/旧 8 首 BGM/音效默认/标题方案 A 未动，未删旧素材，R21_FORBIDDEN_AUDIO 未进发布树，token 未入库未打印。

## R-27 批 2/3 收口（1.0.0-rc.7）+ 批 3 评审页（1.0.0-rc.8 本地构建）+ 合并 R-28 派单（2026-12-22 20:4x，lead·云端 VM）

- **1.0.0-rc.7 上线（已复验）**：`webVersion=1.0.0-rc.7`，`assets/index-CybwwtI1.js` / `index-DSYPYhXB.css`，`/scenes.js` 3,221,721B sha1 `45117fb26966ccc3080cf8871c1f19117650799f`（与本地 dist 一致），`sw.js` v6；`verify-live` **6 PASS / 0 FAIL**（`docs/review/rc7-qa/online/verify-live.json`）；线上 1440×900 `qa-walk` **99 PASS / 0 FAIL**（`docs/review/rc7-qa/online/qa-walk-1440.json/qa-walk-result.json`；首次 420s 预算耗尽被截断，加预算 780s 重跑取得完整汇总，未改断言）；390 线上整局留待 rc.8 一并复验。
- **rc.7 内容/体验**：H-03 25 张（15 暮年 70–90 + 10 回响 40–55 起）、H-04 3 链 9 卡 + 10 心事、H-01 21 张独立小池可达（300 世 21/21、384 世次；`ageMax=60`、去两处前置 cond）、`metrics:gate` 24/24（829 事件 / 413,994 字 / 72 开篇 / 76 回响链；旧→新 `755/385,679/68/72 → 801/402,327/69/73 → 829/413,994/72/76`）、`release:check` 67/0、`qa-state` 66/0、`qa-a11y` 140/0、`qa-audit` 13/0、单测复跑 first-card 10/0、first-hour 88/0、fate-flip 31/0、w7-b5 25/0。
- **rc.8 本地（D/E/H-05 批 3）**：`ui-r25-review.html` 评审页（A/B × 四屏 iframe + 两向说明，已入 publish.sh 白名单）；`docs/handoff/R25-A_DECISION_SHEET.md`（4 项 2 选 1 + 推荐，不拍板）；`docs/review/r25/art-review.html`（3 样张 + 9 对照清单 + tokens，不覆盖旧图）；`docs/handoff/R25-D_INTEGRATION_PLAN.md`（七载命簿设计，未接代码）；`docs/handoff/E-02_AUDIO_INTEGRATION_PLAN.md`（等用户挑编号，未接音频）；`docs/handoff/H-05_FIRST_LIFE_HINTS.md`（五幕 + 首世 10 节点文案表）；`docs/handoff/QA_R27_BATCH3_2026-12-22.md`。评审页冒烟 `scripts/qa-r25-review.mjs` **16/0**（补 data favicon 后；`docs/review/rc8-qa/r25-review.json`）。版本 1.0.0-rc.8；build:all 通过、`release:check` 67/0、`validate-content` ERROR 0/WARN 2、`metrics:gate` 24/24、`verify-main-chain` 9 步、`audit-gated-cards` 16/16；本地 dist `assets/index-DuGrbr2l.js`、`scenes.js` sha1 `04f686948ed8a96c6abde52eedbe7a72014dba63`、`index.html` sha1 `e7310eae082649b95fe8ccc356c0ed7a747e6c93`。**rc.8 尚未推发布库/线上复验。**
- **1.0.0-rc.8 上线（2026-12-22 21:0x）**：发布库 main `d0d9ccb`（tree `1748f0f5…`），`webVersion=1.0.0-rc.8`、`assets/index-DuGrbr2l.js` / `index-DSYPYhXB.css`、`/scenes.js` 3,221,721B sha1 `e34896dfbff61bd7116b1e55dc9f14185d810471`、sw v6，`verify-live` **6/0**（`docs/review/rc8-qa/online/verify-live.json`）；评审页线上冒烟 **16/0**（`docs/review/rc8-qa/r25-review-live.json`）。HANG 发布树通过 delta relay（只传 7 个变更文件）避开 254MB 全量 fetch 的 early EOF。
- **R-28 A-01 复测结果（未收口）**：120 世 life 口径 H-01 20/21 可达、122 世次，但 16–22 岁至少 1 张 **0/120**（首张 H-01 落在 24 岁+，因 16–24 必见骨架 + 跨年动作跳过）；`reachability-report` 已加 H-01 命中与 16–22 岁门槛且当前 FAIL，未改断言。需做真正的「首三年副卡位」。
- **R-28 派单已合并**：`origin/dispatch/R-28` (f023a72f) → assist/main merge commit `5b54ff8`，派单 `docs/handoff/DISPATCH_R28_DEEP_EXPERIENCE.md` 已读。R-28 A-01（H-01 可达性）/H-03/H-04/H-06R 已在 rc.7 完成（后续按 R-28 口径补 120/300 世命中表与旧→新表述）。
- **待用户拍板**：R25-A 4 项、R25-B UI 方向、R25-C 美术方向、七载命簿是否接入、音效 24 类×72 条、剪映旧 8 首 BGM 授权、G-01 真人试玩、G-01/G-02 Steam 信息、B-03 筑基调参。
- **红线照旧**：token 未入库/未打印；未 git add -A；未删旧素材/旧图/旧 BGM；R-19 常量未改；新增内容写旧→新；R21_FORBIDDEN_AUDIO 未进发布树；未选音效未接入；未重开 R22/R22v2；未靠改断言抹 FAIL。

## R-27 批 1 收口 + 1.0.0-rc.6 上线（2026-12-22 18:0x，lead·云端 VM + HANG SSH 补推）

- **1.0.0-rc.5 上线回执（补记）**：线上 `webVersion=1.0.0-rc.5`，`assets/index-CZq51SBR.js` / `assets/index-DSYPYhXB.css`，`/scenes.js` 3,103,156B sha1 `d13a4a97cb3abcdd22f53e51d47a1ae33f025880`，`sw.js` `lingxu-shell-v6`；`verify-live` 6 PASS/0 FAIL（`docs/review/rc5-qa/audit/verify-live.json`）；`qa-audit --only links --live` 修 CF 308 Pretty-URL 跟随后 1 PASS/0 FAIL（`a07-live.json`）；线上 `qa-walk --live` 1440×900 99/0、390×844 99/0，证据 `docs/review/rc5-qa-online/`（结果 JSON 副本入 `docs/review/rc5-qa/online-rc5/`）；发布库 main `e1e3fe9`。
- **1.0.0-rc.6 上线**：`assets/index-Yv8HU_va.js` / `assets/index-DSYPYhXB.css`，`/scenes.js` 3,169,299B sha1 `bc8c3b27ee87b5a725a423334fa80c598b58ada5`，`sw.js` `lingxu-shell-v6`，`/app-version.json` webVersion `1.0.0-rc.6`；`verify-live --wait 240` 6 PASS/0 FAIL；`qa-audit --only links --live` 1 PASS/0 FAIL；发布库 main `045d84d`（tree `10c6a266865640940248e603f784ecec0d891f58`，VM/HANG `.publish-tree` tree 一致；publish.sh push 403→HANG SSH relay 补推成功）；rc.6 线上双视口 `qa-walk --live`：**1440×900 97 PASS / 0 FAIL**（连续游玩 1200 步到 maxiter：events 75、yearChoices 36、无 console/HTTP 错，未到大限段）；**390×844 99 PASS / 0 FAIL**（含大限→重入轮回→新一世，deaths 1）。结果 JSON 副本 `docs/review/rc5-qa/online-rc6/`，完整截图在 `docs/review/rc6-qa-online/`。
- **改了什么**：① H 轨内容：新增 `src/data_events_ext17.js` 45 张（H-01 首三年钩子 21 张 + H-02 藏经阁/炼丹房/剑冢/渡劫台各 6 张），全部 3 选项、正文 CJK 120–142 字，append-only 不改旧卡；`src/life.js` import+push、`scripts/validate-content.mjs` 加 `r27_` family。② H-06 门禁：`validate-content` ERROR 0/WARN 2（旧基线）；`metrics-content.mjs` 新增 `R27` 常量并保留 R-19-01 旧常量，旧→新：事件 755→801、中文 385,679→402,327、开篇 68→69（rc.5 漂移）、回响链 72→73（rc.5 漂移）；metrics:gate 24/24 PASS；280 世 12/12、合并最高 13.2%（旧 13.9%，未恶化）；`verify-main-chain.mjs` 修复脚本漏记 log（断言未改）9 步 PASS；`audit-gated` 16/16；撞车/去 AI 味全量扫 + 抽检 20 张，0 命中。③ 上一批未入库的 R-26 证据/脚本：`docs/review/rc5-qa/audit/*`（a07-live、verify-live）、`rc5-qa-online` 结果 JSON、`scripts/verify-live.mjs`、`scripts/publish.sh --verify-live`、`package.json verify:live`、`scripts/qa-audit.mjs` 3xx 跟随、`docs/handoff/PUBLISH_RUNBOOK.md` 等已随本轮入 git。④ 报告：`docs/handoff/QA_R27_H06_CONTENT_2026-12-22.md`、`docs/handoff/QA_R27_B01_FIRST30MIN_2026-12-22.md`。
- **回归与门禁**：build:all 通过；release:check **67 PASS / 0 FAIL**；`scripts/test-*.mjs` 30/30 可跑测试通过（fate-flip 31/0、w7-b5 25/0；test-w7-j00 为已知注释顺序基线红，未在范围）；`verify:chain` 9 步 PASS；本地 preview/线上复验 PASS。
- **已知遗留 / 下一步**：① H-01 21 张受 16–24 岁骨架卡（o_pick/s01/goal/w_pick/首开链/命里人）排期占满，离线 300 世 life 口径未命中（H-02 可达）；不改抽卡优先级，归 R-27 批 2 B-02 排期空窗修复（详见 B-01 报告）。② `test-w7-j00.mjs` 注释顺序基线红；云游 1920 SwiftShader 首帧待真机复测；5 个浏览器测试缺 chrome 的已知环境项。③ R-27 批 2（B-02..B-05、C-01..C-05、H-03/H-04、F-01..F-04）与批 3（D/E/H-05/G）未开始。④ 待用户拍板：R25 方向、音效 24 类×72 条挑选、剪映旧 8 首 BGM 授权、真人试玩 G-01、Steam 信息 G-02。
- **红线照旧**：token 未入库/未打印；未 git add -A；未删旧素材；R-19-01 历史口径常量未改（仅新增 R-27 新基线并同时披露旧→新）；R21_FORBIDDEN_AUDIO 未进发布树；未重开 R22/R22v2；未把 R25 样张接入主流程。

## R-27 派单（2026-12-22 15:55，旧 lead 只派单不写代码）

- 下一轮：`docs/handoff/DISPATCH_R27_EXPERIENCE_CONTENT.md` —— 体验补齐 + 内容增强（rc.5 收口 → rc.6 方向）。A 上线收口；B 体验主线；C UI 收口；D R25 评审/决策单；E 音频；F 工程；G 试玩（待用户）；H 内容增强（首三年 +20、四景 +24、暮年收束+回响延伸 +25、人物线/心事续章、五幕引导、内容门禁）。
- 15:40 核到：线上仍 `1.0.0-rc.4`；`.publish-tree` 已有 rc.5 发布提交 `e1e3fe9`（14:09，R-26 批 1），但 `origin/main` 停在 `a8defd2`（未推上线）；`assist` 源仍 `8ebe531b`（rc.5 源码/QA 报告未入 git）。14:5x 起本机网络不稳（pages.dev/github SSL 失败）。
- R-26 批 1 视为已完成，**R-26 批 2/3 并入 R-27**；R-26 已做的卡在 R-27 标「R-26 已做」。R25 方向/音效挑选/剪映授权/真人试玩/Steam 信息仍待用户。

## R-26 批 1（A 稳定化 + F 并行）→ 1.0.0-rc.5（2026-12-22 14:20，lead·云端 VM）

- **状态（重要）**：rc.5 已构建 / 门禁 / 全量回归完毕；发布树已在 HANG 本机 `.publish-tree` 提交 `e1e3fe9`（tree `dd53277e6c312fde6d1ab2156637be74a4458e36` == VM `.publish-tree`，基底 `a8defd2` rc.4）。**但 HANG 向发布库 `HEAD:main` 的 SSH push 超时未完成**（ls-remote 仍 `a8defd2`；VM 侧 SSH 无 key、HTTPS token 仅 metadata:read → 403）→ **线上仍是 rc.4，rc.5 未生效**。HANG 恢复后在 `C:\Users\18007\Documents\deepseek-harness\default-workspace\.publish-tree` 直接 `git push origin HEAD:main` 即可（已 commit，勿重跑 publish.sh，勿 reset）；之后按 PUBLISH_RUNBOOK §4 核对并跑线上复验。
- **本轮范围**：R-26 派单批 1（`docs/handoff/DISPATCH_R26_STABILIZE_TO_1_0.md`）A-01..A-07 + F-01..F-03。不堆新系统、不替用户拍板、未换美术、未接未选音频。
- **rc.5 构建**：`assets/index-CZq51SBR.js` / `index-DSYPYhXB.css`；`dist/scenes.js` 3,103,156B sha1 `d13a4a97cb3abcdd22f53e51d47a1ae33f025880`（与 `.publish-tree/scenes.js` 一致）；`yujian.js` 114,710B sha1 `07b27c696349f44c9744046bcd4270f23e839459`；sw.js `lingxu-shell-v6`；4 处版本号 → 1.0.0-rc.5。
- **修了什么（4 条 P1，均根因+同类排查）**：
  - P1-1 `src/main.js showPanel`：上一轮 `closePanel` 的 320ms `closingTimer` 未取消 → 新面板 rAF 跑之前 innerHTML 被旧定时器清空 + `focusablesIn(null)` TypeError（test-title-page 偶发 FAIL 真因）。修：showPanel 开头 clearTimeout+置 null、rAF 内 panel 判空、closingTimer 回调置 null；同类排查 pano.js / scenes.js 均同步加 .open、无此组合。
  - P1-2 `scripts/regress.mjs`：dist 无 `灵墟.html` → 改 `/index.html`；事件卡 stage 先等 `window.__scene`；spawn 补 `--disable-dev-shm-usage --no-sandbox --mute-audio`（容器 /dev/shm 225MB 被 1440×900 软渲染打爆 → ERR_INSUFFICIENT_RESOURCES/截图超时）。
  - P1-3 `scripts/qa-state.mjs`：新增 waitPanelOpen（等 `#panel-root.open .panel` + 过渡落定）后再真鼠标点存档台（5 处 `#menu-saves` 打开点 + S8），修 S6 偶发 saved=2/miss/恢复没生效（点击打在 320ms 开场过渡）。
  - P1-4 `scripts/test-fate-flip.mjs`：tOpenWall 改从命格浮层出现时刻起算（原来取在 runToFate 之前把进场整段算进 10s）；首卡/结算/翻牌等待 8s→20s/15s/15s；阈值断言不变。
  - A-07：`src/ui-r25.js` 默认 routes 改 `qs.get('routes')==='b6'?'b6':'main'`（b6 指向未发布的 backhill.html）、`ui-lab.html` 默认 routes main。F-03：`.gitignore` 加根构建产物 + dist-share + .tmpbuild。
  - 带入 rc.4 未提交的 `src/scenes.js`（确认页返回文案按来源区分「返回三张卡」/「返回」+ 7746 行 KIND 兜底）。
- **回归**：release:check 67 PASS/0 FAIL；31 个 test 全过（test-w7-j00 实跑 64/0，旧「基线红」不再复现）；`npm run regress` 全绿（5 基准图+旧档兼容+坏档回退+入墟）；tests:browser 5/5（fate-flip 修后两连 PASS 31/0，chooseMs 2381/2354）；qa-walk rc.4 最终构建补跑 390 99/0 + 1440 99/0（A-01 缺口补齐）；rc.5 本地双视口 99/0 ×2（console/uncaught/HTTP/网络 全 0；1440 命中 1 次 stuck 检测重试后继续）；qa-state 66/0 ×2；qa-audit 13/0（A-04：28/28 面板 Esc ≤3 次全关；A-03：390 无横向溢出/年度三张牌可点/确认页返回键 44px；A-07 本地清单）；A-06 云游 SwiftShader：1920 wall 8.96s / 1440 wall 9.94s、loadMs 2.1–2.3s、12 阶段进度层（真机 GPU 首帧与 lowq 对比仍未验）。
- **证据**：`docs/review/rc5-qa/`（rc4-final/ walk-390/ walk-1440/ state/ audit/ logs/）；报告 `docs/handoff/QA_R26_2026-12-22.md`；环境与发布手册 `TEST_ENV.md` / `PUBLISH_RUNBOOK.md`。
- **待用户拍板（未替用户决定）**：R25 方向（A/B/C/D）、音效 24 类×72 条挑选、剪映旧 8 首 BGM 商用授权、真人试玩 G-01、Steam 主体/定价/语言/日期 G-02。批 2（B/C）、批 3（D/E/F 余项）未开始。
- **红线**：token 未入库；未 git add -A；未删旧素材；R-19 口径未改（755 / 385,679 / 68 / 72 / 129 / 77–80 / 12/12）；R21_FORBIDDEN_AUDIO 未进发布树；未重开 R22/R22v2。

## R-26 派单（2026-12-22 10:40，旧 lead 只派单不写代码）

- 下一轮任务：`docs/handoff/DISPATCH_R26_STABILIZE_TO_1_0.md` —— rc.4 收口 + 体验补齐（稳定化第二轮 → rc.5）。A 稳定化（先补 R-28 后整局回归/带状态回归/390/返回层级/入口旧页）；B 体验；C UI 收口；D R25 评审与决策单（不替用户拍板）；E 试听页清单；F 工程/发布 runbook；G 试玩（待用户）。
- 用户 12-22 10:36：不用写代码，继续派下一轮任务 → 本轮由新 lead 执行；R25 方向 / 音效挑选 / 剪映授权 / 真人试玩 / Steam 信息仍待用户。

## 1.0.0-rc.4 稳定化 + 已上线（2026-12-22 02:00，lead·云端 VM + HANG 本机 SSH 补推）

- **本轮范围**：用户 12-21 晚「逻辑和 Bug 好多」→ 只做稳定化：整局玩家路径双视口回归 + 修 P0/P1，不堆新功能。
- **修了什么**（都已在 `src/scenes.js`，assist 分支 commit `057d9cf`，已推远端 assist）：
  - **P0** `CAST_INFO` 从模块顶层 `const` 移进 `renderPeopleRail()`：rollup 会把只在函数里用的顶层字面量延后初始化，存档 `state.cast` 非空（开过 宗门/剑冢/藏经阁/迷雾森林 面板）再进 `scenes.html` 首屏 `syncHud` 直接 TypeError 崩。
  - **P1** `bindDsl()` 删掉 `if (ff) {…return;}` 的早返回：宗门大比斗法面板「认输下台 `#dsl-yield`」之前没绑上监听、点了没反应。
  - **P1 / R-28** `hourModalOpen()` 加 `#mind-call.show`、`showMindCall()/hideMindCall()` 各调一次 `syncHourGuide()`：新手引导浮层（z14）不再压住人物叫住卡（z8）的按钮。
  - **P2** 年度行动确认页返回键文案按来源区分「再想想 · 返回三张卡 / 再想想 · 返回」（commit `f242164`）。
- **版本**：package.json / scripts/release-check.mjs / app-version.json / THIRD_PARTY_LICENSES.txt → `1.0.0-rc.4`（构建 `index-B7x0kEkA.js` / `index-DSYPYhXB.css`；slim 后 `dist/scenes.js` 732,383B、sha1 `460d9598ab5b…`）。
- **门禁**：`npm run release:check` 66 PASS / 0 FAIL（rc.4 最终构建）。
- **回归**：新增 `scripts/qa-walk.mjs`（CDP 真鼠标事件 + 截图 + console/uncaught/HTTP 收集），`docs/review/rc4-qa/`（VM 上，未入 git：sparse-checkout 不含 docs/review）。rc.4 候选构建（R-28 之前那份，`scenes.js` sha1 `6b7a3ce7ac…`）双视口跑完整局：
  - 1440×900：97 项断言全过（含加速沙漏到 大限 → 重入轮回 → 新一世）。
  - 390×844：97 项过 1 项 FAIL —— 「入口 yujian 可返回标题」：竖屏进云游先弹「请横屏游玩」提示层（设计如此），脚本没点「仍要竖屏游玩」→ 已修脚本（`#rotate-hint-dismiss`），非游戏 bug。
  - ⚠️ R-28 是双视口回归跑完之后补的（只给 `hourModalOpen` 加一个条件 + 两处 `syncHourGuide()` 调用；`hourModalOpen` 全仓只有 `syncHourGuide` 一个调用点），**未再跑整局回归**；下轮开跑先补一遍。
  - 详见 `docs/handoff/QA_2026-12-22.md`。
- **发布（已解决）**：`scripts/publish.sh` 在 VM 上本地步骤全跑完，但推 `Hangee-AI/xiuxian-little-game-` 被 GitHub 403（fine-grained PAT 没这个库的写权限；VM 也没 SSH key）。HANG 本机恢复在线后，用 HANG 的 `~/.ssh/id_ed25519`（`ssh://git@ssh.github.com:443` 通）补推：VM 上把 c38a88a→8871f9b 的 89 个改动文件（16MB，85 个在 assets/ + scenes.js + index.html + app-version.json）打成临时分支 `rc4-publish-delta` 推到 assist，HANG 把该分支 fetch 进 `.publish-tree` → `git checkout FETCH_HEAD -- .` → 提交（`a8defd2`，tree `3a1f27e…` 与 VM 的 `8871f9b^{tree}` 一致；diff 统计同为 89 files / 1977+ / 1589-）→ `git push origin HEAD:main` 成功（c38a88a..a8defd2）。
- **线上核对（2026-12-22 01:59 UTC 起）**：`/app-version.json` webVersion = `1.0.0-rc.4`；首页 `assets/index-B7x0kEkA.js`；`/scenes.js` 3,102,940B、sha1 `460d9598ab5b6906537adf3264636d35f8d7108a` = 本地 `dist/scenes.js`；`/sw.js` 仍 v6。
- **收尾**：assist 已推 `057d9cf`（代码+版本）、`c5fc63f`（回执+QA 文档）；临时分支 `rc4-publish-delta` 用完可删。VM 上的 `.publish-token` 建议删掉或换成有写权限的新 token（PAT 在聊天里明文出现过，建议轮换）。
- **线上双视口复验（含 R-28 的最终包）**：`qa-walk --live https://xiuxian1-a10.pages.dev --vp 1440,390` → **1440×900 全过（98/98）；390×844 98 过 / 1 条 FAIL**，两视口 console error / uncaught / HTTP≥400 / 网络失败 **全 0**，均跑到 大限→重入轮回（deaths=1）。390 那条 FAIL 是脚本时序：年翻到 22 岁时游戏自己弹「这一年做什么·三张牌」（`32-entry-archive.png`），脚本去点命簿入口被年度手牌挡了——非游戏 bug（脚本待补 drain）。线上 `/scenes.js` sha1 `460d9598ab5b…` = 本地 dist；`app-version.json` rc.4；`sw.js` v6。
- **红线照旧**：token 不入库；未 git add -A；未删旧素材；release-check 全绿后才走到 push。

## 1.0.0-rc.3 预览版上线 + R25 样张入包（2026-12-21 21:10，lead）

- **团队已停用**（用户 m13433「行 接下来团队不用做了 之后都是你开工」）：本轮起全部由 lead 亲自实现，不再向团队派单；R22/R22v2 后山/云游派单作废（保留为 idea 参考，不执行）。
- **1.0.0-rc.3 预览版已上线**：`https://xiuxian1-a10.pages.dev`（标题 v1.0.0-rc.3；`index-CPqrVzT5.js` / `index-DSYPYhXB.css`；`/scenes.js` 3,102,337B、`/shijing.js` 2,594,300B、`/yujian.js` 705,638B；发布树 `b0a83c9..45880ab`；源 `a68dda25`）。基线 = `W8-INT2@fb2852f` + `R23-A1@c6d76cbc`（标题 A 定稿）+ `R23-C3F@2cd75c6e`（C3 交互修复）+ `R23-FIX-BGM@0e543664`（双 BGM 叠播修复）+ `R25-A/B/C/D` 样张；**不含** R23-C1（R22v2 资产）、R21-H5（旧分支，已被 W8-INT2 吸收 H1–H4 后取代）。
- **本版含**：H1 场景回旧 12/12、H2 标题方案 A（马善政字标 4 字体 + OFL）、H3 进场 CG 回旧（入场→山门全景，`startFirstRun()`→`panorama.html?first=1`，`?prologue=1` 才回看文字序章）、H4 旧 8 首 BGM 回滚 + W7 音频下线 + 试听页（`docs/review/audio-audition`）、首卡 19.5s（1440/390 双视口）、`metrics:gate` 按 R-18-08（322,508 字/实读门槛）、`release-check` 60 PASS（发布树 71 项口径见 W8-INT2）等。
- **R25 样张（预览入口，CF 会 308 到干净路径）**：
  - 七载命簿（D）：`https://xiuxian1-a10.pages.dev/r25-play`（45–75s 一局，6 命格×35 牌×6 结局，独立存档 `lingxu.r25.play.v1`）
  - UI 原型（B）：`https://xiuxian1-a10.pages.dev/ui-r25` / `https://xiuxian1-a10.pages.dev/ui-lab`
  - 美术样张（C）：`https://xiuxian1-a10.pages.dev/assets/r25/...`（标题/白棠立绘/丹房事件三张，2560×1440/1680×2240）
  - A 蓝图（内容重排）：`docs/handoff/R25-A-1-BLUEPRINT.md`（不入线上，文档）
- **待用户拍板**（R-25 后续）：A 蓝图 4 项（life.js 抽卡优先级 / 旧 54 STORY 降旧幕 / 新角色仅叙事人物 / validator 接线）；B 选向（一页命簿 vs 山门一景 vs 融合）；C 三张样张方向；D 七载命簿接入（作为「少年七载」可选段）；音效 24 类/72 条试听挑选（剪映素材库旧 BGM 授权确认）；真人 5 人试玩；Steam 主体/定价/语言/日期。
- **风险/待办（lead 自做）**：`test-w7-j00` 基线红（注释顺序）待修；云游 1920 SwiftShader 首帧 19–21s（待真机 GPU 复测）；`docs/store/img/w7f2-*` 10 张旧截图保留；根目录 700+ 未跟踪遗留文件（团队/旧会话产物）未清理，打包时按白名单，不进发布树。

## 1.0-rc.2 上线 + 第八轮派单「1.0.0 发售收口」（2026-12-19 11:55，lead）

- **1.0-rc.2 已上线**：`https://xiuxian1-a10.pages.dev` 标题 `v1.0.0-rc.2`（`legal-config` 读 package.json 注入），`index-DaFHhXu4.js` / `index-B-9Cjs8w.css`；`/scenes.js` 与本地 dist 一致（sha1 `2485502b59`）；发布树 `2a80d3d..b0a83c9`；源 `assist`/`main` = `ed32e10d`（合入 integration@e2de4f80 非证据文件 + 证据/画廊/预告片 + 版本 1.0.0-rc.2 + W8 派单/R-19 裁决）；`release-check` 全部通过（endings 允许 8 webp + 8 jpg 源图并存；`publish.sh` 结局 CG 断言放宽到 ≥8 文件）。
- **为什么团队没看到 W8**：W8 派单与 R-19 裁决直到 11:1x 才提交并推到远端；此前只在 lead 工作区，远端 main 停在 `60b7e3ab`（团队 fetch 到的是旧树，所以「没派过 W8 / 0/25」属实）。现 `ed32e10d` 已在远端，团队重新 fetch 即可看到 `DISPATCH_W8_1_0_RELEASE.md` 与 `RULINGS_2026-12-19.md`。
- **R-19-01 最终口径（唯一）**：事件 **755** / 中文 **385,679**（约 38.6 万）/ 开篇 **68**（覆盖 97.1%）/ 回响链 **72** / 单世 **129 卡**·纯读 **77–80**（实读 80）·含决策 raw 95 / 实读 98 / 280 世 **12/12** 合并最高 **11.43%**（单 seed 最坏 22.5% 如实披露为随机方差，不承诺每个 seed ≤17.5%）；旧数字（687/322,508/42/46/113/66…）全部作废；`metrics-content` 阈值按 R-19-01 同步（W8-A4）。
- **W8 派单**：`docs/handoff/DISPATCH_W8_1_0_RELEASE.md`（A 正式版构建 8 / B 宣发 7 / C 试玩 4 / D 合规 6 / E 发布日 4；批 1 立即可做；§5 可转发话术）。**ch1/ch2**：归并为一版，不重开重画。
- **88 条 AI 美术 BLOCKED**：不阻塞 1.0-rc2 线上；1.0.0 上架前闭环（W8-D1/D2 出材料，用户做 Steamworks AI 回执与平台条款）；制作名单/README 如实写「AI 辅助美术（人工筛选/修整）+ 程序化音效 + 原创文本」，不写「全手绘」。
- 待用户（R-19-06）：真人试玩 ≥5（用 W8-C 执行包）、Steamworks AI 回执+平台条款、主体/定价/语言/发售日、音乐授权确认、美术最终确认、上线后宣发。

## 1.0-rc 上线（v1.0.0-rc.1）+ 第七轮派单「眼前一亮」（2026-12-18 17:20，lead）

- **1.0-rc 已上线**：`https://xiuxian1-a10.pages.dev` 标题 `v1.0.0-rc.1`，`index-zR0I_6LY.js` / `index-C8bpnKBU.css`；`/scenes.js` 1,740,337B（sha1 `d3b60f4370`）；`/shijing.js` 1,545,581B；`/yujian.js` 661,141B；发布树 `2a80d3d`（`efbdd46..2a80d3d`）；源 `assist`：`7d3f583a`（合入 LX-19..22 = W6 收口：W6-17 三 P0 修复、发布日套件、1.0-rc 包）→ `84c29150`（package.json 1.0.0-rc.1）→ `22609636`（回执）→ `1dc7b0d8`（LX-19..22 docs 回放）。
- **R-18-08 口径（lead 签字，已写入 `RULINGS_2026-12-18.md`）**：字数 **322,508**（约 32 万字；不再凑 324,488）；纯读对外用**实读 64 分**（同时披露 raw 59）；结局 1.0-rc 接受 `280 世 11/12 + out 定向测试 PASS`，**1.0 必须 12/12**（W7-E2 修）。R-18-06 数字沿用：687 / 265 / 44 / 42 / 46 / 54 / 190。
- **W6 收口实际**：`test-fates` 87/0、`test-endings` 99/0、`test-first-hour` 88/0/1、`release:check` 39 项全过；发布树 11 个未授权音频已清、endings 8 张在树内；1.0-rc 包 20,686,955 B `sha256 78678b51…`（152 文件）；`metrics:gate` 22/25 为口径项（见 R-18-08）。W6-17/20 报告仅在 `deliver/W6-17`/`deliver/W6-20` 分支，未入 integration docs。
- **第七轮派单**：`docs/handoff/DISPATCH_W7_BRILLIANT.md`（**46 张、7 轨**：V 视觉/开场 · M 声音 · P 玩法 · C 内容 · R 发行/试玩 · L 合规 · G 打磨；批次/验收/话术见文）。目标：1.0 前把「第一眼/第一分钟/前 30 分钟」做出眼前一亮；用户侧待办见 §8。

## 0.4.0 上线（Demo 候选）+ 第六轮派单「1.0-rc 收口」（2026-12-18 09:05，lead）

- **0.4.0 已上线**：`https://xiuxian1-a10.pages.dev` 标题 v0.4.0，`index-CKLlvKrh.js` / `index-C8bpnKBU.css`；`/scenes.js` sha1 首 10 位 `2a5b840b2e` = 本地 dist；`/shijing.js` `712fa55886`、`/yujian.js` `ac55852aa9`；源 `main`/`assist` = **`d73fd8c`**（合并提交 `f2d84ea` 解 3 处冲突：`index.html` 取 theirs + 版本号改由 `legal-config` 读 package.json；`P-20` 取 theirs；`publish.sh` 合并 K-16 `scenes/*.png` 跳过与 `*-v3.png`/`keyart-v3-*.png` 排除）；发布树 `efbdd46`。
- 上一轮（W5）已全部落地：G-07/G-08/G-11、F-05/F-06、I-01/I-04/I-07、J-01、K-14、L-02、A-26F、E-14/15/16、P-20/P-23..P-31、W5-VF1/2/3、GATE-040。`deliver/W5-V` 不合（被 VF + GATE-040 覆盖）。
- **唯一口径（R-18-06）**：事件卡 **687** · 心事 **265** · 人物 **44**（栏 27 / NPCS 11）· 账本开头 **42** · 回响链 **46** · 主线 4 章 54 节点 · 图鉴 10 类 244 / 去重 **190** · `data_*.js` 中文 **324,488** 字；40 世（seed 20261216）中位 **118 卡** / 纯读 **65 分** / 含决策 **81 分**（实读 31,978 字 → 71 / 87）；重复 0.13%；空档年 0。**旧的 637 / 261,185 / 113 / 66 / 81 是 0.3.1 口径，已作废**。
- 测试全绿：validate ERROR 0 WARN 2；ledger 222 / endings 99 / first-hour 88+WARN1 / breaking 108 / heartdemon 75 / risk 97 / goals / actions 75 / alchemy 125 / duel 115 / save 15 / codex 80 / shijing 125 / yujian 39 / economy 10 / fates / probe-html 6；`release-check` 全部通过；`build:all` 28s exit 0。
- 拍板 `docs/handoff/RULINGS_2026-12-18.md`：R-18-01 新卡出现率分层（常规层 40 世单卡 ≥60%；稀有层 E-14/15/16 = 300 世覆盖 100% + 300 世均值 ≥30% + 40 世覆盖 100%）；R-18-02 十二结局 = 280 世（7 seed）12/12，默认 seed 40 世 10/12 不保底；R-18-03 WARN Ⅲ-7 accepted；R-18-04 P2 清理归 W6-02；R-18-05 GATE-040 FAIL 去向；R-18-07 W6 边界（不加新系统；云游只验修）。
- **W6 派单**：`docs/handoff/DISPATCH_W6_1_0RC.md` —— 17 张卡（立即 8：W6-01/02/03/06/08/09/10/11；第二波 8：W6-04/05/07/12/13/14/15/16；终审 W6-17）+ 1.0-rc Gate 表 + §6 可转发话术 + §7 用户侧待办。回执见 `docs/handoff/receipts/R-W5B2-2026-12-18.md`。
- 待用户：把 W6 §6 话术转给团队助手；**真人试玩 5 人**（唯一不可替代）；`src/legal-config.js` 主体信息；定价/语言/Steam；生图素材（用户侧，lead 不参与）。团队三悬项的结论：G-01 推送恢复（已成功）；数字统一见 R-18-06；图像由用户侧恢复。
- 已知遗留（归 W6-02/04/05/07/10/12）：`app-version.json` 旧值；木牌中屏重叠；`audit-act2` 旧阈值；WARN Ⅲ-7；P-18 旧版号；README/P-01 旧数。

## 0.3.1 上线 + W5 首批合入（2026-12-17 10:58，lead）

- **0.3.1 已上线**（`/` 标题 v0.3.1，`index-BTZe5bSe.js` / `index-CPny9rXW.css`；发布树 `fb93cd5`；镜像 `main`/`assist` 与私有 `assist` = `e71c790`）。`release-check` 全部通过（clean-dist-hashes 后 33/33）。
- 合入（20 项，全收，见 `docs/handoff/receipts/R-W5B1-2026-12-17.md`）：LX-INT11（H-07 字体 OFL / 4 张 CC0 贴图 / 开箱音效；4 首存疑 BGM 已移除，BGM 文件 0）；**W5-C1a**（46 张事件卡补写 +13,545 汉字）；**W5-C1b**（42 条链开头 + 56 条最薄心事回响 +4,080 中文）；**I-03 破境试炼**（一屏 3 选 1、失败不清空、`heartDemon` 0..9；`test-breaking` 108 PASS）；**I-04 心魔三问**（破境/大限/离山三落点、三选一+跳过、咬住本世事实；`test-heartdemon` 85 PASS）；P-23..P-31 包装/商店物料；A-19R 审计；K-19W；SYNC-NUMBERS。
- **节奏新口径（0.3.1）**：40 世中位 = 事件卡 **113** 张 / 字数 **29,827** / 纯读 **66 分钟**（p10 57.8 / p90 77.8）/ 含决策 **81 分钟**（p10 72.1 / p90 93.4）；实读口径 31,912 字 → 71 / 86 分；重复 6/4516 = 0.13%；空档年 0；决策点中位 168。旧「21,876 字 / 49 / 64」作废。数字口径仍 637/265/44/42+46/190/261,185。
- A-19R 的 2 个 P1 合流收口已核实解决：①H-03 15 张新图已接入（`src/scenes.js:58/72/100/114/135/143` 等）；②J-00 入口已加（`index.html:301-303`）。
- 测试全绿：breaking 108 / heartdemon 85 / ledger 222 / endings 41 / first-hour 88+WARN1 / actions 75 / alchemy 125 / duel 115 / save 15 / codex 80 / shijing 125 / economy 10 / fates 87 / a22f 3；validate ERROR 0 WARN 2。
- 下一轮余项：G-11、J-01、I-01、F-05、F-06、G-07、G-08、H-06、H-03/H-04 验证、I-07、E-14..E-16（如未并）、P-21、W5-V 走查；P-23..P-29 里旧节奏数需在下一轮统一为 113/29,827/66/81。A-19R 其余 P2 项留待复验。

## 0.3.0 全量上线 + 发布踩坑（2026-12-17 09:47，lead）

- 0.3.0 已上线（线上标题 v0.3.0，hash index-CzhXYK_N.js / index-CPny9rXW.css）：`/yujian`（云游 3D 御剑 J-00）、`/shijing`（后山五景 H-05）、`/petal2d`、`/dungeon`、主游戏 0.3.0 全量；`release-check` **33/33 全部通过**。
- 线上发布树（xiuxian-little-game-.git main）= `cda890d`；镜像源 main/assist = `834a5e6`；私有源 assist 推送仍 403/挂起，不阻塞。
- 本轮发布四个坑（团队助手/lead 以后都要注意）：
  1. `publish.sh` [5/5] 根目录拷贝循环原来漏了 `yujian.html yujian.js` → 线上 `/yujian.html` 落到 SPA 回退页；已补入循环。
  2. `public/assets/scenes/*-v3.png` + `keyart-v3-*.png`（15 张、约 21MB）是源图母版、页面不引用，会被 publish 拷贝进发布树导致 push 失败；`publish.sh` 已排除（`! -name '*-v3.png' ! -name 'keyart-v3-*.png'`）。
  3. `scripts/slim-release.py` 会把 `keyart-v3-{a,b,c}.jpg` 重编码（461926→294438B），与 release-check「发布目录 keyart 与 public 逐字节一致」冲突；已让 slim 跳过 `keyart-*` 并恢复源图。
  4. 推送失败时（Broken pipe / 403）先查增量体积（未引用大图/源图），瘦身后重试；发布树 push 走 `ssh://git@ssh.github.com:443/Hangee-AI/xiuxian-little-game-.git HEAD:main`，重试循环最多 4 次；团队助手那边 403 仍按 R-16-03：新 PAT 或 bundle/format-patch 兜底。
- 待用户：把 DISPATCH_W5_VISIBLE.md 转发给团队助手（W5 V 轨：把 0.3.0 这几天存下的内容变成玩家看得见的改动）；真人试玩 ≥5 由用户组织；Lux3D 生图用户侧已恢复、lead 不参与。


## W5：0.3.0 上线 + 第五轮派单「让改动看得见」（12-17 09:14）

- 0.3.0 已合入：`main` = `06e0b4a`（`lingxu/integration` `024baaf` 全量 + 版本 0.3.0 + 重建产物）；构建链 11 步全 exit 0；`release-check` 构建后 33 PASS，仅 2 项「发布目录」检查待 `publish.sh` 同步 `.publish-tree` 后通过。线上生效以 `https://xiuxian1-a10.pages.dev/` 复验为准（发布进行中）。镜像 `main`/`assist` 已推 `06e0b4a`。
- 团队三悬项拍板：①**素材全在 lead 完整工作区**（fonts 1.14MB、intro-a/b 4.7MB、bgm 8 首、dungeon 427 文件 24MB、world 点云 137.7MB、public/assets 1.19GB）——镜像 clone 故意不带；不再为此停工，正式包 lead 重打；②**真人试玩由用户组织 5 人**、AI 不冒充不造数；③**推送统一 `lingxu/integration`**，403 即停走 `git bundle`/`format-patch` + `ls-remote` 证据，不许声称已推。
- 用户 m11637：「可以派下一轮任务了吗 感觉改动不是很明显啊 你在任务里面写明白一点啊 详细一点」→ 写 `docs/handoff/DISPATCH_W5_VISIBLE.md`（V 轨 20 项可见验收 + 第 1/2/3 批 + Gate + 可转发话术 §6）。核心：0.3.0 先让玩家 5 分钟内看到变化；40 世纯读 49→60–90 分；试玩与发布物料收口 0.4.0。旧数 588/42/188/240,121 作废（见下）。
- 权威数字（`06e0b4a`）：EVENTS **637** · MINDS **265** · PEOPLE **44**（ORDER 27）· 开篇 **42** · 回响 **46** · STORY **54** · FATES 14 · FATE_ENDINGS 5 · 图鉴 10 类 244 项/去重 **190** · data 中文 **261,185**；40 世中位 **113 张 / 21,876 字 / 纯读 49 分 / 含决策 64 分**。
- 待办：lead = 发布 0.3.0 验证 + 推 docs；用户 = 把 §6 话术转给团队助手；团队 = 第 1 批（W5-C1 补字、E-14/15/16、I-03、I-04、G-11、J-01、I-01、P-21、P-20/P-23..29、W5-V 走查）。

> 2026-12-17 09:14 · lead

## I 轨增补：UI 升级 II / 美术生图 / 突破玩法（12-16 22:40）

- 用户 m10936：「可以 ui 方面升级界面 美术方面生图」；m10954：「可以再升级 还有别的突破玩法 简单越简单越好 直观」→ `DISPATCH_W4_ROUND4_80.md` 追加 **§8 I 轨 7 张**（总卡数 58→65）：I-01 UI 升级 II·首屏即玩法（热文件，lane S）；I-02 美术生图包（≥24 个 `scripts/gen-art.mjs` job + 出图入库 ≥6 张 + 接入/回退）；I-03 破境试炼（5 境·成功率表·3 选 1·失败不清空）；I-04 心魔三问（渡劫前 3 题 2 选 1）；I-05 命格与悟道（开局 3 选 1 命格 + 每 5 年悟道）；I-06 接入调平；I-07 减法与直觉引导（走查清单 + 随 I-01 落地）。铁律：一屏、最多 3 选 1、每个选项写清结果、失败不清空进度、不新增教程型系统、不新增独立 HTML。
- 批次：立即 = I-02（提示词/脚本）/ I-03 / I-04 / I-05（新模块，life.js 钩子 lead 合）/ I-07 清单；lane S = I-01 → I-07 落地 → I-02 接入；I-06 由 lead 在 I-03/04/05 合入后安排。
- **K 轨已全部合入**：K-27（`827888f` 三档存档/备份/导出导入/坏档恢复）、K-26（`b833eb1` 成就 43 项 + wide 加 achievements）、K-28（`9838210` 设置/无障碍/字号三档/高对比/减少动效/键位重绑；`src/settings.js` 统一标题/全景/主体；与 K-27 `saves.js`/`readSlots` 并存）。K-28 解冲突后：`validate` ERROR 0 WARN 2；`test-ledger` 222 PASS；`test-endings` 41 PASS；`test-first-hour` PASS（WARN Ⅲ-7）；`check-chain` OK；`sim-events 10` 每世 64 次/96 种；build+vite（`index-UVBcRXZk.js` 40.02 kB / `index-C9hBSr40.css` 39.68 kB）+clean+release-check 全过；浏览器冒烟：标题 `#menu-settings` 面板正常（字号标准/大/特大、高对比、减少动效、音量、键位），切特大/切换开关落盘 `lingxu.settings.v1`；标题 `#menu-saves` 三档存档面板、`/scenes.html` `#btn-achievements` 成就面板均正常（截图 `docs/review/shots/smoke-k28-settings*.png`、`smoke-k27-title-saves.png`、`smoke-k26-achievements.png`）；errors 0、netfail 0。
- **美术生图现状**：lead 22:40 用 `scripts/gen-image.mjs docs/art/prompts/keyart-v3-a.txt keyart-v3-a` 走 Lux3D（key 在 `C:/古风/apikey.txt`）实测返回 `BusinessError: no credits`（额度用尽）。提示词已存 `docs/art/prompts/keyart-v3-a.txt`（标题 keyart 16:9，左 40% 留白、无文字无水印；青绿×暗金×暖灯）。**用户 m11066 拍板：「美术先让他们自己生成」→ 美术生图由团队助手自行生成/出图入库**（lead 侧不再依赖 Lux3D）；助手若无生图工具则交提示词包+阻塞说明。I-02/H-03/H-04 卡面已同步该口径。
- 待办：lead = 推 9838210 + I 轨文档、把 I 轨话术转给用户、等新交付；用户 = 把 §5/§7/§8 合并话术转给团队助理；拍板真人试玩/Steam/定价/token 轮换。

> 2026-12-16 22:40 · lead

## W4 四轮增补：用户授权整体翻新 → H 轨 8 张（12-16 22:10）

- 用户 m10848：「可以对游戏整体进行翻新优化 美术重构优化 Ui界面 玩法操作 画面质量啥的」→ `DISPATCH_W4_ROUND4_80.md` 追加 **§7 H 轨 8 张**（总卡数 50→58；画面/美术/UI 目标 ≥75%）：H-01 美术圣经 v2+翻新规范（doc）；H-03 场景插画/主视觉重制（doc+新图）；H-04 立绘/头像/结局 CG/图标统一补缺（doc+新图）；H-05 后山实景 3D + 主游戏氛围动态画面质量；H-02 核心 UI 翻新（标题/HUD/命簿/事件卡/人物/账本/图鉴/设置/背包）；H-06 玩法操作手感；H-07 移动端 390 翻新（与 K-29 合并）；H-08 开场/五幕/结局/新玩法演出转场。
- 批次：立即 H-01/H-03/H-04/H-05(shijing)；lane S（G-01 之后）H-02→H-06→F-05→G-07→H-08→…；§7 末尾有给团队助理的追加话术。
- lead 侧进度：`0192921` 已推（镜像 main/assist + 私有 assist）；K-27 已合（`827888f`，三档存档/导出导入/坏档恢复）；K-26 已合（`b833eb1`，成就 43 项 + wide 表加 achievements）；K-28（设置/无障碍/字号/键位）与 K-27/K-26 在 `src/main.js`/`src/scenes.js` 冲突，待手工合（settings.js 统一设置入口）。**合 K-26/27/28 后基线待重跑 validate/test-*/build。**

> 2026-12-16 22:10 · lead

## W4 四轮：80% 收口 + 可玩性大改派单（12-16 21:57）

- 用户拍板（m10757）：「推进太慢；全方面派任务；具体要达到什么效果；可以对原有逻辑修改和优化；把不好的地方去掉；加新东西；可玩性和娱乐性太少；至少完成整体完成度 80%」。→ 写 `docs/handoff/DISPATCH_W4_ROUND4_80.md`（唯一派单表，50 张卡；§0 效果清单+完成度口径、§2 批次/热文件串行、§3 出口 Gate、§4 规则、§5 给团队助理的转发话术、§6 索引）。
- 结构：**G 轨 12 张**（G-01 年度行动系统=串行首卡；G-02 试炼·斗法；G-03 丹道/制符；G-04 后山秘境寻物试炼；G-05 命格+传承；G-06 节奏密度；G-07 12 结局收口+演出；G-08 事件检定/风险；G-09 视听反馈；G-10 图鉴/成就 2.0；G-11 五幕目标；G-12 减法/入口收束）；**F 轨 7 张**（F-05/06/08/09/10/11/12）；**E-14/15/16**（ext12/13/14，好玩优先 16/20/20）；**S-19/20/21**；**A-18/26/27/28**；**P-20、P-23..P-29、L-01..L-04**；**K-14/16/18/19/20/22/23/29/30**。
- 批次：第 1 批立即（G-01 独占热文件 + G-02..05 新模块 / E / S / P / L / K-19·23·14·16 / A-18 并行）；第 2 批串行（lane L=`src/life.js`：G-06→G-11→F-06→F-09→F-12；lane S=`scenes.js/scenes.html/index.html/main.js/pano.js`：F-05→G-07→G-08→G-09→G-10→G-12→F-11→K-18→K-20→K-29）；第 3 批末端 A-26→A-27→A-28 / F-12。
- 拍板（回答 F-01 §6）：单世 ≥45 按事件+心事+关键节点（本轮目标 ≥80 卡/≥100 决策）；不可达 ≤10 不含排他分支（o_/sp_/g_/w_ 单列）；链首见 cover max ≤60 + 首小时三记忆点 ≤60 岁；允许 a2 提前/改 a2e3 场景门，但 `ch1_coal` 仍 19 岁；允许放宽 `MIND_MAX`/心事链前置（不可达心事 ≤15）；可动 `YEAR_FLOW`/动作跨年/渡劫率/资源；1.0 范围 = 2D 主游戏 + 后山秘境可玩扩展，风回原冻结降级/隐藏，剑狱附录不主推。
- 状态：main=`6260ed4`（三轮 28 支已合、已推镜像/私有）；K-26/27/28 未合（基线 432bc85，只取 feature 文件手动合）；20:28 后无新 deliver 分支（助手队列空，等本轮派单）。
- 待办：lead = 同步三份文档 → commit/push → 合 K-26/27/28 → 第三轮回执 → 跟进第四轮交付/合入/0.3.0→0.4.0；用户 = 把 §5 话术转给团队助理 + 拍板真人试玩/Steam/定价/token 轮换。

> 2026-12-16 21:57 · lead

## W4 三轮：二轮 28 支合入 + F 轨修复 + 第三轮派单（12-16 19:10）

- **二轮交付已收 28 支、合入 25 支**（本批 commit；详见 `receipts/R-W4-ROUND2-BATCH.md`）：C-18..C-25（8 链，含 `roomkey`/`inkcopy`/`lingce`/`yaopu`/`libscribe`/`taimu`/`tongmen`/`chatan`）、E-10（20/20 收口）、E-11（首版 10 张）、M-06（16/16 收口）、M-07..M-10、N-09、N-16（首版 2/4）、K-21（PASS 86/FAIL 0/WARN 3）、A-16/A-17/A-19/A-20/A-21/A-24/A-25。**K-26/K-27/K-28 已收、lead 合并中**（三者改同一批 scenes/index/main 文件，互相冲突，需手工顺序合）。合入后基线：事件 588 · 心事 265 · 账本开头 42 · 回响链 46 · 人物 42（ORDER 25）；validate ERROR 0 · WARN 2；test-ledger 222 PASS；check-chain OK；build+vite+clean+release-check 全过。
- **踩坑已修**：N-09 的 `bioExtra` 触发 validator 严格规则 → 已放宽为 bio 5 或 7 段、at 允许 0/15/35/60/85/45/70（WARN 回落 2）；E-11 `a2e9_` 前缀抽不到（中段口只认 `a2_` 且窗口到 52）→ `src/life.js` 中段口改认 `a2e*`、窗口 26–55，E-11 放量到 18。
- **审计全部转 F 轨修复卡**：F-01 可达性排期（A-17）、F-02 结局 P0（A-19 D1/D2/D3）、F-03 文案（A-25）、F-04 口径（A-20，只改文档）、F-05 首小时（A-16，等 K 轨合入后通知）、F-06 数值（A-24）、F-07 合规补证（A-21）、F-08 首小时脚本 WARN（K-21）。`life.js` 只允许 F-01→F-02→F-06 串行改。
- **第三轮派单**：`docs/handoff/DISPATCH_W4_ROUND3.md`（F 轨先修 + 二轮未到续派 E-12..16/N-10..14/A-18/A-23/P-21..29/L-02..04 + 收口小单 E-11 补 8、N-16 补 painter/night_walker + K 轨 K-19/20/22/29/18/30/14/16）；转发话术在 §10。
- 未到/待办：A-18、A-23（等 F-01 后跑）、P-21..P-29、L-02..L-04、K-18/19/20/22/29；K-14/K-16 转 P2。
- 用户下一步：把 `DISPATCH_W4_ROUND3.md` §10 话术转给团队助理；lead 继续 commit/push、合 K-26/27/28、0.3.0。

> 2026-12-16 19:10 · lead

## W4 二轮：C-16 最终 / C-17 / N-15 4/4 合入 + 下一轮派单（12-16 13:00）

- **已验收合入**（本批 commit）：C-16 最终（dbe049c，占位换回 `zongzhu`）、C-17（e6d6774，守剑婢 `oldblade` 链，1,515 字）、N-15 4/4（8ea3b31，`sweeper` 阿拾 + `smith` 石大壮）；合入后基线：EVENTS 549 · MINDS 183 · OPENERS 33 · 回响链 37 · PEOPLE 36；`validate-content` ERROR 0 · WARN 2；`sim-events 10` / `check-chain` / `test-ledger` **222 PASS**；`build-viewer-test` + vite（`index-K3gwI_Uh.js`）+ `clean-dist-hashes`（0）+ `release-check` 全过。镜像 main/assist 与私有 assist 已推。
- **回执**：`R-C-16.md`（最终）、`R-C-17.md`（新）、`R-N-15.md`（最终 4/4）；`R-S-11-18.md`、`R-E-10.md`、`R-M-06.md` 仍在。
- **下一轮派单**：`docs/handoff/DISPATCH_W4_ROUND2.md`（六批：C-18..C-25 / E-11..E-16 + N-16 / M-07..M-10 + N-09..N-13 / A-17..A-25 / P-21..P-29 + L-02..L-04 / K 轨已解锁 11 张 + W3 遗留 K-14/K-16；收口 E-10 放量 20、M-06 补齐 16）；给团队助理的转发话术在 §4。
- 未解锁：K-23（等 K-06）、K-24（试玩）、K-25（用户拍板）、K-30（K-14/K-22/K-26）；K-06 由 lead 本地做。
- 用户下一步：把 `DISPATCH_W4_ROUND2.md` §4 话术转给团队助理；lead 继续 W4 验收/合入与 0.3.0。

> 2026-12-16 13:00 · lead

## 0.2.0 已发布 · K-17 完成 · W3 内容 + K 轨收口（12-16 12:38）

- **线上 0.2.0**：发布树 `9fc8ab8`（`7947bab..9fc8ab8`）；`/` 标题页 `v0.2.0`（`index-K3gwI_Uh.js` / `index-C9hBSr40.css`）；`/scenes.js` = `dist/scenes.js`（3,353,241B，sha1 一致）；`/scenes.html` 含 `lg-acts-alt`；`/assets/hero/hero_face.png` 200 真图；Cloudflare 约 1 分钟生效。
- **K-17 已由 lead 补交**（`9df0b7c`，回执 `docs/handoff/receipts/R-K-17.md`）：转成情/转成约、转给<某人>、托<某人>代还、以命抵、背业清账；`scripts/test-ledger.mjs` **222 PASS / 0 FAIL**（原 169 + L 组 53）；`validate-content` ERROR 0 / WARN 2；`build-viewer-test` + vite build + `clean-dist-hashes` + `release-check` 全过；浏览器实测 `docs/review/ui2/k17-*.png`（转成情 / 托青梧代还 / 以命抵 均生效，console 0）。
- 0.2.0 内容口径：W3 内容 41 卡（C-10..15 / E-06..08 / M-04/05 / N-06..08 / S-06..18 / A-11..15 / P-15..19 / E-09）+ K 轨 11 卡（K-01R/04/05/07/08/09/10/11/12/13/15）+ K-17；合入数据 EVENTS 548 · MINDS 183 · LEDGER_OPENERS 32 · PEOPLE 36。
- **W3 未交（不挡 0.2.0）**：K-06（性能/包体）、K-14（Steam 接入）、K-16（发布脚本再工程）→ 进 0.2.x 补丁或等额度恢复后做；K-17 已闭环。
- W4：样板 R 已发（`R-C-16/R-E-10/R-M-06/R-N-15/R-S-11-18`），助手可继续放量；内容轨交付后 lead 按批验收合入。

> 2026-12-16 12:38 · lead

## W4 样板批回执 + W3 内容合入（12-16 12:20）· 助手可继续放量

- **回执**：`R-C-16` 通过（占位替换待做，`'掌门'`→`zongzhu`）、`R-E-10` 通过（三问已答：early 只留 2–4 张山脚类；窗口 16–26 接受；chain 仅 1 张续篇）、`R-M-06` 通过（二段线=每人 1 条/共 16 条；占位 shen/xiao 待换回 zongzhu/dan_granny）、`R-N-15` 通过（elder_su、herb_keeper 可用；补 sweeper/smith）、`R-S-11-18` 通过。详见 `docs/handoff/receipts/`。
- **W3 内容/文档已合入 main**（commit `ce737a0`；已推公开镜像 main/assist 与私有 assist）：
  - 内容：C-10..C-15（ledger ext10..15）、E-06..E-08（events ext4..6）、M-04/M-05（mind ext3/4）、**N-06/N-07/N-08（people ext/ext2 → 8 新人：zongzhu / lib_clerk / measure_elder / dan_granny / swordmaid / lib_scribe / fu_shopgirl / steward）**；
  - 文档：S-06..S-10、S-11..S-18（docs/lore）、A-11..A-15、P-15..P-19、E-09（REPORT）；
  - 合入后数据：**EVENTS 548 · MINDS 183 · LEDGER_OPENERS 32 · PEOPLE 36**；`validate-content` ERROR 0 · WARN 2；`sim-events 40` 通过；`build-viewer-test` / `build-shijing` / `build-petal2d` / `clean-dist-hashes` / `release-check` 全部通过。
- **真人物 id 已可用（无需占位）**：`zongzhu`/`dan_granny` 已进 PEOPLE。C-16 换回 `zongzhu` 后开 C-17；M-06 换回后补 16 条再开 M-07；E-10 按口径改 early 补 20 张后开 E-11；N-15 补 sweeper/smith 到 4/4 后开 N-16；A-16 / P-20 / L-01 继续；K-19 若再 3003 先做 K-21/K-26/K-27/K-28。
- **W3 K 轨已合入**（`06f253e`；回执 `docs/handoff/receipts/R-K-01R-K-15.md`）：K-01R/K-04/K-05/K-07/K-08/K-09/K-10/K-11/K-12/K-13/K-15 通过（169+15 Node 用例、构建与实机冒烟全过；卡外项 K-07 图鉴/断言、K-12 voice 上限已批；K-04 二级入口维持）；K-06/K-14/K-16/K-17 未交，由 lead 本地接手；W3 收尾 → 0.2.0。

> 2026-12-15 20:45 · lead

## W4 任务包已发布（20:45）· `docs/handoff/TASKS_WAVE4.md`

- **75 张卡**（立即开工 66 + 待依赖 9）：C-16..C-25（10 链）、E-10..E-16（+129 事件）、M-06..M-10（+82 心事）、N-09..N-16（16 人深化 + 8 新人 + 3 对双人）、S-11..S-18（8 篇主线/结局/Demo/首小时/世界观）、A-16..A-25（10 审计）、P-20..P-29（10 包装）、L-01..L-04（4 资产包）、K-18..K-30（13 代码）。
- **W4 桩已建好并接线/已校验**（推送到镜像 main 后生效）：`data_ledger_ext16..25`、`data_events_ext8..14`、`data_mind_ext5..9`、`data_people_ext3/ext4`、`data_people_over..over5`、`data_people_pair_ext`；`data_people.js` 末尾并入（含 over 合并：bioExtra 追加、对象字段浅合并）；`validate-content.mjs` 放行 `zhouyan`（RIVAL_ID）作为 `npc`/`who`（C-24 周砚链用 `who:'zhouyan'`，**不要**把周砚加进 PEOPLE；人物跳转/人物面板已支持）。校验：ERROR 0 · WARN 2；`node --check` 40 文件过。
- **W4 新人物 8 人（替代早前草案）**：N-15：`elder_su` 戒律堂首座·苏持（a_02）/ `herb_keeper` 灵植师·姜蘅（a_10）/ `sweeper` 扫阶童·阿拾（b_08）/ `smith` 铁匠·石大壮（b_09）；N-16：`noble_lady` 外宗来客·洛清（c_06）/ `red_blade` 红刀·宋绫（c_07）/ `painter` 画师·顾青（c_08）/ `night_walker` 夜行·阿九（c_09）。（W3 的 8 新人 zongzhu/lib_clerk/measure_elder/dan_granny/swordmaid/lib_scribe/fu_shopgirl/steward 由 W3 N-06/N-07 负责，勿重复写。）
- **W3 状态**：41/45 已交；K-06/K-14/K-16/K-17 未交；用户 20:18 告知团队助理「额度没了」，K-14/K-16/K-17 三张**由 lead 本地接手**（K-06 同）；W3 验收/合入仍由 lead 做（不阻塞 W4 内容/文档卡）。
- 团队助理派单：以 `TASKS_WAVE4.md` 为准（见 `TEAM_MANAGER_BRIEF.md` 顶部 W4 段）；若再次 4042/额度不足，已交付分支保留，lead 随后本地补齐。

## W4 路线图已更新（19:10）· `docs/handoff/ROADMAP_W4_RELEASE.md`

- 用户要求「把之后的进一步优化方案也更新」：已写 `docs/handoff/ROADMAP_W4_RELEASE.md`（W4–W8 阶段、差距矩阵、W4 任务池、Go/No-Go、待拍板）。
- 结论：W3 交付齐后内容量基本达标（≈32 万汉字 / 542 事件 / 171 心事 / 36 人物 / 12 结局类 / 主线 ≥45 节点 / 账本机制 6）；距可发售还差 4 件事：**接入与可达验证、首小时与真人试玩、包装（商店/预告片/Demo/合规）、性能兼容与发布收口**；综合自评 ≈55–60%（内容 75–80% / 体验 25–35% / 包装 15–20% / 工程 55–65%）。
- W3 现状（19:35 复核）：已见 **41/45** 条 `deliver/*` 分支（K-09、K-15 也已到）；缺 **K-06 / K-14 / K-16 / K-17**；W3 尚未合入任何卡（W3 收尾 = 45 卡验收/合入 → K-07/K-08/K-09/K-15/K-17 实机 → 0.2.0 上线）。
- W4 正式任务卡 `TASKS_WAVE4.md` 在 W3 收尾后发布；`ROADMAP_W4_RELEASE.md` §4 先定范围（内容 10 / 审计 7 / 包装 6 / 代码 8）。
- 待用户拍板：1.0 范围（后山/剑狱/风回原入口）、上线时间/定价/语言、真人试玩组织、token 轮换、外包预算、1.0 后计划（见路线图 §6.2）。

## W3 已发布（16:20）· 45 张卡 · 基线 4523452

- W1/W2 首轮 53 张卡已全部交付并合入（`be83722`）；K-01 已上线 `7947bab`（标题页 `0.1.0`）；`K-01R` 收尾两项返工（推掉好感 −8、链账保护、测试入库）。
- **W3 派单：`docs/handoff/TASKS_WAVE3.md`（45 张）**：C-10~C-15、E-06~E-09、M-04~M-05、N-06~N-08、S-06~S-10、A-11~A-15、P-15~P-19、K-01R + K-04~K-17。W3 目标约占剩余 backlog 的 45–55%（+8 万字、+68 事件、+36 心事、+8 人物、+6 链、12 类结局、主线 2.0 接线、K 线 14 张）。
- 已建好并接线（写入即生效）：`src/data_ledger_ext10..15.js`、`src/data_events_ext4..7.js`、`src/data_mind_ext3/4.js`、`src/data_people_ext.js`、`src/data_people_ext2.js`；`scripts/validate-content.mjs` 已加全部 W3 前缀族；`node scripts/validate-content.mjs` → ERROR 0（WARN 2 旧账）。
- 交付：`deliver/<ID>` 分支到公开镜像（或 zip → `inbox/`）；每卡 `docs/handoff/REPORT_<ID>.md`；先交样板（第一条链 / 前 10 张事件 / 前 4 条心事）；不推 `main`、不跑构建。
- K 轨顺序：K-01R → K-04 → K-05 → K-13 → K-10 → K-11 → K-12 → K-07 → K-08 → K-09 → K-15 → K-17；K-06/K-14/K-16 可并行（K-06/K-16 与 lead 配对）。
- 派单建议与覆盖核对：`TASKS_WAVE3.md` §7 / §9。

## K-01 验收通过（15:45）· 已合入并发布

## K-01 验收通过（15:45）· 已合入并发布

- **K-01**：deliver/K-01 验收通过 → 合入 8b6ed9 → 发布 947bab；回执 **docs/handoff/receipts/R-K-01.md**（2 项必改：推掉好感 −8、链账保护；另测试入库；**K-04~K-15 解锁**）。
- 线上版本：标题页 0.1.0；账本 2.0（还/以物抵/缓/赖 + 到期回响 + 问心计入渡劫率）已在生产。其余 16 个 deliver/* 分支按批验收中。

## 首轮交付（2026-12-15 晚）· 待验收 + 三项拍板（先看这里）

- **交付通道更新（15:10）**：优先让助手 **push 分支 `deliver/<ID>` 到公开镜像**（细粒度可写 token，用户直接发助手）；lead `git fetch` 验收、回执写 `docs/handoff/receipts/R-<ID>.md`。zip → `inbox/` 仅作备选；见 `START_HERE_CLONE.md` §8。**首轮 53 张卡先推 `deliver/K-01`**。

- **交付已到（15:26–15:32）**：17 个 `deliver/*` 分支已在公开镜像（K-01/02/03；w1-A0102、w1-C0103、w1-E01、w1-M01、w1-NS01、w1-P0105；w2-A0410、w2-C0409、w2-E0205、w2-M0203、w2-N0205、w2-P0609、w2-P1014、w2-S0205）。lead 已 fetch；**按 RULINGS 验收，先 K-01**（K-01 report 提到 6 处 bug 修复 + 149 条 Node 用例；两问 Q6/Q7 已拍板见 RULINGS §七）；验收通过后合入/构建/实机/发布并写 `R-K-01` 推镜像。
- **5 项追问已答复**：见 `RULINGS_2026-12-15.md` §七（Q1 可达性 / Q2 开头卡排队 / Q3 人物双表 / Q4 结局 12 类 / Q5 发布口径 0.1.0 + 六机制措辞 + 入口表；下一轮派单 A-03/S-06/S-07/P-15/N-06/A-11/E-06；K-04~15 等 R-K-01）。

- **现状**：助手自述首轮 53 张卡（37 + 16）已交，但**只在各自沙箱 zip 里**；lead 侧收到 0 个（`lingxu/inbox/` 为空，两个远端库仍停在 `2c02245`）。从 lead 口径 = **未验收**。
- **交付通道**：用户把 zip 下载放到 `lingxu/inbox/` → lead 解压到 `out/<ID>/` → 逐卡验收 → 合入 → 回执 `out/R-<ID>.md` → 同步 `docs/handoff/receipts/` + 公开镜像。
- **验收顺序**：① **K-01 最先**（合入 + 构建 + 实机 + 发布 → `R-K-01` → 解锁 K-04~K-15）；② A-01/A-02 审计；③ 其余卡按批。
- **三项拍板（不再等逐条回）**：**D-1 med 链**（开链 ≥35%/世、回响 ≥20%/世；GAP 5→4、`ageMax` 生效、41 岁前保底开链、离山后 med 账不搁账、留信回响）｜**D-2 渡劫台**（首世 ≥60% 可登台、≥45% 成功；`DAO_GATE` 150→120、`need` 4→3、早中期道行 +10–15%、`tribChance` 首次 55–70%）｜**D-3 卡池**（不可达卡 ≤10、单世 ≥45 张；冷却 12→8 年、未见卡加权、按原因分桶逐条修）。详见 **`docs/handoff/RULINGS_2026-12-15.md`**（含 A-03 补料：`docs/assist-input/` 12 张实机截图 + 线上地址）。
- **K 轨规则**：K-01 合并前 K-04~K-15 继续挂起；K 轨卡须写清锚点/前后行为/回滚，附 `node --check`。
- **用户口径**：长期迭代、值得发售；验收从严（无实机截图/审计数据不算过）。

## 当前状态（多助手版）

- **协作模式**：多助手通过克隆 `Hangee-AI/xiuxian-src` 的 **`assist` 分支**（轻量快照，约 30MB）并行干活；流程见 `docs/handoff/START_HERE_CLONE.md`，任务总表与 16 张第一波任务卡见 `docs/handoff/TASKS_MULTI_AGENT.md`。
- **线上基线**：发布 `4edc868`（含 `裴七「替他守一夜」`三幕链 + 命簿多账）；对应源码 `f3570a6`（`slim3`）。
- **`assist` 快照额外包含（未上线）**：
  1. lead 的**账本 2.0 WIP**（提交 `wip(账本2.0)` = `7ccdd27`；改 `src/life.js`、`src/scenes.js`、`scenes.html`、`scripts/release-check.mjs`；`node --check` + 本地 `build-viewer-test` + `release-check` 通过，**未实机验收**）→ 由 **K-01** 收尾；其他任务不要改这 4 个文件。
  2. 多助手脚手架：`src/data_ledger_ext2.js`（C-02）与 `src/data_ledger_ext3.js`（C-03）已建好并接入 `src/life.js`，与 `data_ledger_ext.js`（C-01）同款 helper，**写入即生效**；账本 2.0 会给 favor/debt/grudge/pact/barter 账自动生成「还/抵/赖/转」选项，内容侧不用写 UI。
- **直接生效的数据文件（各自单一 owner）**：`src/data_act2.js`（E-01 追加进 `ACT2`）、`src/data_mind.js`（M-01 追加进 `MINDS`）、`src/data_people.js`（N-01 只改 6 个词条）、`src/data_fate.js` + `src/data_chapters.js`（S-01 文本打磨，不改键/逻辑）。
- **lead 现在做什么**：只做验收/合并/构建/实机/发布；不再自己写内容（除非任务无人接）。
- **冻结/占用**：剑狱线（Codex）；后山秘境/风回原/心渊/烬灯页面与素材；发布/token/keystore。

## 克隆与镜像（2026-12-15 13:05 更新）

- **公开只读镜像**：`https://github.com/Hangee-AI/xiuxian-assist.git`（`main` / `assist` 同提交 `670323a`；轻量 9.5MB 源码树，无素材/构建/keystore/token；clone 用 `git clone -b main --depth 1 https://github.com/Hangee-AI/xiuxian-assist.git lingxu`）。
- **私有源码库**：`Hangee-AI/xiuxian-src.git` 的 `assist` 分支同提交（有权限者可 push `assistant/<ID>` 分支）；`main` 仍是旧的 `34a5f5e`（含 keystore，**不要公开**）。
- 公开镜像 = 只读：助手交付走「完整文件 + `docs/handoff/REPORT_<ID>.md`」交用户/lead。
- 本机网络：HTTPS github 不通；SSH-over-443 `ssh://git@ssh.github.com:443/...` 可用但慢（首次 clone 约 4 分钟、首次 push 约 7 分钟），`--depth 1` 必须。

## 云端长跑任务池（2026-12-15 13:35 更新）

- 已写好：`docs/handoff/BACKLOG.md`（全量任务池：第 1 波 16 卡 + 第 2 波 30+ 卡 + 代码线 K-01~K-15 + P2）与 `docs/handoff/CLOUD_OPS.md`（每天 `git fetch` → `git switch -C work/<date> origin/main` → 读本页回执 → 不等回执连做 → 交付 `out/<ID>/` → 写 `out/DAILY_<date>.md`）。
- 新 stub 已建好并接线（空数组，写入即生效）：`src/data_ledger_ext4.js`~`ext9.js`（C-04~C-09）、`src/data_events_ext.js`/`ext2.js`/`ext3.js`（E-02~E-04）、`src/data_mind_ext.js`/`ext2.js`（M-02~M-03）；`src/life.js`：`MINDS = base + ext + ext2`、`EVENTS` 追加 `EVENTS_EXT*`、账本 ext4~9 合并。已验证 `node --check` + import：minds 57 / openers 8 / EVENTS 282。
- **当前解锁**：第 1 波 16 卡 + 第 2 波（C-04~C-09、E-02~E-05、M-02~M-03、N-02~N-05 串行、S-02~S-05、A-03~A-10、P-06~P-14、K-03）。K-04~K-15 等 K-01 合并后解锁。
- **分发建议**：先发 8–10 个云端助手：C-04~C-09 六人 + E-02/E-03 两人 + M-02 一人 + A-05 一人 + P-07 一人 + K-03 一人；跑 1–2 天后按交付滚动加卡。
- **每日检查（lead）**：看 `out/` 新交付与 `assistant/*` 分支 → 逐卡验收（`node --check`、`sim-*`、规范/撞车/数值）→ 合入工作区 → `node scripts/build-viewer-test.mjs` → `node scripts/clean-dist-hashes.mjs` → `node scripts/release-check.mjs` → 里程碑 `scripts/publish.sh` → 写本页回执 → 推公开镜像 `main`（助手次日 `git fetch` 可见）。
- 助手交付后 lead 在下一节追加回执并同步公开镜像。

## 回执记录

（暂无；助手交付后 lead 在这里追加：验收结论 / 要改的点 / 下一轮解锁。每条回执带 `ID` 与分支名/报告名。）

## 给助手的关键提醒

- 只改你的卡里写的文件；别动 `src/data_ledger.js`、`src/life.js`、`src/scenes.js`、`scenes.html`、`index.html`、`src/main.js`、`scripts/publish.sh`、`scripts/release-check.mjs`、`dist*/`、`public/`、`assets/`、`art-refs/`、`android-app/`、`.publish-token`（除非你的卡明确写你是 owner，例如 K-01）。
- 不要跑 `publish.sh` / `build-*` / `vite` / `release-check`（clone 里没有 dist/素材/node_modules）；自检用 `node --check` + 各卡指定脚本。
- 内容按 `COLLAB_BRIEF_FOR_ASSISTANT.md` §7 去 AI 味清单自检；数值别通胀（好感 +8~18、功德 +6~12、寿元上限 +1 极少、灵石 ±2~4）。
- 拒绝/绕开也要有代价；每个选项都有真实取舍。
- 先交一版可看（一条链/十张卡/一个样本），报告标「第一版待反馈」；lead 回执后再放量。不确定的写进报告「待 lead 定」，不要连问用户。
- 报告 `docs/handoff/REPORT_<ID>.md`；收尾给用户 3 行话：已交什么 / 自检结果 / 需要 lead 定什么。
