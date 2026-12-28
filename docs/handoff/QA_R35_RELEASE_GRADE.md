# QA_R35_RELEASE_GRADE · 1.0.0-rc.16（R-35 批 1 发布级验收）

日期：2026-12-28 · 分支 `relay/r35-a` · 基线 `9280e05` + 全屏斗法改动 · 版本 `1.0.0-rc.16`
结论：**本地发布级门禁通过；线上未发布（rc.15），待 HANG/lead 补推。**

## 1. 门禁矩阵

| 门禁 | 命令 | 结果 | 说明 |
|---|---|---|---|
| 构建 | `npm run build:all && cp -f sw.js dist/sw.js` | PASS | build18；dist 含全屏斗法 |
| 发布检查 | `npm run release:check` | PASS | 全部通过（含首卡 ≤30s、12 结局、D1/D3/D5 等） |
| 首卡 | `node scripts/test-first-card.mjs` | 10/0 | 390 首卡 23.2s |
| 命格 | `node scripts/test-fate-flip.mjs` | 21/0 | 1440/390 × normal/reduced |
| 年度行动 | `node scripts/test-actions.mjs` | 75/0 | 同 seed 一致、换 seed 变 |
| 心魔 | `node scripts/test-heartdemon.mjs` | 75/0 | 40 世 12/12 |
| 双视口整局 | `node scripts/qa-walk.mjs --out docs/review/r35-qa-final --maxiter 420 --maxms 360000` | **198 PASS / 0 FAIL** | 1440：329 步 165 事件 26 年选；390：420 步 196 事件 25 年选；unknown=[]；1 次轮回 |

## 2. 本轮三处改动与验收对应

### 2.1 命里人冷启动（`9280e05`）
- 代码：`src/data_fate.js` `candidates()` 只取 `met/favor>0/bond>0` 的活人；无人则 `fatePick()` 返回 `null`。
- 验收：`test-fate-flip` 21/0；`qa-walk` 双视口推进 26/25 个年选节点无未知面板；此前 25 岁陌生人截图场景不再出现（无熟人时不弹卡）。

### 2.2 舆图人物来访（`9280e05`）
- 代码：`src/life.js` `socialVisitFor()`：仅地图、`year>=19`、2 年冷却，0.0047 优先级；`visit_ask`/`visit_court`/`visit_drop` 三路按道行/剑意/境界、灵根纯度/品相、熟人亲疏触发。
- 验收：探针 12 PASS / 0 FAIL；截图 `docs/review/r35-visit-probe/{1440x900-court,1440x900-ask,390x844-court,390x844-ask}.png`；`optChips()` 的人物名字兜底生效。

### 2.3 全屏洞府斗法（本轮）
- 结构：`#card-duel.on` 为 `.cd-wrap` 100vw×100dvh 全屏舞台；背景按 `duelBgFor()` 选 `cave-v3.webp`（洞府/洞门）等；`.cd-panel` 为 0。
- 演出：`playCardDuelAnim()` 驱动剪影 `.cd-fig-art` 前冲/受击/倒地、刀光 `.cd-slash`、命中 `.cd-impact`、飘字 `.cd-float`；HUD 固定；`busyAct` 锁住重复出招。
- 结算：全宽渐隐字幕带，无矩形弹窗边；`[data-cd-close]` 回舆图。
- 探针（`/tmp/duel-shot.mjs`）：
  - 1440×900：`bg=cave-v3.webp`、`panel:false`、`meCanvas:1`、`foeCanvas:1`、`opts:2`、`overflow:false`；胜局 `[data-cd-close]` 出现；`pageerror 0`。
  - 390×844：同上；`overflow:false`；胜局 `[data-cd-close]` 出现；`pageerror 0`。
  - 关键帧：`a.pause(); a.currentTime=300` 后 progress=0.4545，剪影 transform 位移 345.6px（1440）/93.6px（390），证明 `cdLungeRight` 生效（headless 默认时间轴冻结，不是动画失效）。
- 截图（8 张）：`docs/review/r35-duel-full/{1440x900,390x844}-{01-start,02-clash,03-round2,04-result}.png`。

