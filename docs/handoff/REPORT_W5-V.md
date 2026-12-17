# REPORT_W5-V · 灵墟 W5 第 1 批玩家可见走查（自动实机，非真人试玩）

- 日期：2026-12-18 00:47 CST
- 基线：`lingxu/integration` @ `8f0f71f643269f501ea1596ce850d59bf607dc28`（`docs(LX-INT12): 回填 push 成功状态`）
- 环境：Linux 容器 + 本地静态服务 `127.0.0.1:5313`（由基线源码临时构建 `dist/`，**未改任何源码**）；Google Chrome 157.0.8103.38 headless（Playwright）；Node v22.23.4
- 视口：1440×900 与 390×844（390 为 `is_mobile + has_touch`）
- 截图目录：`docs/review/W5/shots/`（114 张，全部已校验像素尺寸与命名后缀一致：`-1440.png` = 1440×900，`-390.png` = 390×844）
- 说明：**自动走查，不是真人试玩**。为覆盖到后段玩法，部分状态用存档注入 / `window.__scene` 调试钩子（见 §4）；所有截图均为真实浏览器渲染 + 真实 DOM 点击，没有修图或重绘。

## 0. 结论摘要

- V 轨 15 项：通过 11 项（其中 V1-3 带 P1-4 观察）、不通过 3 项（V1-2 / V1-6 / V2-11）、缺素材兜底 1 项（V2-15）。
- 重点覆盖项：G-01 六行动、I-03 破境三选一、E-14/15/16 新事件卡、云游实机、C1 补字卡、标题页/舆图首屏均有实机截图；**I-04 心魔三问不在基线 8f0f71f**（见 P0-5）；**云游入口与移动端触控移动有缺口**（P0-3/P0-4）。
- P0 / P1 只记录不修，明细见 §3。

## 1. V1 · 前 5 分钟（逐项表）

> 结论只用：通过 / 不通过 / 缺素材兜底；括号内为限定语。截图列按「1440 / 390」成对给出。

