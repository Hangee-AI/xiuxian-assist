# R-31 A 批（12 卡）· 重建首页 / 等待页 / 前 5 分钟 · 1.0.0-rc.11

> 2026-12-23 · 基于 `dispatch/R-31` (47c95268) + 定稿 OPTIMIZATION_PLAN_2026-12-23_REBUILD.md。只做 A 批，不动 3D 宗门、不删旧素材/旧图/旧立绘、不推发布。

## 改了什么（逐卡对应锚点）

| 卡 | 落点 | 结果 |
|---|---|---|
| A-01 首页 | `index.html #title-bg`、`src/main.js setupTitleBackdrop` | 恢复旧版 `keyart-v3-a.jpg`（960/1600/2560 srcset）+ `gate-lite.webp` 动效层；三帧 B1 keyart 不再出现在首页（`__titleA3.frames=['v3a']`、`cyclable=false`） |
| A-02 等待页 | 新增 `src/wait-screen.js`，接入 `w7b5.js transitionTo / playSceneTransition` 与 `#lx-boot` | 新等待页：三张主视觉（16:9 + 9:16）轮换、进度条、跑步小人、16 条随机不重复小提示、点击/空格跳过；最短 2400ms，减少动效走静态+1.2s；离页与站内换景均走；`decorateBoot` 把 scenes 到站页装扮成同款等待页，保留真实加载进度账本 |
| A-03 黑屏字卡 | `src/scenes.js` `INK_SCENES` / `showEventCard` / `#lx-boot` markup | 删除 `cardIn`（事至/一页）、`cardOut`（落账/一页）及「命数 · 有些事不是巧合」整组；`#lx-boot` 标题改「且向云深处」、副标题「眼前是山门，脚下是石阶」；全流程/构建产物 grep 不到「山门云阶」 |
| A-04 身份前置 | `src/pano.js needGender/gateAfterIntro`、`panorama.html #gender-gate`、`src/scenes.js _openFirstRun/_firstRunStart` | 新开一世也在山门全景入场后问「少年/少女 + 名字」，唯一主按钮「启 航」，背景改用 `keyart-v3-a.jpg` 压暗+轻雾；写进命簿后叩门入宗；scenes 检测到已有性别/名字只落第一笔，不再二次弹身份层（`firstRunBegun` 标记保证仍走首局卡） |
| A-05 首页减法 | `index.html` 菜单/footer、`src/main.js`、`src/site_news.js` | 主按钮只剩「继续命途 / 新开一世」，其余 8 个入口收进「更多 ▾」；更新笺移页脚并动态读 `NEWS.version`（rc.11）；常驻云游提示 toast 已撤；首屏可见按钮 4 个（继续/新开/更多/更新笺）+ 合规小字 |
| A-06 删择路 | `src/life.js wayPickDue`、H-01 条件、`src/scenes.js` 引导/文案 | `wayPickDue` 恒 false，不再抽 `w_pick` 四选一；不再强制写 `l.way`（旧档 `way` 保留读入）；H-01 副卡不再等择路；观星/目标文案改「倾向由行动自然养成」 |
| A-07 命格抽签 | `src/scenes.js renderFateOverlay` + `scenes.html #r31-fate-style` | 不再同屏摊三张卡：签筒 → 点「摇一签」→ 只翻出一支签（名称/签文/长·缺/福缘），最多「再摇一次」，可「先不定」；≤3 步，抽到即定不可改选；保留 `data-fate-pick`/`data-fp-confirm` 诊断口 |
| A-08 出身抽签 | `src/scenes.js showEventCard originPick` + `#r31-origin-style` | 出身卡改为 6 个槽位：山里人家/镇上商户可摇可自选，没落的书香（第二世解锁）/孤儿（完成第一世任一大限解锁）置灰，另展「剑冢守墓人」「云游散修」锁定槽；摇一签/最多再摇一次/也可点选已解锁；人物签纸只显示签文，确认后结果页才揭示故事 |
| A-09 测灵根 | `src/scenes.js _firstRunToPlaza / hour guide CTA / map plaza / bindPanel gate` + `#spirit-cine` | 删掉传送后自动 `openPanel('gate')`（首局、首年引导、舆图点广场三处）；玩家自己走到广场点测灵石→按手→6.4s 仪式（风停/贴石/石纹游走/灵光初现 + 成算环/进度，点击/空格跳过，减少动效 1.2s）→才落结果；`window.__spiritCine` 诊断 |
| A-10 立绘回旧 | `src/scenes.js H04R_PORTRAITS.ready=false / W7B3_PORTRAITS.ready=false / portraitUrl` | W7-B3 12 人与 H-04R 全部默认关闭（映射/文件保留可回滚）；`portraitUrl` 恢复 `./assets/npc/<art>` 旧立绘兜底；85 张旧图一张没删。实拍陈执事 `elder_danfeng.png` naturalWidth=847 已加载 |
| A-11 事件卡视觉小说 | `src/scenes.js vnBackdrop/vnPortraitHtml/vnPages/vnShell/bindVnPages` + `#r31-vn-style` | 事件卡=全屏场景/CG 背景 + 左侧人物立绘 + 底部毛玻璃对话框 + 右下选项列；正文按句切页每页 ≤52 字（下一句/点对话框翻页）；选项/数字键/结果页(`ev-vn-result`)同一外壳；HUD 可透传；390 竖版：立绘上部/对话中部/选项底部抽屉，48px 触控 |
| A-12 开屏收敛 | `src/scenes.js introQuietActive / toast / showMindCall / hourDueFloatTip / firstHint` | 首次进入 30 分钟安静窗口：引导浮层只保留 intro/early3，不主动弹六条 tip，不弹「被人叫住」，过滤提示类 toast；toast 同文 6 秒去重；删除首卡「沙漏在底栏一格一年」提示 |

