# REPORT_R35_BATCH1 · 1.0.0-rc.16（人物逻辑 + 洞府全屏斗法收口）

生成：2026-12-28 · 分支 `relay/r35-a`（基于 `9280e05`）· 版本 `1.0.0-rc.16`
状态：**本地构建/门禁/双视口验收通过，未推线上**（VM 对发布库 HTTPS 403、SSH 不通，待 HANG/lead 补推；线上仍 `1.0.0-rc.15`）

## 0. 玩家 5 分钟内能看到的三处变化

1. **「命里人 · 立命」不再冷启动塞陌生人**（`9280e05`）：25 岁弹「这一世，谁与你有关」时只列真正见过/有往来/有亲疏的活人；一个熟人都没有时直接不弹这张卡，不会凭空出现「周衍 · 药童 / 陈执事 · 同道 / 药罗 · 山下旧识」让你选。
2. **舆图不再是多年无人问津**（`9280e05`）：19 岁后只在地图触发、每 2 年最多一次的来访卡，按属性轮换：道行/剑意/境界 → 同门登门请教；灵根品相（纯度≥80 或极品/天灵根）且无道侣 → 有人同行示好；有熟人 → 顺路来坐。选项带真实代价与收益，不再只是「待了几年没人理」。
3. **「洞府外 · 有人递剑」等试炼斗法改成全屏场景 + 黑影打斗**（本轮 `scenes.js` / `scenes.html`）：
   - 居中深色弹窗（`.cd-panel`）删除，`#card-duel.on` 现在是 `.cd-wrap` 全屏 100vw×100dvh 舞台；
   - 打斗背景按地点匹配：`洞府|洞门` → `assets/scenes/cave-v3.webp`（洞府室内石桌、茶壶、床榻、洞外远山），剑冢/后山/山道/演武/心魔/门外各有对应图，不再一律黑底弹窗；
   - 左右两道人影（复用 `arena.js` 的 `silhouette()` 黑色剪影）+ 固定血条/势/意图 HUD：出招时剪影前冲、刀光、命中光、受击后仰、伤害飘字；对手反击有独立前冲反手；守有护体光罩，符/丹有施法光，败退/倒地在画面上完成；
   - 结算不再弹方框：全宽渐隐字幕式「胜/败」+ 收益筹码 +「收起」，血条 HUD 留在场上；
   - 1440 与 390 同构图，390 隐藏中间「对」字、伤害飘字避开 HUD，无横向溢出。

## 1. 人物逻辑两处修正（`9280e05`）

- **`src/data_fate.js`**：`candidates()` 只取 `l.met` / `favor>0` / `bond>0` 的活人，过滤 `state==='在山里'`；无人可列时 `fatePick()` 返回 `null`，不再硬塞三名陌生人；卡面文案先列真实往来的人，选项 chip 用 `favorTier(v).name` 或「见过面」。
- **`src/life.js`**：新增 `socialVisitFor(state, sceneId)`，只在地图（`sceneId==='map'`）且 `l.year>=19` 触发，冷却 2 年（`l.visitAt/visitKind/visitTurn`），在 H-01 独立卡位之前（约 0.0047 优先级）插入，避免被主线/日常挤没。
  - `visit_ask`「人物 · 登门请教 / 有人来问」：`dao>=35 || swordIntent>=3 || realmIndex>=1`；认真指点（−1 年、道行 +5、亲疏 +8）/点两句（道行 +2、亲疏 +2）/推辞（亲疏 −2）。
  - `visit_court`「人物 · 路上有人 / 有人同行」：`spirit.purity>=80` 或极品/天灵根、无道侣、`gender!=='未定'`；应下（−1 年、亲疏 +10）/送小物（灵石 −2、亲疏 +6，`cond` 检查）/只做同道（亲疏 −2）。
  - `visit_drop`「人物 · 顺路来访 / 有人来坐」：有熟人时顺路来坐；留坐（−1 年、亲疏 +6）/改日再叙（亲疏 +1）。
- **选项预览人物 ID 泄漏**：`src/scenes.js` `optChips()` 查 `st.life.folk` 补 `f.name`，预览显示「青蘅 亲疏 +10」而不是 `f0 亲疏 +10`。
- **说明**：项目目前没有独立「魅力/武力」字段；本轮用已有属性换算——灵根品相/纯度对应「有人同行示好」，道行/剑意/境界对应「登门请教」，亲疏/熟人网络对应「顺路来访」。若后续要独立魅力/武力，需要另立属性口径并重算数值，不在本轮私改。

## 2. 全屏斗法改造（未入 `9280e05`，随本批提交）