| ID | 结论 | 截图（1440 / 390） | 证据 |
|---|---|---|---|
| V1-01 标题 | 通过 | `v1-01-title-1440.png` / `v1-01-title-390.png`；附 `v1-01-about-1440.png` | 主视觉 `keyart-v3-a` 走 `<picture>`：实际加载 `keyart-v3-a-1600.webp`（nat 1440）/ `keyart-v3-a-960.webp`（nat 389）；`gate-lite` 动效背景 nat 720；页脚可见 `v0.3.0 · 存档只留本机`（`index.html:319`）；主按钮「启航」为 primary，8 个菜单项可见；`scrollWidth == innerWidth`（1440/390 均无横向溢出）；标题页唯一 404 为 `assets/video/intro-a-poster.jpg`（clone 缺视频，§1.2 预期）。**说明页版本号仍为 `网页版 v0.2.1`**（`src/legal-config.js:16` → `src/main.js:653`），且入口说明仍写「启航 / 继续命途进山门全景」，与启航实际路径不符（见 P1-1、P1-2）。 |
| V1-02 开始 | **不通过**（序章绕过；身份/测灵根通过） | `v1-02-firstrun-1440.png` / `v1-02-firstrun-390.png`；`v1-02-root-1440.png` / `v1-02-root-390.png`；`v1-02-prologue-fallback-1440.png` / `v1-02-prologue-fallback-390.png` | 「启航」`#menu-new`（`index.html:285-289`）直接把 `location.href` 设为 `./scenes.html?first=1`（`src/main.js:829-838`，注释写明「启航不再绕全景页」）。序章只在「继续命途 → `enter()` → `panorama.html`」（`src/main.js:817-827`），而继续命途需要已有存档，新玩家看不到序章；直接开 `panorama.html` 可见 `#intro-title` / `#intro-skip`，但 `#intro-video` 无 src/ready=0，跳过/回退后显示「此处的全景还没生成 / 把 2:1 的等距圆柱图放到 assets/pano/gate.jpg」（`src/pano.js:1988` error→`endIntro`，clone 缺视频/全景属预期）。身份页（少年/少女、姓名）→ 命格 → 出身卡 →「第一笔·已落」→ 测灵根 `#roll` 全部可用：1440/390 均显示「木灵根 · 极品 · 主木副火 · 本命法器 青藤杖 / 纯度 74 / 渡劫成功率 +28%」，`pageerrors=[]`。 |
| V1-03 第一张事件卡 | 通过（HUD 同屏见 P1-3） | `v1-03-first-card-1440.png` / `v1-03-first-card-390.png`；`v1-03-result-1440.png` / `v1-03-result-390.png`；`v1-03-normal-card-1440.png` / `v1-03-normal-card-390.png` | 首卡：kicker `出身 · 进门`、年龄 `十六岁`、标题 `你从哪儿来`、正文、命格注、5 个选项（带寿元/灵石/符预览）→ 卡面 5 段完整；`ArrowDown` 后焦点移到第 2 项（文本含 `镇上商户 · 铺子出身`），按数字 `2` 直接选中并进入「已录」结果页（含「继续」）；`reduceMotion:true` 下仍能选中并进入结果（`picked=true`）。DOM 中 6 项资源均存在（`灵石8 / 丹药0 / 护身符0 / 草药3 / 信物0 / 材料0`）。**观察**：首局 `body.first-run` 把 `#hud` 等 `opacity:0`（`scenes.html:191-204`），且 `.ev-scene` 隐藏（`scenes.html:253`）；因此首卡截图看不到 HUD 资源条；首局结束后的普通事件卡（等待开场 3s 后）在 1440 可见被遮罩压暗的 6 项资源行（`v1-03-normal-card-1440.png`），390 则按响应式隐藏 `.vc-res`（`scenes.html:2654/2701`）。音效见 V2-15。 |
| V1-04 第一次命簿 | 通过 | `v1-04-bio-1440.png` / `v1-04-bio-390.png`；`v1-04-bio-people-1440.png` / `v1-04-bio-people-390.png`；`v1-04-mind-1440.png` / `v1-04-mind-390.png`；`v1-04-ledger-1440.png` / `v1-04-ledger-390.png`；`v1-04-bag-1440.png` / `v1-04-bag-390.png` | 新面板样式统一（深蓝金边、宽面板），人物/心事/因果/袋子四页均可打开。人物页「身边人 · 7」：`陈执事 / 沈 / 那个女子 / 白棠 / 赵 / 青梧 / 掌门`；5 个有 H04R 素材的人物加载真图（`h04r-chen-40.jpg`、`h04r-nvzi-40.jpg`、`h04r-baitang-40.jpg`、`h04r-qingwu-40.jpg`、`h04r-zongzhu-40.jpg`，naturalWidth 均为 34），`沈/赵` 因 clone 缺 `assets/npc/a_*.png` 回退首字（预期兜底，不报 P0）。因果页可显示注入的 2 条账本行（借沈三 6 灵石 / 药圃人情）及操作按钮。 |
| V1-05 第一次行动 | 通过 | `v1-05-map-1440.png` / `v1-05-map-390.png`；`v1-05-action-1440.png` / `v1-05-action-390.png`；`v1-05-result-1440.png` / `v1-05-result-390.png` | 舆图底部 6 个行动按钮全部可见且可点：`seclude 静修 / travel 游历 / visit 访友 / work 营生 / explore 探秘境 / rest 休养`（`scenes.html:3461-3466`），1440 与 390 均一行/两行完整显示，无横向溢出；点「游历」打开一屏选项（选项写清「寿元 −1 年 / 得… / 险…」），点「休养」结算条显示「第 17 年 · 休养·睡一年 / 做了什么：你睡了一年 / 得到什么：气血回满 / 付出什么：寿元 −1 年」。 |
| V1-06 第一次回响/账本 | **不通过**（账本链前 3 年不可见；心事不重复通过） | `v1-06-ledger-1440.png` / `v1-06-ledger-390.png`；`v1-06-mindcall-1440.png` / `v1-06-mindcall-390.png` | 账本面板能渲染账本行（截图为注入 2 条示例，见 §4）。但按基线代码，账本开头 `lg_lend_open`（`src/data_ledger.js:43`，`ageMin:20`）的开放年由 `due = 22 + seenN * LEDGER_OPENER_GAP`（`src/life.js:5480,5490`）决定，最早 22 岁；`16 岁开局`下前 3 年（16–18 岁）数学上撞不到。40 世模拟（每年 `drawEvent` + 选第 1 个可用选项）首条 `lg_` 年份：`n=40 min=25 median=34 max=55, <=18: 0/40, <=19: 0/40, first5=[25,25,32,32,32], ids={lg_lend_open:33, lg_lg_coal_sun_give_0:7}`。心事「叫住」不重复：连续两年在舆图触发，1440 年 20 年 `自己答应过自己的事·数屋脊`，年 21 `w_04 · 背篓里的饼`；390 同理两次不同（`same=false`），截图可见下方「先记着 / 应下」卡。 |

