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

4. **斗法敌方不再用黑影、出手过程换成森林遇兽同套（2.9）**：敌方按对手自动取 `assets/beasts/*.png` 真实妖兽模型（雾中狼王→白额虎 `beast_04.cut.png`、雷猿→青面獠 `beast_01.png`、劫云雷将→青鳞蛟 `beast_05.cut.png` 等）或 `assets/npc/*` 全身立绘（血煞邪修→`w_demon_woman.png`、守碑人→`w_old_priest.png`、守塔人→`w_monk.png` 等）；玩家保留迷雾森林同款夜行人影但去掉压黑滤镜；冲步残影、刀光、火星爆闪、尘土、顿帧、震屏、飘字/暴击、受击后仰/流血、蓄势前兆、敌方反击拍、倒地均与 `src/arena.js` 遇兽过程一致。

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

## 2.4 斗法期间背景交互清理 + 每回合 15 秒出招倒计时（第二轮反馈）

- **背景不再有人来搭话**：`body.in-card-duel` 期间将 `#panel-root`、`#map-dock`、`#mind-call`、`#hour-guide`、`#act-card`、`#fate-pick`、`.moment` 全部 `visibility:hidden; pointer-events:none`；`finishUp()` 移除 `in-card-duel` 后原事件卡/面板状态原样恢复。此前从事件选项「动手」进斗法时，底下事件卡没有真正藏掉，旧弹窗时代会透出人物立绘/交互文案；现在斗法层铺满全屏且底下整层不可见不可点。
- **每回合出招限时 15 秒**：`DUEL_TURN_SECS = 15`；出招按钮上方新增 `#cd-turnbar`（「出招限时 15 秒」+ 递减条），每回合渲染后重置读秒；出招动画/结算期间停表不误触；读秒 ≤5 秒变红；归零后自动选择 `guard`（无守则选第一个可用招式），提示「读秒耗尽，自动护体。」并闪一下红光后正常推进回合；`finishUp()` 清定时器，Esc/关闭不会留后台计时器。
- **验证**：`/tmp/duel-timer-probe.mjs` 双视口 **14 PASS / 0 FAIL**（1440/390）：先打开背景人物卡再进斗法，`panelVis:hidden`、`panelPE:none`、屏幕中央 `elementFromPoint` 命中 `#card-duel`；`#cd-turnbar` 可见、初始 15；1.4s 后读秒在走；15 秒归零后自动护体进入第 2/3 回合（日志含「你收势护体」「护体替你挡了」）；无溢出、0 pageError。截图 `docs/review/r35-duel-timer/{1440x900,390x844}-01-timer-start.png`、`1440x900-02-timeout-auto.png`。
- **回归**：build20、`release:check` 通过；`test-duel` **199 PASS / 0 FAIL**；`test-actions` 75/0；全屏斗法探针 1440/390 0 pageerror（`docs/review/r35-duel-full/` 截图已带倒计时条）。

## 2.5 全景页「奇遇」改 RPG 视觉小说层（第三轮反馈）

- 用户截图是 `panorama.html` 的全景奇遇（`openWander`：洒扫女童 / 「你也走这条道？」），不是 `scenes.html` 事件卡；旧实现把 `<h2>地点·奇遇</h2>`、立绘、正文和两个按钮塞进左上角文本面板，且 r32 的整页样式把 `#panel-root` 刷成不透明 `#070a0f`，背景全被盖掉。
- `src/pano.js` `openWander()` 重写为 `.wd-vn` 全屏 VN 层：全景 3D 场景留底（`#panel-root.wander` 透明无模糊，`body.in-wander` 把 HUD/光点/提示/回舆图按钮让位）；左侧立绘 + 名字（`assets/npc` 原图），左下 `.wd-dialog` 显示地点·奇遇、对白、年龄与结果，右下 `.wd-opts` 两条签条（「与她/他多待一会儿 · 折一年」「点头走开」）；交互后结果写回对话，右下降级为「收起」；`closePanel()` 清 `wander/in-wander` 并恢复全景 HUD。
- `panorama.html` 新增 `#r35-wander-vn` 样式：桌面立绘左、对话底部、签条右下；≤760px 同为左立绘 + 底部对话 + 右下签条（390 无横向溢出，立绘 `left:0` 不裁边）。
- 验证：`/tmp/wander-vn-probe.mjs` 1440/390 **19 PASS / 0 FAIL**：`#panel-root` 背景 `rgba(0,0,0,0)`/`backdrop-filter:none`、HUD 与回舆图隐藏、立绘 `naturalWidth>0` 在左 58px（1440）/0px（390）、对话在底部、选项在右下（right 1394/380、bottom 869/823）、点「多待一会儿」后结果入对话且右下只剩「收起」、收起后 HUD 恢复、0 pageError；截图 `docs/review/r35-wander-vn/{1440x900,390x844}-{01-wander,02-wander-done}.png`。
- 回归：build22、`release:check` 全部通过；未改 `openHerb`/`openBeast` 等其他全景面板。

