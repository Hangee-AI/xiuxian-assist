# REPORT_G-12B · G-12 余项收束（主入口 / 风回原·剑狱降级 / 旧产物 / README）

> **碰热文件：`index.html`、`src/main.js`、`src/pano.js`、`README.md`**（本卡唯一持有这四张热文件；未改 `src/data_events_*`、未改 G-05/G-10 数据、未改 `src/data_ledger*.js`）
>
> 为完成第 2、3 项（风回原/剑狱降级、G-12 后旧产物清理），同时改了冷文件 `src/scenes.js`、`scenes.html`，以及旧场景降级页 `dungeon.html`、`petal.html`、`petal2d.html`、`src/petal/main.js`；逐文件列在 §5。
>
> **基线 / 父提交**：bundle `/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/G-12/G-12.bundle` 的 `deliver/G-12` = **`afdd268`**，以它为父切 `deliver/G-12B`（单提交）。
> 交付：`deliver/G-12B` + bundle `G-12B/`（含 G-01..G-05、G-10、G-12、G-12B 分支）＋ patch / sha256 / 截图。
> 未跑 `vite` / `build-*` / `release-check` / `publish.sh`；未改 `package.json`、未新增依赖；E-09 事件合并不在本卡，未碰 `data_events_*`。

## 0. 口径与范围

- G-12 上一轮只做了师承/符山入口收束；本卡做 G-12 余项：
  1. 主入口收束（index / main / pano 里仍指向旧符山/旧师承的入口统一到新入口或标「旧法」）；
  2. 风回原 / 剑狱降级（主入口不推，收进「附录」折叠或保留直达；旧场景降级回主线，不留死入口）；
  3. G-12 后不再被引用的旧按钮 / 旧文案 / 旧 CSS 清理（删前跑引用检查）；
  4. README / 首页文案与当前功能、数字口径对齐。
- 数字口径（README 已按实测更新）：事件 **637** / 心事 **265** / 人物 **44**（`PEOPLE_ORDER` 27）/ 开篇 **42** + 回响 **46** / 图鉴旧册 **244**（去重 190）+ 新玩法 **73** 单列 = **317**（去重 263）/ 正文 **261,185** 字。
- 1.0 范围口径沿用派单 §0：主体 = 2D 账本主游戏；后山秘境五景（含心渊/烬灯）作为可玩扩展保留；风回原 2D 冻结保留（主入口隐藏，仅直达 URL）；剑狱作为独立附录不主推。

## 1. 改了什么

### 1.1 主入口收束（旧符山 / 旧师承 → 新入口或标「旧法」）

| 位置 | 改前 | 改后 |
|---|---|---|
| `src/pano.js` 藏经阁内殿经案热点 | 「经案 · 抄经学艺」直接进旧师承面板，丹/符/阵三张旧卡与炼丹房两套并存 | 热点标 **「经案 · 抄经学艺（旧法）」**；面板标题 **「藏经阁 · 内殿 / 旧法师承 · 抄经」**，写明新法在炼丹房、阵法仍走师承旧法；面板给 **「去炼丹房 · 新法」「去符山制符台」** 两个入口，直达 `scenes.html?panel=alchemy|fu&embed=1` |
| `src/pano.js` 炼丹房热点 | 「丹炉 · 起火炼丹」 | 「丹炉 · 炼丹 / 制符」 |
| `src/pano.js` 符山热点 | 「石案 · 铺纸画符」 | 「石案 · 制符台」（仍指向 `panel=fu` 新制符台） |
| `src/pano.js` 斗法结算后提示 / 未学神通提示 | 指去藏经阁抄经学旧手艺 | 指去炼丹房学新法（丹道 / 制符，不靠师承） |
| `src/scenes.js` 破境页「余寿不够·去丹房看看」 | `data-goto="craft"` 无参 → 进旧师承面板 | `data-goto="alchemy"` + 文案「去炼丹房看看」 |
| 其余（index / main） | 无旧符山/旧师承入口；补查确认无残留 | — |

### 1.2 风回原 / 剑狱降级与降级路径