## 2. V2 · 前 30 分钟（逐项表）

| ID | 结论 | 截图（1440 / 390） | 证据 |
|---|---|---|---|
| V2-07 试炼斗法 | 通过 | `v2-07-duel-start-1440.png` / `v2-07-duel-start-390.png`；`v2-07-duel-result-1440.png` / `v2-07-duel-result-390.png` | 剑冢面板 `#sword-duel`（`src/scenes.js:4036`）打开 `#card-duel`：6 个行动按钮（`[data-cd]`）、双方牌面/气血/势/胜率 100%（测试时低随机数）、回合日志；实点攻击至结束，`duelStats = {runs:1,wins:1,losses:0,lastFoe:'剑冢剑灵'}`，结果面显示大字「胜」+「剑意 +2 · 道行 +7 · 寿元 -1 年」+ 收起按钮，390 首屏完整可见。 |
| V2-08 丹道制符 | 通过 | `v2-08-alchemy-list-1440.png` / `-390.png`；`v2-08-alchemy-heat-1440.png` / `-390.png`；`v2-08-alchemy-dan-1440.png` / `-390.png`；`v2-08-alchemy-fu-1440.png` / `-390.png` | 炼丹房面板选方→火候→成品；实点 `r_liaoshang`（文火）成功：材料 `herb 10→9`，产物 `items.p_liaoshang 1`；再切「符」页实点 `r_quhan` 成功：`herb 9→8, blood 2→1`，产物 `items.t_quhan 1`；结果面明确显示「落笔成了 · 驱寒符 / 文火 · 成算 90% · 耗 1 年 / 驱寒符 下品 ×1」与成就解锁，消耗与产出同屏可见（`alchemy-heat/dan/fu` 截图）。 |
| V2-09 命格三选一 | 通过（390 确认钮需下滑，P1-3） | `v2-09-fate-pick-1440.png` / `v2-09-fate-pick-390.png`；`v2-09-fate-pick-390-bottom.png`；`v2-09-fate-panel-1440.png` / `v2-09-fate-panel-390.png` | 首局身份提交后弹出命格三选一（1440 首屏可见 3 卡 + 换三张/先不选/就定这个命格）；选定后 `life.fateCard='fuyuan'`，命格面板显示「福缘深厚 这一世 / 1/14」，`life.chronicle` 写入 `命格既定 · 福缘深厚：福星照命，福多则累。`；后续事件卡带上「命格·福缘深厚」注与额外选项。**390 布局**：3 卡底 724，`换三张` 777-821，`就定这个命格` 931-975 超出 844 视口；内层 `.fp-wrap` `clientHeight 852 / scrollHeight 958`，需下滑 106px（可滚到底，滚动后按钮 807-851 可见，见 `v2-09-fate-pick-390-bottom.png`），非死路但不满足「一屏」。 |
| V2-10 后山寻物 | 通过 | `v2-10-more-entry-1440.png` / `-390.png`；`v2-10-explore-intro-1440.png` / `-390.png`；`v2-10-explore-choices-1440.png` / `-390.png`；`v2-10-explore-found-1440.png` / `-390.png`；`v2-10-explore-settle-1440.png` / `-390.png` | 主游戏「更多」抽屉（`#btn-more`）含「后山秘境 · 寻物」入口（同屏列 10 项：入门/出门/天时/世人/宗门/坐骑/后山秘境·寻物/图鉴/成就/命簿），点击后进入 `shijing.html?from=scenes#back`。实点 `#btn-explore` → 开始 → `入雾林 · 听雾` → `观景` → `得信物`（低随机数）：状态栏 `气力 7/10 · 气血 106/172 · 信物 1/3 · 线索 1/4`；出山结算显示「收束此行 · 出山」，`bag.tally=1`、`life.shijing={runs:1,tokens:1}`、年份 16→17；1440/390 流程一致。 |
| V2-11 云游 | **不通过**（入口仅 1 处；移动端无位移；三区/技能/破坏/落地通过） | `v2-11-entry-about-1440.png` / `-390.png`；`v2-11-yujian-gate-1440.png` / `-390.png`；`v2-11-yujian-sword-1440.png` / `-390.png`；`v2-11-yujian-backhill-1440.png` / `-390.png`；`v2-11-yujian-skill-1440.png` / `-390.png`；`v2-11-yujian-destroy-1440.png` / `-390.png`；`v2-11-yujian-cg-1440.png` / `-390.png`；`v2-11-backhill-from-yujian-1440.png` / `-390.png` | **入口**：标题页提示条 `#title-yujian-hint`「云游 · 御剑已收入『说明 → 附录』· 点此查看」（`index.html:301-303`、`src/main.js:842-853`）+ 说明附录 `#about-yujian href=./yujian.html`；`scenes.html/scenes.js` 中无 yujian 入口（grep 为空），舆图/更多 0 处 → 仅标题 1 个页面（同页 2 链接）。**三区**：gate/sword/backhill 均可切，三区坐标与牌签正确（`壹·山门·云阶 / 贰·剑冢·万剑 / 叁·后山·三界门`）；WASD+Shift `sim(1.0)` 位移 z 69→41.25。**技能**：5 个按钮（九剑/斩空诀/七十二剑/翻天印/万剑归一）均可点；九剑后 `destroyed=1, broken=3`、`breakablesAlive=45/48`、HUD「破 3」，截图可见地面坑洞。**落地**：`landNow`→CG「灵墟 · 后山 / 后山秘境 · 山坳」图片 `realm-v3-960.jpg` nat 960；点 CG 进入 `shijing.html?from=yujian#back`，`lingxu.yujian.v1` 独立保存 `best={seen:0,broken:7,lastZone:'gate'}`，主存档 `lingxu.save.v1` 字符串完全不变（`saveSame=true`）。**移动端触控**：390 下技能按钮 71×44 可点、`touch-action:none`，拖拽只改 yaw（0→0.336），**pos 不变 [0,2.02,48]**；无摇杆/前进 UI，`updateMovement` 只读 `KeyW/ArrowUp`（`src/yujian/main.js:873`），触屏无法前进（P0-4）。 |
| V2-12 后山五景画质 | 通过 | `v2-12-back-1440.png` / `-390.png`；`v2-12-grove-1440.png` / `-390.png`；`v2-12-abyss-1440.png` / `-390.png`；`v2-12-burn-1440.png` / `-390.png`；`v2-12-deep-1440.png` / `-390.png` | 五景全部实际渲染（WebGL，桌面 `quality=high`、390 `quality=mid`），无旧占位：`后山 · 山坳`、`雾林 · 听雾`、`心渊 · 守塔人`、`烬灯 · 长明`、`后山深处 · 石阵`；截图见 3D 场景、题字与说明，`#fallback` 文案未出现（`#fallback` 仅 `.show` 才 `display:flex`，`shijing.html:464-468`）；1440/390 均无横向溢出。 |
| V2-13 结局 | 通过 | `v2-13-ending-1440.png` / `-390.png` | 注入「渡劫成功 + resolve=up」后触发 `showDeath`：族系结局 `碑`（`大限 · 碑`，`封印 碑`，副题 `第 84 年 · 练气 · 享年 84`）+ CG `ending-ascend-v1.jpg`（桌面 nat 620；390 切到 `ending-ascend-v1-portrait.jpg` 并在截图加载）+ 大字卡与结语（「后来有人来拓字…你是第七个」）；记录落盘：`life.cgSeen={ending_ascend:1}`、`life.flags.endingRecorded=1`、`lingxu.codex.v1.cats.endings={stele:1}`。 |
| V2-14 图鉴/成就 2.0 | 通过 | `v2-14-codex-1440.png` / `-390.png`；`v2-14-codex-detail-1440.png` / `-390.png`；`v2-14-achievements-1440.png` / `-390.png`；`v2-14-achievements-play-1440.png` / `-390.png` | 图鉴标题「旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列」，进度 `0/317`、去重 `0/263`；新玩法 6 类明细 `duel 16 / g3_recipe 16 / g3_product 16 / scenery 20 / relics 4 / treasure 1 = 73`（`src/codex.js:15-17,202`），展开 `斗法对手` 可见 16 条目（`v2-14-codex-detail-*`）。成就标题「已达成 4/60」，7 组共 60 行，新增「历练」组 `0/17`（`src/achievements.js:41`），滚动截图可见 17 行。 |
| V2-15 声音 | 缺素材兜底（接线/开关正常；曲目听辨需完整包） | `v2-15-settings-1440.png` / `-390.png` | 首次点击后音频上下文正常创建：标题页 click → `AudioContext ctxs=1, oscillators=3`；主游戏首次 pointerdown → `ctxs=3, bufferSources=5`（BGM 文件 404 后走程序化回退，`bgm-1..6.mp3` 404 均在日志）；云游点技能 → `ctxs=1, osc=1, buf=1`（`src/yujian/fx.js:499-526`）；结局 `playEnding` → `osc 7→13, buf 6→9`（`ending.mp3` 404 回退）。设置里「音效」「背景音乐」可关：点击后 `lingxu.settings.v1` 持久化为 `sound:false, bgm:false`，再点恢复。可分辨音频路径 4+ 处已按上下文/事件计数确认，但 clone 无 8 首 BGM（仅 `assets/voice/chest_open.mp3`），**无法做真人听辨级的 4 处曲风区分**；另标题页无 BGM（`src/main.js` 未接 bgm），仅点击音效。 |