## 2.6 百宝阁全景重绘（追加反馈）

- 用户截图是 `panorama.html?pano=shop` 的百宝阁：旧图进入时正对雨窗和几乎空着的台面，只有两支笔、一只罐，确实寒酸。
- 重绘 `public/assets/pano/shop.jpg`（2688×1344，2:1 等距圆柱，507 KB，旧图备份 `docs/art/pano-archive/shop-before-r36.jpg`）：整面通顶多宝阁货架摆满青玉器皿、白玉葫芦、古剑与剑匣、玉简卷轴、朱砂符箓、鎏金铜瓶、丹药瓶、锦盒与钱币；右侧雕花柜台摆金算盘、账册、成堆银钱与灯烛；中景花格窗外雨雾瀑布、松树与远山，檐下两盏暖灯；保留国风水墨低饱和青绿+暖金，不出现文字/人物。
- `src/pano.js`：按新图重校 `shop` 四个热点（柜台 `0.82,0.61`、架顶匣子 `0.25,0.38`、柜脚 `0.80,0.84`、檐灯 `0.79,0.37`）；`pano.js` 的 `ASSET_VER` 13→14（与 scenes 的 14 对齐）让新图绕缓存。
- 顺手修复：`scheduleMeet()` 仅在 `WANDER_PLACES[PANO]` 存在时触发随机奇遇，避免百宝阁/符山/阵眼等无独立奇遇配置的场景在约 50% 概率下 `openWander` 兜底成「迷雾森林」，在店里弹出森林奇遇。
- 验证：`/tmp/shop-pano-probe.mjs` 1440/390 **12 PASS / 0 FAIL**：全景画布与 4 个热点渲染、柜台热点在初始视线中部、等待 7 秒不弹错位奇遇、无横向溢出、`shop.jpg` 无 4xx/5xx、0 pageError；截图 `docs/review/r36-shop-pano/{1440x900,390x844}-{01-counter,02-shelves,03-counter-right}.png`。`release:check` 全通过；`test-duel` 199/0。

## 2.7 百宝阁柜台改全屏 RPG 商店（追加反馈）

- 用户截图是 rc.15 上点「柜台 · 买卖」后的整页黑底列表「百宝阁 · 柜台」：左对齐长列表 + 右侧圆形「买」按钮，几乎全黑。根因是 R-32 的整页面板只铺了暗色底，R-35 的 `.scene-stage` 场景页也仍是右下 500px 文本长单，且线上尚未到 rc.16。
- `src/scenes.js` `panelShop()` 重写并加 `shopTab`：输出 `.shop-stage` 全屏层（`openPanel` 识别 raw 直出不套 `.panel`），`scenes.html` 新增 `#r36-shop-ui` 样式：
  - 背景用新百宝阁全景 `assets/pano/shop.jpg`（左侧多宝阁货架/窗，桌面暗角留景）；
  - 左侧守柜执事立绘 `assets/npc/lib_old_clerk.png` + 左下对话签（守柜台词、收货说明、宗门地位/折扣 chips），顶部灵石余额；
  - 右侧/下部木质货架：三页签「架上奇货（20 件）/ 柜底残卷 / 袋里换钱」，每件商品为带印章（药/血/皮/骨/丹/符/信/玉/材/阵/卷）、名称、说明、价格、买下按钮的卡片；换钱页附「阁上收货 · 都按六折」价目条，残卷页附规则注记；保留 `data-buy/data-sell/data-juan` 与 `[data-close]`/Esc，买卖后 `openPanel('shop')` 保持当前页签；
  - 390 竖屏：执事小像右上、对话左上、货架铺满下部单列卡片，无横向溢出。