| 入口 | 改后 |
|---|---|
| 标题页 `index.html` | 删除副菜单 **「剑狱残卷」** 按钮；meta / og:description 不再写「入剑狱」 |
| 标题页「说明」`src/main.js` | 新增 **「附录 · 独立小游戏」** 折叠：写明风回原 2D 已冻结、主入口隐藏；剑狱为独立附录、一趟一年回山落账；提供直达链接 `./dungeon.html?from=index`。删掉 `menu-dungeon` 监听与标题页直跳代码 |
| 舆图 / 秘境场景 `src/scenes.js` | 删除舆图「残卷 · 剑狱」热点（含 `afterFirstDungeon` 自动长出逻辑）与秘境场景内「残卷 · 剑狱」热点；删除底栏 `#dock-dungeon`（首趟自动出现）整条 HTML/CSS/JS |
| 秘境面板 `src/scenes.js` | 主按钮区不再摆剑狱；主链接区不再摆「御风 · 风回原」；两者收进默认收起的 **「附录 · 剑狱残卷 · 风回原 2D（不在主线）」** `<details>`，展开才见两个保留入口与本周边账 |
| 入门引导 `src/scenes.js` | 文案改为「剑狱残卷收在秘境面板的附录里（独立小游戏，不在主线）」；删掉引导底部「入剑狱」按钮与 `data-guide-go="dungeon"` 分支 |
| 缺失/未发布降级 `src/scenes.js` | `openDungeon` / `openPetal` 在页面未随版本发布时不再只弹 toast 卡住：提示后回到主线秘境面板；附录按钮跟随 `dungeonReady/petalReady` 隐藏，整块附录都缺时折叠框一并收起 |
| 旧 `petal.html` | 原先 meta/JS 跳 `./dist/petal3d.html`（仓库与线上 3D 版已冻结、是死链）；改为跳回主线 `./scenes.html?scene=realm`，带文字兜底链接 |
| 风回原 2D `petal2d.html` + `src/petal/main.js` | `petal2d.html` 脚本加载失败时显示「回主线」兜底页；`goHome()` 非 iframe 时从 `./index.html` 改回主线 `./scenes.html?scene=realm`（iframe 内仍先 postMessage 再关窗） |
| 剑狱 `dungeon.html` | 旧 `?from=backhill`（backhill 未线上发布）退出不再去 `./backhill.html` 404，改回主线 `./scenes.html?scene=realm`；`from=lingxu2d` / 无参 / `from=index` 原路保持 |

### 1.3 旧产物清理（删前引用检查）

删除项与引用检查结果（命令见 §3）：

- `index.html` / `src/main.js`：删 `#menu-dungeon` 按钮、监听与跳转注释代码；全仓已无 `menu-dungeon`。
- `scenes.html` / `src/scenes.js`：删 `#dock-dungeon` 按钮、CSS（含媒体查询、触控高度、embed 隐藏行）、`syncGuide` 逻辑、点击监听；删舆图/秘境 `残卷 · 剑狱` 热点、`afterFirstDungeon`、`dungeonRuns`、`onSpot` 的 `dungeon` 分支；删秘境 `sideDoor` 旧「入后山秘境（心渊 · 剑狱 · 烬灯）」重复按钮与 `realm-backhill` 绑定（保留 `realm-shijing` 后山入口与舆图门径热点）；删引导「入剑狱」按钮/分支；删旧 CSS `#walk-out`、`#btn-year`、`#map-dock #walk-out` 及相关媒体查询/embed/触控选择器。
- 旧文案：`pano.js` 斗法提示旧「藏经阁学手艺」；`scenes.js` `panelTribulation` 的「炼丹房 · 炼一炉丹」→「炼丹房 · 丹道 / 制符」；破境旧 `data-goto="craft"`。
- 验证：`grep -rn "btn-year|walk-out|dock-dungeon|realm-backhill|afterFirstDungeon|menu-dungeon" --include="*.html" --include="*.js" --include="*.css"` 在 `index.html` / `scenes.html` / `src/` / `src/main.js` / `src/pano.js` 中 **0 命中**（`src/backhill` 内「听雨」为既有技能名，与本次无关）；`grep "data-goto=\"craft\"|openPanel('craft')|panel: 'craft'" src/*.js` **0 命中**。

### 1.4 README / 首页文案一致性