## 3. P0 / P1 发现（只记录，未修）

> 严重度口径：按 `DISPATCH_W5_VISIBLE.md` §2「缺口就是下一轮的 P0」，V 清单缺口记 P0；可见一致性/移动端可用性问题记 P1。

| 编号 | 级别 | 现象 | 证据（file:line + 原始数据） |
|---|---|---|---|
| P0-1 | P0（待 lead 定修正/验收口径） | V1-2 新局「启航」绕过序章，新玩家无入口看 `intro-a/b` 或图文轮播 | `src/main.js:829-838` `startFirstRun()` 直接 `location.href='./scenes.html?first=1'`（注释「启航不再绕全景页」）；序章只在 `src/main.js:817-827` `enter()`→`panorama.html`（继续命途，需旧档）；`src/pano.js:1930/1942` 两段视频。复现：无档打开标题点启航 → 直接进入「你是谁」身份页，`panorama.html` 未加载。 |
| P0-2 | P0（若「前 3 年」按 16–18 岁字面口径） | V1-6 账本开头链在前 3 年撞不到 | `src/life.js:5480` `LEDGER_OPENER_GAP=3`，`src/life.js:5490` `due=22+seenN*3`；`src/data_ledger.js:43` `lg_lend_open`。40 世模拟首条 `lg_`：`min=25 median=34 max=55, <=18 0/40, <=19 0/40`。 |
| P0-3 | P0（待 lead 定口径：按页面 vs 按链接） | V2-11 云游入口只有标题页 1 处（同页提示条 + 说明附录 2 链接），舆图/更多 0 | `index.html:301-303` 提示条；`#about-yujian href=./yujian.html`（`v2-11-entry-about-*`）；`grep -rn yujian scenes.html scenes.js src/main.js src/scenes.js` 仅标题侧命中，主游戏无入口。 |
| P0-4 | P0 | V2-11 移动端可触控但无法前进：拖拽只转向，无摇杆/前进按钮，移动硬读键盘 `KeyW/ArrowUp` | `src/yujian/main.js:823` 触控只改 yaw；`:834` 仅 `pointerType==='mouse'` 轻点施法；`:873` `const W = keys.has('KeyW') || keys.has('ArrowUp')`。390 实测：拖拽后 `yaw 0→0.336`，`pos [0,2.02,48]` 不变；`joystick=false`、`movementUI=0`。 |
| P0-5 | P0（基线缺项） | I-04 心魔三问不在基线 8f0f71f，W5 强调的 I-03 外第二项新玩法缺失 | `git merge-base --is-ancestor c1b91e8 8f0f71f` → 否（`Baseline lacks I-04 feature c1b91e8`）；基线 `git log --grep I-04` 为空；功能提交 `c1b91e88`（`feat(I-04): 心魔三问一屏三选一 + 跳过 + 答对减心魔/答错折损`）在 `main 61f6ba9` 内、`deliver/I-04` 分支交付（`e618344` 为报告回填）。基线页面无「心魔三问」入口/卡面，本报告未能实机验收 I-04。 |
| P1-1 | P1 | 版本号不一致：标题 v0.3.0，说明页 v0.2.1 | `index.html:319` `v0.3.0 · 存档只留本机`；`src/legal-config.js:16` `version: 'v0.2.1'`；`src/main.js:653` 渲染到说明页（`v1-01-about-1440.png` 文本「网页版 v0.2.1 · 制作：灵墟项目组」）。 |
| P1-2 | P1 | 说明页入口说明过期：仍写「启航/继续命途进山门全景」，实际启航直接进 2D 首局 | `src/main.js:14` 注释与说明页文案；对比 `src/main.js:836` `./scenes.html?first=1`。 |
| P1-3 | P1 | 390 命格三选一首屏看不到确认按钮「就定这个命格」（需内层下滑 106px） | `scenes.html:3229` `.fp-wrap` `max-height: calc(100vh - 36px); overflow-y:auto`；实测 390：按钮 `top 931 / bottom 975`（视口 844），`.fp-wrap ch=852 sh=958`；滚到底后 `top 807 / bottom 851` 可见（`v2-09-fate-pick-390-bottom.png`）。 |
| P1-4 | P1（待 lead 定：是否要求同屏） | 首局第一张事件卡看不到 HUD 资源条；390 所有场景隐藏 6 项资源条 | `scenes.html:191-204` `body.first-run #hud ... opacity:0`；`:253` 首局隐藏 `.ev-scene`；`:294-296` 面板遮罩 z9 盖住 `#hud` z6（开场 3s 后普通卡在 1440 可透出 6 资源行，`v1-03-normal-card-1440.png`）；`:2654/:2701` 移动断点 `.vc-res{display:none}`。 |