- 验证：`/tmp/shop-ui-probe.mjs` 1440/390 **30 PASS / 0 FAIL**：`.shop-stage`/立绘 469×1100 加载/货架右侧 830px（桌面）或 374px（手机）/20 张货卡 3 列（桌面）或 1 列（手机）/背景为 `shop.jpg`/买下 30→28、卖出 28→29 且留在换钱页/切残卷页/0 pageError；截图 `docs/review/r36-shop-ui/{1440x900,390x844}-{01-shelf,02-sell,03-juan}.png`。
- 回归：build27/`release:check` 全通过；`test-alchemy` 125/0；`test-actions` 75/0；`test-duel` 199/0。

## 2.8 百宝阁柜台改「柜台上拿货」（追加反馈）

- 用户否定了 2.7 的大面板+货卡网格目录，要求「要那种柜台上拿的」：货直接摆在柜台台面上，点起一件再拿。
- `src/scenes.js` `panelShop()`/`bindShop()` 改成柜台拾取结构：`shopTab` + `shopPick` + `shopGoodsCache`；货品是 `.sh-counter` 老木台面上的 `.sh-obj` 器物牌（药/血/皮/骨/丹/符/信/玉/材/阵/卷），点选给 `.sh-goods.on` + 「拿在手里」浮签；左下 `.sh-talk` 对话下方新增 `.sh-pick-slot`，随手显示拿起那件的名称/描述/数量/价格，并把「拿走 / 卖一件 / 灵石不足」按钮放在这里；换页签或交易后保留选中（`openPanel('shop')` 重绘）；拿货按钮用 `.sh-pick-slot` 事件委托，修掉点选换货重写 innerHTML 后新按钮无监听的 bug。
- `scenes.html` `#r36-shop-ui` 整块替换成柜台样式：`.sh-counter` 木纹台面（桌面 `left:clamp(486px,37vw,540px)`，手机 `top:202px` 铺满下部）、4 列/3 列货位、`.sh-pick` 详情条；桌面左侧执事立绘 + 左下 480px 对话/拿货区，手机执事右上、对话左上（不压柜台）。
- 验证：新探针 `/tmp/shop-counter-probe.mjs` 1440×900 / 390×844 **38 PASS / 0 FAIL**：20 件货 4/3 列、默认拿起药材、点起玉后左下换成「玉 一块旧玉… 灵 12 枚 拿走」、拿走 30→18、切袋里换钱 2 样并默认拿起药材、卖一件 18→19、残卷单件摆台（桌面 16 枚可买 19→3；手机 24 枚显示「灵石不足」禁用且不扣款）、无横向溢出、0 pageError、`shop.jpg` 无 4xx/5xx；截图 `docs/review/r36-shop-counter/{1440x900,390x844}-{01-counter,02-picked,03-sell,04-juan}.png`。
- 回归：build29、`release:check` 全通过；`test-alchemy` 125/0；`test-actions` 75/0；`test-duel` 199/0。旧版卡片截图留在 `docs/review/r36-shop-ui/` 作 before。

## 2.9 斗法改真实妖兽/立绘 + 森林遇兽同套打斗过程（追加反馈）