### 2.4 背景交互清除 + 15 秒出招倒计时（本轮第二轮）
- `body.in-card-duel` 下 `#panel-root/#map-dock/#mind-call/#hour-guide/#act-card/#fate-pick/.moment` 全部 `visibility:hidden; pointer-events:none`，`finishUp()` 后恢复；事件选项进斗法时底层人物卡不再透出。
- `DUEL_TURN_SECS=15`：`#cd-turnbar` 在出招按钮上方显示「出招限时 15 秒」+ 递减条；每回合重置、动画/结算停表、读秒≤5 变红；归零自动 `guard`（否则第一个可用招式）并提示，随后进入下一回合。
- 探针：`/tmp/duel-timer-probe.mjs` **14 PASS / 0 FAIL**（1440/390）：背景人物卡 `panelVis:hidden`、`panelPE:none`、`elementFromPoint` 在 `#card-duel` 内；初始 `clock=15`；1.4s 后读秒递减；15s 归零后日志出现「你收势护体」并进入「第 2 / 3 回合」；0 pageError；无溢出。
- 回归：`test-duel` **199/0**、`test-actions` **75/0**、`release:check` 全通过；`/tmp/duel-shot.mjs` 1440/390 0 pageerror，截图已带倒计时条。
- 证据：`docs/review/r35-duel-timer/{1440x900-01-timer-start,1440x900-02-timeout-auto,390x844-01-timer-start}.png`、`docs/review/r35-duel-full/`。
- 注：`qa-walk 198/0` 是上一轮（加计时器前）整局结果；本轮计时改动后已跑 `test-duel`/`test-actions`/`release:check` 与专门探针，`qa-walk` 随机未抽到斗法（duels=0），未改断言。

### 2.5 全景页奇遇 RPG VN（第三轮反馈）
- 对象：`panorama.html` 的 `openWander()`（截图中的洒扫女童/山道/广场等奇遇），不是 `scenes.html` 事件卡。
- 实现：`#panel-root.open.wander` 透明无模糊，全景 3D 留底；`body.in-wander` 隐藏 HUD/光点/提示/回舆图；`.wd-vn` 左立绘 + 左下对白（地点·奇遇/年龄/结果）+ 右下两条签条；交互后右下降级为「收起」，`closePanel()` 恢复全景。
- 探针：`/tmp/wander-vn-probe.mjs` **19 PASS / 0 FAIL**（1440 forest / 390 plaza）：`prBg=rgba(0,0,0,0)`、`prBlur=none`、HUD 与回舆图 hidden、立绘真实加载且左侧不裁边、对话底部、选项右下、点「多待一会儿」结果进对话且只剩收起、收起后 HUD 恢复、无溢出、0 pageError。
- 证据：`docs/review/r35-wander-vn/{1440x900,390x844}-{01-wander,02-wander-done}.png`；build22 + `release:check` 通过。
- 未做：`openHerb`（采药）、`openBeast`（遇兽）等其余全景面板仍用原面板布局，未在本轮改。

### 2.6 百宝阁全景重绘（追加反馈）
- 新图：`public/assets/pano/shop.jpg` 2688×1344（2:1），货架/柜台/山水窗全部重绘，旧图备份 `docs/art/pano-archive/shop-before-r36.jpg`。
- 热点：`src/pano.js` shop 四点按新图重校；`ASSET_VER` 13→14。
- 随机奇遇门禁：`scheduleMeet()` 加 `WANDER_PLACES[PANO]` 判断，百宝阁等无配置场景不再兜底成「迷雾森林」。
- 探针：`/tmp/shop-pano-probe.mjs` **12 PASS / 0 FAIL**（1440×900 / 390×844），截图 `docs/review/r36-shop-pano/`。
- 回归：build23、`release:check` 通过、`test-duel` 199/0。

### 2.7 百宝阁柜台全屏 RPG 商店（追加反馈）
- 实现：`src/scenes.js` `panelShop()` → `.shop-stage` raw 全屏层；`scenes.html` `#r36-shop-ui`；背景 `assets/pano/shop.jpg`；立绘 `assets/npc/lib_old_clerk.png`；三页签货卡（架上 20 件 / 柜底残卷 / 袋里换钱 + 六折价目条），保留 `data-buy/data-sell/data-juan/data-close` 与 Esc。
- 探针：`/tmp/shop-ui-probe.mjs` **30 PASS / 0 FAIL**（1440×900 / 390×844；买 30→28、卖 28→29、页签保持、0 pageError），截图 `docs/review/r36-shop-ui/`。
- 回归：`release:check` 通过；`test-alchemy` 125/0；`test-actions` 75/0；`test-duel` 199/0。