## 截图（同机位，1440 & 390）

- 对照包：`docs/review/r31-a/R31-A-before-after-screenshots.zip`（before 10 张 = rc.10 线上实拍；after 18 张 = rc.11 dist 实拍）。
- 首页：`before/before-{1440,390}-01-home.png` vs `after/after-{1440,390}-01-home.png`
- 等待页：`before/...-02-wait.png` vs `after/after-{1440,390}-02-wait.png`（新等待页 `#lx-wait-v2`，0 JS error）
- 前 5 分钟：
  - 身份：before `...-03-identity-firstrun.png`（入宗后弹层） vs after `...-03-identity-gate.png`（进宗前山门图身份卡）
  - 命格：before `...-04-fate-old.png`（三卡并排） vs after `...-07-fate-tube.png` + `...-08-fate-slip.png`（签筒→单签）
  - 首卡：before `...-05-first-card-old.png`（4 条等宽按钮） vs after `...-04-first-card-origin.png` + `...-05-origin-drawn.png`（6 槽位+摇签→签纸）
  - 首卡结果：before `...-06-first-result-old.png` vs after `...-06-first-result.png`
  - 视觉小说立绘（debug 卡，陈执事·丹房）：`after/after-{1440,390}-09-event-vn-portrait.png`（旧立绘 `elder_danfeng.png`、2 页对话、右下 2 选项；0 pageerror）

## 回归与门禁（如实）

| 项 | 结果 |
|---|---|
| build:all | 通过（rc.11，`index` / `scenes` 均重建） |
| release:check | 通过（exit 0） |
| validate-content | ERROR 0 · WARN 2 |
| metrics:gate | 硬门槛 PASS 24/24；披露未达项（r1806 中位数/纯时长/重复率、事件覆盖 34.4%）仍是既有口径，本轮未改内容/排期 |
| test-fates | PASS 87 / FAIL 0（命格/传承逻辑未破） |
| test-endings | PASS 107 / FAIL 0 |
| test-first-hour | PASS 88 / FAIL 0 · WARN 1（陈执事记忆点已知） |
| 新流程双视口实拍脚本 `scripts/r31-shots.mjs` | 1440/390 全程 0 pageerror（首页→等待页→身份→首卡→签纸→结果→命格） |
| test-fate-flip | FAIL：脚本仍按旧流程（入宗后 `[data-fr-gender]` + 首卡直接点可见 `[data-ev]`）；新流程身份已前置且首卡为签筒，需按新选择器改脚本，未删断言 |
| qa-walk 1440/390 / test-first-card / test-title-page | 未改旧流程脚本，本轮未收绿；旧断言（三帧背景、首卡 4 选项、静态命格卡）与新派单要求冲突，待 lead 确认后统一适配；未靠放宽断言抹 FAIL |

## 没做到 / 待确认

1. 旧流程测试脚本（test-fate-flip、test-first-card、qa-walk、test-title-page 的旧 UI 断言）尚未适配新流程，结果见上表；核心逻辑测试 fates/endings/first-hour 全过。
2. A-06 命簿人物页仍读 `l.way` 旧字段，未新建「行为倾向」面板（P2 说明见计划，B 批再动）。
3. 未推发布库（按要求只发 `relay/r31-a`）；线上仍 rc.10，rc.11 的 verify-live 待 lead 审核后发布再跑。