## 4. W5 重点覆盖项（专项）

| 项 | 结论 | 截图 | 证据 |
|---|---|---|---|
| G-01 六行动 | 通过 | `v1-05-map-1440/390.png`、`v1-05-action-1440/390.png`、`v1-05-result-1440/390.png` | 6 个 `dock-act` 全部可见可点（ID 见 V1-05）；选项屏写明消耗与收益；休养结算条完整（`第 17 年 / 气血回满 / 寿元 -1 年`）。 |
| I-03 破境三选一 | 通过 | `w5-i03-choice-1440/390.png`、`w5-i03-success-1440/390.png`、`w5-i03-fail-1440/390.png` | 一屏 3 选 1：`steady 稳破 80% / 耗15年 / 失败损1年寿元，不降境界不清空`、`pill 以药助 80%`（无丹时 disabled 且写「需要一颗丹」）、`force 强行 90% / 失败损3年寿元，心魔+1`（`src/life.js:8840-9035`，`src/scenes.js:10477-10554`）。失败字卡「出关·未成 / 境界仍是练气，没有跌落，也没有清空，还能再来 / 寿元−1年（剩44年）」；成功字卡「出关 / 筑基 / 境界 练气→筑基 / 寿元 84→140 / 破法 稳破」，状态 `realm 0→1`。 |
| I-04 心魔三问 | **缺（基线未合）** | 无（基线无入口） | 见 P0-5；`c1b91e8` 不在 `8f0f71f`，在 `main 61f6ba9`/`deliver/I-04`。 |
| E-14 新事件卡 | 通过（实机强制出卡） | `w5-e14-card-1440.png` / `-390.png` | `a2e12_yaopu_seed`「墙根那把籽」（`src/data_events_ext12.js:22`），卡面场景图/正文/命格注/4 选项实机渲染，点 1 出结果；1440 HUD 资源行可见，390 排版无溢出。 |
| E-15 新事件卡 | 通过（实机强制出卡） | `w5-e15-card-1440.png` / `-390.png` | `a2e13_shiji_jar`「小罐里的东西」（`src/data_events_ext13.js:22`），卡面/选项/结果正常。 |
| E-16 新事件卡 | 通过（实机强制出卡） | `w5-e16-card-1440.png` / `-390.png` | `a2e14_cloud_tassel`「风里一截剑穗」（`src/data_events_ext14.js:23`），卡面/选项/结果正常。 |
| C1 补字后事件卡 | 通过 | `w5-c1-card-1440.png` / `-390.png`（`v1-03-normal-card-*` 同卡） | `a2e9_page_37`「第三十七页」（`src/data_events_ext9.js:21`，正文约 160+ 字）：卡面 5 段完整、段落不挤、选项 4 条（含代价），1440 卡高 560 左右不超视口；390 可滚动/完整显示 4 选项；无文字截断/重叠。 |
| 云游入口 | 不通过 | `v2-11-entry-about-1440/390.png`、`v2-11-yujian-*` | 见 P0-3；标题页 2 链接可用（点提示/说明附录可进 yujian），舆图/更多无入口。 |
| 0.3.0 版本号 | 部分通过 | `v1-01-title-1440/390.png`、`v1-01-about-1440.png` | 标题页 `v0.3.0` 正确；说明页 `v0.2.1` 旧值（P1-1）。 |
| 标题页 / 舆图首屏 | 通过 | `v1-01-title-1440/390.png`、`v1-05-map-1440/390.png` | 标题：主视觉/版本/按钮/无破图；舆图首屏：山门+7 个热点+底部 6 行动，390 两列卡 + 六宫格行动 + 「渡劫·闭关」按钮完整可点；均无横向溢出。 |