- `README.md`：
  - 玩法部分补上六种年度行动、开局命格三选一、斗法、丹道/制符可玩面板、后山寻物；「三途火候三档」改为新法「四档火候 / 16 方 / 16 产物 / 失败代价 + 旧师承保留」。
  - 数字表全部对齐：事件 637、心事 265、人物 44（`PEOPLE_ORDER` 27）、开篇 42 + 回响 46、主线 4 章 54 节点、命格 14 项、图鉴旧册 244/190 + 新玩法 73 单列 = 317/263、正文 261,185 字（约 26 万字）。
  - 开发入口、目录、现状路线：风回原 2D 标冻结实验（主入口隐藏、仅直达）、剑狱标独立附录不推、旧 `petal.html` 标已并回主线、心渊标只在后山秘境内部。
- 首页文案：`index.html` meta/og 描述去掉「入剑狱」；`src/main.js` 说明页版本号 `v1.0` → `v0.2.1`（与 `package.json` / 页脚一致），入口说明改为「主线 2D 账本 + 后山实景扩展 + 附录折叠」；制作名单引擎改为「原生 JS · three.js（后山秘境）」、场景改为「山门 · 舆图 · 后山秘境（五景）· 剑狱（附录）」。

## 2. 改前 → 改后指标

| 项 | 改前（`afdd268`） | 改后（`deliver/G-12B`） |
|---|---|---|
| 标题页副菜单 | 含「剑狱残卷」直接主入口 | 只剩后山秘境 / 命簿 / 存档 / 设置 / 说明 / 制作名单 |
| 舆图/秘境剑狱入口 | 舆图热点 + 秘境热点 + 底栏首趟按钮 + 秘境主按钮 + 引导按钮 5 路并存 | 主界面 0 路；秘境面板「附录」折叠内 1 路 + 直达 URL |
| 风回原入口 | 秘境主链接直接露「御风 · 风回原」 | 主界面隐藏；收进附录折叠，保留直达 URL |
| 藏经阁旧师承入口（pano） | 旧面板无新旧说明，与炼丹房两套 | 明确「旧法师承 · 抄经」+ 新法直达按钮（炼丹房 / 符山制符台） |
| 旧 3D 风回原 `/petal.html` | 跳不存在的 `./dist/petal3d.html` | 跳回主线 `./scenes.html?scene=realm` |
| 剑狱旧 `from=backhill` 退出 | 跳未上线的 `./backhill.html` | 跳回主线 `./scenes.html?scene=realm` |
| 旧按钮/旧 CSS | `dock-dungeon` / `realm-backhill` / `btn-year` / `walk-out` / `afterFirstDungeon` 残留 | 引用检查 0 命中，已删 |
| README 数字 | 事件 588 / 人物 42 / 图鉴 188 / 文本 240,121 / 旧三项玩法描述 | 事件 637 / 人物 44 / 图鉴 244→317 单列 / 文本 261,185 / 当前玩法 |
| 门禁 | 87/80/125/125/115/75/88-0-1/222/41/15 / ERROR 0 | **完全不变**（全部复跑实测见 §3） |

## 3. 复跑命令 + 真实输出

```bash
cd <repo>
node --check src/main.js && node --check src/pano.js && node --check src/scenes.js && node --check src/petal/main.js
node scripts/validate-content.mjs
node scripts/test-fates.mjs
node scripts/test-codex.mjs
node scripts/test-shijing.mjs
node scripts/test-alchemy.mjs
node scripts/test-duel.mjs
node scripts/test-actions.mjs
node scripts/test-first-hour.mjs
node scripts/test-ledger.mjs
node scripts/test-endings.mjs
node scripts/test-save.mjs
node scripts/check-chain.mjs
```

本轮真实输出（2026-12-17）：

```text
$ node --check src/main.js && node --check src/pano.js && node --check src/scenes.js && node --check src/petal/main.js
SYNTAX_OK

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2

$ node scripts/test-fates.mjs      → 87 PASS / 0 FAIL
$ node scripts/test-codex.mjs      → 80 PASS / 0 FAIL
$ node scripts/test-shijing.mjs    → 125 PASS / 0 FAIL
$ node scripts/test-alchemy.mjs    → 125 PASS / 0 FAIL
$ node scripts/test-duel.mjs       → 115 PASS / 0 FAIL
$ node scripts/test-actions.mjs    → 75 PASS / 0 FAIL
$ node scripts/test-first-hour.mjs → PASS 88 · FAIL 0 · WARN 1（同改前 Ⅲ-7）
$ node scripts/test-ledger.mjs     → 222 PASS / 0 FAIL
$ node scripts/test-endings.mjs    → 41 PASS / 0 FAIL
$ node scripts/test-save.mjs       → 15 PASS / 0 FAIL
$ node scripts/check-chain.mjs     → exit 0（剑狱账只多一行、runs 只 +1）
```