- **`src/scenes.js`**
  - 引入 `arena.js` 的 `silhouette()`；新增 `duelBgFor(duel)` 按地点/触发词选洞府、剑冢、后山、山道、演武、心魔、门外背景。
  - 重写 `renderCardDuel()`：`.cd-wrap`（`.cd-bg`/`.cd-shade`）+ `.cd-topbar` + `.cd-arena`（左右 `.cd-fighter`，各自 `.cd-fig-hud` 和 `.cd-fig-art` 剪影）+ `.cd-bottom`（`.cd-log` + `.cd-actions` 招式 + `.cd-hint`）；不再输出 `.cd-panel`。
  - 新增 `playCardDuelAnim(actionId, r, hit, duel)`：`attack`/`skill` 前冲 + 刀光 + 命中 + 受击 + 伤害飘字（对手反击单独一记左冲反手）；`guard` 护体 + 对手撞盾；`pill`/`charm` 施法；`retreat` 后撤；胜负/气血归零倒地。动画只动 `.cd-fig-art` 剪影，HUD 固定在原位不跟着漂移。
  - `openCardDuel` 的 `act()` 改 `async`：算完 `hit` 后先播动画再重绘；`busyAct` 锁到动画结束，期间 Esc/Enter/数字键不提前收场。
- **`scenes.html`**：整段替换 `#card-duel` 样式为全屏舞台；`cdLungeRight`/`cdLungeLeft` 用 `translateX(±24vw)`（不再用关键帧内不可靠的 `clamp()`）；结果层改为全宽上下渐隐的字幕带（无矩形边）；移动端单独调整 arena/bottom 尺寸并隐藏「对」字；`prefers-reduced-motion` 关闭动画。
- **兼容**：保留 `#card-duel.on`、`[data-cd]`、`[data-cd-close]`、`data-cd-close` 等测试选择器；`qa-fullpath`/`qa-walk`/`r32-shots` 现有交互路径仍可用。
- **如实说**：`r32-shots.mjs` 斗法段仍按 260ms 等待旧弹窗节奏，未在本轮重跑；本轮用独立探针 `/tmp/duel-shot.mjs` 对 1440/390 逐拍验证，`qa-walk` 双视口 198 PASS 覆盖整局路径但本次随机未抽到斗法（`duels:0`）。

## 3. 验证（2026-12-28）

| 项 | 结果 | 证据 |
|---|---|---|
| `npm run build:all` + `cp sw.js dist/` | 通过（build17/build18） | `/tmp/r35-build18.log` |
| `npm run release:check` | 全部通过 | `/tmp` 输出；release-check 汇总 |
| `test-first-card.mjs` | 10 PASS / 0 FAIL | 390 首卡 23.2s |
| `test-fate-flip.mjs` | 21 PASS / 0 FAIL | 1440/390 × reduced/normal |
| `test-actions.mjs` | 75 PASS / 0 FAIL | 同 seed 一致/换 seed 变 |
| `test-heartdemon.mjs` | 75 PASS / 0 FAIL | 40 世 12/12 |
| `qa-walk.mjs`（1440+390，maxiter 420） | **198 PASS / 0 FAIL** | `docs/review/r35-qa-final/qa-walk-result.json`；events 165/196、yearChoices 26/25、unknown=[]、0 页面错误 |
| 斗法全屏探针（1440×900 / 390×844） | **0 pageerror**；`panel:false`、`meCanvas:1`、`foeCanvas:1`、`bg:cave-v3.webp`、`overflow:false`；胜负均出现 `[data-cd-close]` | `docs/review/r35-duel-full/` 8 张：`{1440x900,390x844}-{01-start,02-clash,03-round2,04-result}.png` |
| 动画关键帧验证 | headless 时间轴冻结；探针 `a.pause(); a.currentTime=300` 后 `effect.getComputedTiming().progress=0.4545`，剪影 `matrix(...,345.6,0)`（1440）/`matrix(...,93.6,0)`（390），位移真实生效 | `/tmp/duel-shot.mjs` 输出 |
| 人物来访探针 | 此前 12 PASS / 0 FAIL | `docs/review/r35-visit-probe/{1440x900-court,1440x900-ask,390x844-court,390x844-ask}.png` |

- `docs/review/*` 均未入 git（按红线不 `git add -A`）。
- 未推线上：`https://xiuxian1-a10.pages.dev` 仍为 `1.0.0-rc.15`；发布库/线上复验待 HANG/lead 用 `relay/rc16-delta` 或补推权限完成。

## 4. 没做到 / 留给后续

- **线上发布与 `verify-live`**：VM 推发布库仍 403/SSH 不通，rc.16 未上线；`verify-live` 6/6 待推后跑。
- **发布树/delta**：`.publish-tree` 仍在 rc.15 `08df9ee`，本轮未重启 `publish.sh`（会在 push 阶段失败）；`relay/rc16-delta` 未创建，需 lead 在可推环境从 `dist` 叠加。
- **人物系统**：未新增独立魅力/武力数值，也没有「追求道侣」长期关系事件链；本轮只把来访触发从无到有接上，并按已有属性/亲疏分三路。要更细的社交玩法需另开内容批。
- **新人物立绘、音效候选、剪映旧 BGM 授权、R25 方向、真人试玩、Steam 字段**：仍待用户拍板，本轮未动。
- **未删旧素材/旧图/旧 8 首 BGM**；未改 R-19 历史口径常量；未改测试断言；`R21_FORBIDDEN_AUDIO` 未入发布树。