- 用户反馈原话：「打斗的这个黑影还有打斗过程也太垃圾了 不是有外面森林的里面打怪的那个模型吗 一样的过程 优化一下」。
- **新增 `src/duel_stage.js`**（不改 `src/arena.js`，避免影响全景迷雾森林兽战）：复刻 `arena.js` 的补间 + 粒子时钟（`slide`/顿帧 `freezeUntil`/震屏 `kick`/残影 `ghostOf`/刀光 `slash`/火星 `spark`/爆闪 `burst`/尘土 `dust`/法阵 `ring`/术法波 `wave`/符纸/火弹 `projectile`/雷 `bolt`/灵光 `motes`）；`performDuelAction()` 串起「入场雾中现身 → 玩家出手 → 命中反馈 → 敌方蓄势+反击 → 倒地」。
- **敌方真实模型**：`src/scenes.js` 新增 `duelFoeArt(duel)`，16 个 v2 对手逐一映射（`sect_mate→w_mute_swordsman`、`sword_elder→w_old_priest`、`tower_keeper→w_monk`、`blood_cultivator→w_demon_woman`、`inner_demon/mirror_self→w_mask_man/w_mute_swordsman`、`mountain_wolf→beast_04.cut.png`、`beast_ape→beast_01.png`、`realm_guardian→beast_02.png`、`tribulation_guardian→beast_05.cut.png`、`bone_puppet→beast_10.cut.png` 等），另有 `kind` 兜底与按名字关键词（狼/虎、猿/獠、蛟/龙、鸦、龟、狐、蟾、鹿/骨、魈、影/灵）兜底；29 条映射文件全部实测存在。敌方 DOM 为 `<img class="cd-foe-art">`，不再生成 `.cd-sil.foe`；玩家仍由 `attachDuelStage` 追加 `silhouette()` 画布，CSS 去掉 `brightness(.22) contrast(1.7)` 压黑，改成与全景兽战一致的浅蓝描边 + 落影。
- **出手过程**（`src/duel_stage.js`）：
  - 普攻：蓄势后撤 → 冲步（残影）→ 临身刀光弧 + 斜切亮线 + 火星/爆闪/尘土 → 顿帧 + 震屏 → 飘字（暴击带「暴」）→ 敌方后仰/闪白/流血；暴击换重斩、二/三回合轮换突刺；
  - 术法按 `duel.player.element` 分五行：金三连突刺、火符火弹爆燃、水术法波+护体环、木灵光回血+木波、土阵纹+沉坠印；
  - 守势：护体环 + 「护体 +N」；敌方前冲撞盾/受击，拆招时玩家回剑再击；符/丹/借势/退走各有符纸、灵光、金环、退场演出；
  - 敌方反击拍：`.cd-foe-fig.cd-telegraph` 红环+蓄势抖动 → 冲步（残影）→ 命中/挡下（受击飘字/红晕 `#cd-vig`）→ 收步；
  - 出手者动态置于前层（`.cd-fighter.style.zIndex=3`），玩家冲到虎身/立绘前不再被挡住；
  - 结算收场保留 `fall()` 倒地（敌方旋转下沉/玩家侧倒）。
- **保留不变**：HUD 血/势/意图/拆招提示、日志、15 秒限时与超时自动护体、`[data-cd]`/`[data-cd-close]` 选择器、背景按 `duelBgFor()` 取景点、结算字幕带、无弹窗。动画期间按钮仍禁用，`finishUp()` 调 `detachDuelStage()` 清 rAF/粒子/Canvas。
- **顺手修一个真 bug**：`scenes.html` 旧 `.cd-counter-flash .cd-wrap` / `.cd-timeout-flash .cd-wrap` 会覆盖 `.cd-wrap` 的 `cdFade` 动画，类移除后重播淡入，导致「拆招！」后接术法时整屏变黑一下（探针实测 `wrapOp:0`）；改为在 `#card-duel::after` 上打绿/红径向辉光，`.cd-wrap` 的淡入不再被覆盖。
- **验证**：探针 `/tmp/duel-probe2.mjs` 覆盖 1440×900 雾中狼王、390×844 雾中狼王、1440×900 血煞邪修（人类立绘）共 **41 PASS / 0 FAIL**：
  - 真实素材 `complete/naturalWidth`（720/1025、629/1100）、`foeCanvas=0`（无 `.cd-sil.foe`）、玩家 `silFilter` 无 `brightness(0.22)`、`canvas#cd-fx` 就位、无横向溢出、按钮在视口内、HUD 不越舞台顶；
  - 冻结命中帧：玩家 `zIndex=3 > foe`、`translate3d` 冲到敌方身前（1440 `1004.7px` / 390 `229.7px`）、飘字 `−10/−11/−13` 在画面中；
  - 普攻/术法/守势各一拍；冻结帧截图 `impact/fen-beat` 可见刀光弧、火星、爆闪、敌方闪白/后仰；`guard` 显示「护体 +8」；0 pageerror / 0 console.error。