### 3.1 引用检查真实输出

```text
$ grep -rn "btn-year\|walk-out\|dock-dungeon\|realm-backhill\|afterFirstDungeon\|menu-dungeon" --include="*.html" --include="*.js" --include="*.css" index.html scenes.html src/main.js src/pano.js src/scenes.js
（0 命中）

$ grep -rn "data-goto=\"craft\"\|openPanel('craft')\|panel: 'craft'" src/*.js
（0 命中）

$ grep -rn "dist/petal3d.html" --include="*.html" --include="*.js" .
（0 命中；petal.html 注释已改为「不再指向不存在的 dist/petal3d.html」）
```

### 3.2 浏览器 pass-2（仓库外 `/tmp/g12b_pass2.py`，Playwright + 本地预览）

说明：clone 无 `assets/`、无构建产物（`shijing.js` / `petal2d.js`），本地预览由 `/tmp/g12b_server.mjs` 把 `scenes.html → /src/scenes.js`、`panorama.html → /src/pano.js`、`index.html` 注入 `style.css`，并给全景页 three.js 一个最小 stub；未改仓库文件。在完整素材环境/线上仍需 lead 按 build 流程复验。

```text
PASS I1 标题页加载
PASS I2 主菜单收束：剑狱不在标题页主入口 · ['后山秘境','命簿','存档','设置','说明','制作名单']
PASS I3 无旧 menu-dungeon 死按钮
PASS I4 首页 meta 不再主推剑狱
PASS I5 命簿 / 存档 / 设置 / 说明 / 制作名单 面板均可开
PASS I6 说明页有附录折叠
PASS I7 说明版本号对齐 0.2.1
PASS I8 说明附录展开显示剑狱直达
PASS I9 标题页后山秘境入口可达 · /shijing.html?from=index
PASS I10 启航直达 scenes?first=1
PASS I11 有旧档时继续命途可点
PASS I12 继续命途进山门全景
PASS I13 全景初始化（无页面异常）
PASS I14 390 首页无横向溢出 · {"sw":390,"iw":390}
PASS I15 390 说明附录无横向溢出 · {"sw":390,"iw":390,"psw":364,"pcw":364}
PASS I16 390 首页无页面异常
PASS S1 舆图不再有残卷·剑狱热点
PASS S2 舆图仍有炼丹房/符山等主线入口
PASS S3 底栏不再有入剑狱按钮
PASS S4 舆图无旧词残留
PASS S5 炼丹房新法面板标题
PASS S6 新档炼丹房不露旧法区
PASS S7 符山入口进新制符台（非旧石案）
PASS S8 新档制符台不露旧法区
PASS S9 秘境主链接不再直接摆风回原
PASS S10 附录折叠默认收起
PASS S11 附录外无剑狱主按钮
PASS S12 展开附录见剑狱/风回原两个保留入口
PASS S13 附录说明写明不在主线
PASS S14 附录剑狱同页打开且指向 dungeon.html · ./dungeon.html?from=lingxu2d&embed=1&power=0
PASS S15 关剑狱回主线（秘境面板）
PASS S16 旧 petal.html 并回主线 · /scenes.html?scene=realm
PASS S17 scenes 全流程无页面异常
PASS S18 390 舆图无横向溢出 · {"sw":390,"iw":390}
PASS S19 390 秘境附录无横向溢出 · {"sw":390,"iw":390,"psw":372,"pcw":372}
PASS S20 390 秘境附录按钮可见
PASS S21 390 scenes 无页面异常
PASS P1 1440/390 藏经阁旧法面板标明旧法
PASS P2 1440/390 旧法面板给新法入口
PASS P3 390 旧法面板无横向溢出 · {"sw":390,"iw":390,"psw":348,"pcw":348}
PASS P4 1440/390 藏经阁新法入口打开炼丹房 · ./scenes.html?panel=alchemy&embed=1
PASS P5 1440/390 全景无页面异常
PASS D1 剑狱附录直达可开（标题/无异常）· 秘境 · 剑狱
===== 51 PASS / 0 FAIL =====
```