### 2.8 百宝阁柜台「拿货」版（追加反馈）
- 结构：`panelShop()` 输出 `.sh-counter` 木柜台（20 件货 4/3 列）+ 左下 `.sh-talk` 内 `.sh-pick-slot` 拿起详情；`.sh-goods.on` 标「拿在手里」。
- 交互：`[data-pick]` 只切换选中和 `.sh-pick-slot`（不重绘，保留滚动）；`.sh-pick-slot` 事件委托处理 `data-buy/data-juan/data-sell`；买/卖/残卷/换页签后 `openPanel('shop')`。
- 探针：`/tmp/shop-counter-probe.mjs` **38 PASS / 0 FAIL**（1440×900 / 390×844）：20 件货 4/3 列、默认拿起药材、点玉→详情跟随、买玉 30→18、卖药材 18→19、残卷桌面 19→3 / 手机「灵石不足」禁用不扣款、无溢出、0 pageError。
- 截图：`docs/review/r36-shop-counter/{1440x900,390x844}-{01-counter,02-picked,03-sell,04-juan}.png`。
- 回归：build29 + `release:check` 通过；`test-alchemy` 125/0；`test-actions` 75/0；`test-duel` 199/0。

### 2.9 斗法真实模型 + 森林遇兽同套演出（追加反馈）
- 代码：新增 `src/duel_stage.js`（不修改 `src/arena.js`）；`src/scenes.js` 新增 `duelFoeArt()`（16 对手 + kind/名字兜底，29 条映射文件均已逐一核对存在）、`renderCardDuel()` 改输出 `.cd-art-wrap` + `<img class="cd-foe-art">`、`attachDuelStage/detachDuelStage/performDuelAction` 接管演出；`scenes.html` 重写 `.cd-arena/.cd-fighter/.cd-fig-art/.cd-foe-art/.cd-fx` 及受击/蓄势/飘字/红晕 CSS，修掉 `.cd-counter-flash`/`.cd-timeout-flash` 覆盖 `.cd-wrap` 动画导致拆招后淡入黑屏的 bug。
- 探针：`/tmp/duel-probe2.mjs` **41 PASS / 0 FAIL**（1440×900 / 390×844 雾中狼王 + 1440×900 血煞邪修）：
  - 素材：`beast_04.cut.png` 720×1025、`w_demon_woman.png` 629×1100 均 `complete=true, naturalWidth>0`；`.cd-sil.foe` 0 个；玩家 sil 保留 1 枚、filter 无 `brightness(0.22)`；`canvas#cd-fx` 1440×585 / 390×480；无横向溢出；按钮在视口内；HUD 不越舞台顶。
  - 命中帧（冻结）：玩家 `zIndex=3`、`foeZ=1`；`meTransform translate3d(1004.7px…)` / `(229.7px…)`；`−10/−11/−13` 飘字；敌方 `cd-hit/cd-bleed` 或闪白；`#cd-vig` 命中红晕 `opacity 0` 常态；`wrapOp=1` 无淡入遮挡；0 pageerror/console.error。
  - 演出覆盖：普攻（attack）、金属性术法（skill）、守势（guard，显示「护体 +8」）、人类对手（血煞邪修普攻+术法+守势）；抓拍命中帧与敌方反击帧。
- 截图：`docs/review/r36-duel-stage/`（28 张含 before 对照 `before-1440-old-shadow.png` / `before-390-old-shadow.png` / `before-1440-old-clash.png`）。
- 回归：`npm run build:all && cp -f sw.js dist/sw.js` 通过；`npm run release:check` 全部通过；`test-duel` 199/0；`test-actions` 75/0；`test-alchemy` 125/0；`test-first-card` 10/0。
- 限制：3D 后山 GLB 怪未接（缺多个模型，且本轮对齐的是全景迷雾森林 `arena.js` 遇兽演出）；其余 14 个对手仅静态核对素材存在性未逐张实拍；线上未发布（rc.15）。

## 3. 证据与限制

- 证据目录（未入 git）：`docs/review/r35-duel-full/`、`docs/review/r35-visit-probe/`、`docs/review/r35-qa-final/`。
- 如实说：
  1. `qa-walk` 两次随机游玩 `duels:0`，斗法由独立探针逐拍覆盖，不是整局随机抽到。
  2. `r32-shots.mjs` 斗法段按旧 260ms 等待节奏未重跑；交互选择器兼容，但该脚本自身等待时间可能偏短。
  3. 线上仍 `1.0.0-rc.15`；`verify-live` 6/6 待发布后跑。
  4. 人物系统没有独立「魅力/武力」数值字段，本轮用已有灵根品相/道行/剑意/境界/亲疏换算；追求道侣的长期链未做。
  5. 未删旧素材/旧图/旧 8 首 BGM；未接未选音效；未改 R-19 历史常量；未改测试断言。