- 截图（`docs/review/r36-duel-stage/`，未入 git）：`1440x900-{01-enter,02-attack-impact,03-attack-rest,04-skill-a,06-skill-rest,07-guard-cast,08-guard-rest}.png`、`390x844-*` 同套、`1440-human-*` 人类对手套图；before：`before-{1440,390}-old-shadow.png`、`before-1440-old-clash.png`（复制自 `r35-duel-full`）。
- 回归：build（build6 后最终 build）、`release:check` 全部通过；`test-duel` 199/0、`test-actions` 75/0、`test-alchemy` 125/0、`test-first-card` 10/0；未改断言/未放宽阈值；`arena.js`/`panorama.html` 未动。
- 如实说：未接 3D 后山 `backhill` 的 GLB 怪（仓库缺多个大 GLB，且用户要的「森林打怪模型」在现有可玩链路里就是全景遇兽这套 2D 妖兽图 + arena 演出）；16 个对手只逐张实拍了雾中狼王与血煞邪修，其余靠映射表 + 文件存在性静态核对；线上仍 `rc.15`，本批 `rc.16` 未推线上。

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
| 斗法限时/背景隐藏探针（1440/390） | **14 PASS / 0 FAIL**；背景人物卡 `hidden`、中央命中斗法层、读秒 15→走秒、归零自动护体进第 2 回合 | `docs/review/r35-duel-timer/{1440x900-01-timer-start,1440x900-02-timeout-auto,390x844-01-timer-start}.png` |
| `test-duel.mjs`（计时改动后） | **199 PASS / 0 FAIL**，含 5 种子首世均 ≥2 场斗法 | `/tmp` 输出 |
| 全景奇遇 RPG VN 探针（1440/390） | **19 PASS / 0 FAIL**：透明全景留底、HUD 让位、左立绘、底部对话、右下签条、交互/收起/恢复 HUD、0 pageError | `docs/review/r35-wander-vn/{1440x900,390x844}-{01-wander,02-wander-done}.png` |

- `docs/review/*` 均未入 git（按红线不 `git add -A`）。
- 未推线上：`https://xiuxian1-a10.pages.dev` 仍为 `1.0.0-rc.15`；发布库/线上复验待 HANG/lead 用 `relay/rc16-delta` 或补推权限完成。

## 4. 没做到 / 留给后续

- **线上发布与 `verify-live`**：VM 推发布库仍 403/SSH 不通，rc.16 未上线；`verify-live` 6/6 待推后跑。
- **发布树/delta**：`.publish-tree` 仍在 rc.15 `08df9ee`，本轮未重启 `publish.sh`（会在 push 阶段失败）；`relay/rc16-delta` 未创建，需 lead 在可推环境从 `dist` 叠加。
- **人物系统**：未新增独立魅力/武力数值，也没有「追求道侣」长期关系事件链；本轮只把来访触发从无到有接上，并按已有属性/亲疏分三路。要更细的社交玩法需另开内容批。
- **新人物立绘、音效候选、剪映旧 BGM 授权、R25 方向、真人试玩、Steam 字段**：仍待用户拍板，本轮未动。
- **未删旧素材/旧图/旧 8 首 BGM**；未改 R-19 历史口径常量；未改测试断言；`R21_FORBIDDEN_AUDIO` 未入发布树。