截图（`docs/review/G-12B/`，1440 与 390 各一组）：

- `01-index-1440.png` 首页主菜单（无剑狱）
- `02-index-390.png` 390 首页
- `03-about-appendix-1440.png` 说明 → 附录折叠展开
- `04-about-appendix-390.png` 390 说明附录
- `05-scenes-map-1440.png` 舆图（无残卷·剑狱热点）
- `06-scenes-map-390.png` 390 舆图
- `07-realm-appendix-1440.png` 秘境面板 → 附录展开（剑狱/风回原保留入口）
- `08-realm-appendix-390.png` 390 秘境附录
- `09-pano-learn-1440.png` 藏经阁 · 旧法师承（新法入口 + 旧法说明）
- `10-pano-learn-390.png` 390 旧法面板

## 4. pass-2 改了什么 / 还差什么

### pass-2 改了什么

1. **390 秘境附录文案截断**：初版 summary「实验小游戏：剑狱残卷 · 风回原 2D（不在主线）」在 390 被省略成「不在主…」；改短为「剑狱残卷 · 风回原 2D（不在主线）」，并把「两个独立实验小游戏，不进主线流程……」独立成正文一行，重截 390 干净可见。
2. **截图遮挡**：首轮 390 秘境截图被「命格未定」toast 压住，pass-2 改为等 toast 自然消失并把面板滚到附录再截；07/08 重截。
3. **验证了 G-12 新法/旧法不并存**：新档从炼丹房 / 符山入口只看到新法，不露旧法区；藏经阁旧法面板明确标旧法且新法按钮直达炼丹房 iframe。
4. **验证了降级回主线**：旧 `petal.html` 实际跳回 `scenes.html?scene=realm`；附录关剑狱后回到秘境面板；`dungeon.html?from=index` 直达无异常。
5. **版本号口径**：说明页 `v1.0` 改 `v0.2.1`，与 `package.json` / 页脚 / `app-version` 一致（pass-2 I7 实测）。

### 还差什么

1. **完整素材环境 / 线上复验**：clone 无 `assets/`、无 `shijing.js` / `petal2d.js` / `dungeon` 素材包；本卡未跑 `build-*`。`src/petal/main.js` 的「回主线」修改要等 `build-petal2d.mjs` 重新生成根 `petal2d.js` 后在线上生效；`petal2d.html` 的脚本失败兜底已在源码层生效。全景页截图用 three stub，真实 WebGL 全景需 A-27 / lead 在有素材环境复跑一次。
2. **后山秘境入口**：标题页与游戏内仍保留「后山秘境」（按 1.0 范围是「可玩扩展」）；`shijing.html` 在 clone 里缺构建产物 `shijing.js`，只验证了路由可达，未做完整 3D 寻物实机复验。
3. **旧师承机缘卡**（G-12 §5 第 3 条）：仍按原规则会弹，只在卡面标「旧法」；本卡未动抽卡逻辑。
4. **除本卡四项外未做**：E-09 事件合并（明确不在本卡）、`data_events_*` 未碰；`backhill.html` / `secret-realm.html` / `abyss.html` 仍为仓库保留未上线页，不在本卡范围。

## 5. 改动文件清单

- 热文件：`index.html`、`src/main.js`、`src/pano.js`、`README.md`
- 冷文件（为完成第 2/3 项）：`src/scenes.js`、`scenes.html`
- 旧场景降级：`dungeon.html`、`petal.html`、`petal2d.html`、`src/petal/main.js`
- 新增：`docs/handoff/REPORT_G-12B.md`、`docs/review/G-12B/*.png`（10 张）
- 未改：`src/data_events_*`、`src/data_ledger*`、`src/data_fates.js`、`src/data_duel.js`、`src/data_recipes.js`、`src/codex.js`、`src/achievements.js`、`src/life.js`、`package.json`

## 6. 交付物

- 分支：`deliver/G-12B`
- bundle：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/G-12B/G-12B.bundle`（含 G-01..G-05、G-10、G-12、G-12B 全部分支）
- patch：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/G-12B/G-12B.patch`
- SHA256：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/G-12B/SHA256SUMS.txt`
- 截图：`docs/review/G-12B/*.png`（同步复制到 bundle 目录旁）