## 5. 缺素材与兜底（按 §1.2，不报 P0）

本次日志中去重后的 404/缺件（均为 clone 轻量化预期）：

- 视频/开场：`/assets/video/intro-a-poster.jpg`（以及 `intro-a.mp4`/`intro-b.mp4` 未随 clone）；`panorama.html` 跳过序章后显示「此处的全景还没生成 / 把 2:1 等距圆柱图放到 assets/pano/gate.jpg」——兜底文案正常，无白屏/报错。
- 全景：`/assets/pano/gate.jpg`、`/assets/pano/gate-sphere.jpg`。
- BGM：`/assets/voice/bgm/bgm-1..6.mp3`、`ending.mp3` 404（仅 `assets/voice/chest_open.mp3` 在）；BGM 走程序化合成回退，`scenes` 首次点击后 `ctxs=3/buf=5` 正常发声上下文，无 pageerror。
- 立绘/头像：`/assets/npc/a_01.png`、`a_09`、`a_10`、`b_01`、`b_08`、`b_09`、`b_10`、`c_04`、`c_07`、`c_08`、`d_01`、`e_01`、`sword_keeper.png`、`w_herb_girl.png` 404；h04r 5 人真图正常；缺图人物回退首字（`沈/赵`），无破图。
- 其他：`assets/cg/s01_gate.jpg`、`assets/hero/hero_face.png` 404；未构建的附录页 `dungeon.html`/`petal2d.html`/`abyss.html` 被场景预检 fetch 产生 404（本地静态服务只放了本次走查所需页面，未跑 `build-abyss/backhill/secret-realm`；不影响 V 轨 15 项）。
- 全流程 `pageerrors = 0`；各页 `scrollWidth <= innerWidth`。

## 6. 走查方式与可复现性

- 复现：在基线 `8f0f71f` 上 `npx vite build --emptyOutDir false && node scripts/_scenes-only.mjs && node scripts/build-yujian.mjs && node scripts/build-shijing.mjs && node scripts/build-pixelfx.mjs`，再 esbuild `src/pano.js`，`python3 -m http.server 5313 --directory dist`；Chrome headless，Playwright 视口 1440×900 / 390×844。
- 状态注入（明确标注，非自然游玩）：V1-04/V1-06 的人物 `met` 与账本行、V2-08 的材料（`herb=10, blood=2`）、V2-13 的渡劫成功/`resolve=up`、I-03 的 `merit=90` 与 `Math.random` 定向（成功 0 / 失败 0.999）、C1/E-14/15/16 用 `window.__scene.card()` 强制出卡（卡数据与渲染均为真实游戏代码）、云游三区用 `__yujian.teleport/sim` 辅助。其余点击（启航、身份、命格、测灵根、六行动、命簿面板、试炼、炼丹制符、后山探索、云游技能/落地、图鉴/成就、设置）均为真实 DOM 操作。
- 未跑：`build-*` 全量发布、`release-check`、`publish.sh`、部署；未改任何源码。

## 7. 待 lead 定

1. P0-1：V1-2 序章是产品有意从「启航」摘掉（则请更新 V1-2 文案），还是需要恢复进入 panorama？
2. P0-2：V1-6「前 3 年」是否指 16–18 岁；按字面基线账本最早 22 岁（实测 40 世 min 25）。
3. P0-3：云游「入口至少 2 处」按页面还是按链接计；若按页面，需把 J-01 舆图/更多入口合入基线。
4. P0-5：I-04 需按 `deliver/I-04` / `main 61f6ba9` 单独补验，或把基线推进到已合入提交后重跑本条。
5. P1-4：V1-3 是否要求事件卡打开时 HUD 资源条同屏可见（当前首局隐藏、390 全隐藏）。

## 8. 交付记录

- 分支：`deliver/W5-V`（基于基线 `8f0f71f643269f501ea1596ce850d59bf607dc28`，只新增本报告与 `docs/review/W5/shots/` 114 张截图，未改源码）
- 本地 `git rev-parse HEAD`（报告+截图提交）：`91f1e4760679ac248cc657a474fd42dc281f1cfc`
- `git ls-remote origin refs/heads/deliver/W5-V` 原始输出（push 后核对）：

```text
91f1e4760679ac248cc657a474fd42dc281f1cfc	refs/heads/deliver/W5-V
```

- 说明：上表为「报告+截图」提交 `91f1e47` 的推送核对；之后仅回填本节交付记录形成一次 docs 提交，源码与截图内容不变。

