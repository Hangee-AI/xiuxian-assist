# REPORT_W6-09F · 修 W6-09 矩阵 B 两个 P0 + 两条 P1

> **碰热文件**：`src/scenes.js`、`scenes.html`（本轮只有本卡修改热文件）。
> 改动段：`src/scenes.js` — `clampSpotLabels`（~2461-2510，人物栏避让）、`setRailClosed`（~10670-10676，开合重排）、`darkOpen` 后补回 `danLevel/lieOdds`（~3125-3128）、`bindRealm #realm-go`（~5283-5300，扣年原子化）、`forestStart`（~5756-5763，先算 lieOdds 再扣年）；`scenes.html` — `#hud-btns button.more` 后 6 行（带入 W6-08F 390 抽屉让位样式，见 §4）、`html[data-motion="reduce"]` 后新增 `body.q-low` 低画质规则（~2488-2505）。
>
> 卡：`W6-09F` ｜ 分支：`deliver/W6-09F` ｜ 基线：`origin/main`（`df151f0`，代码 `d73fd8c`） ｜ 代码/证据提交：`7680554` ｜ 日期：2026-12-18
> 未改 `main`、未部署、未改 `src/data_*.js`、未改 `src/life.js`。复现依据：`origin/deliver/W6-09:docs/handoff/REPORT_W6-09.md`（该分支未合入 main，报告经 `git show` 读取）。

## 0. 给 lead 的三行话

- **已交**：`deliver/W6-09F`（`7680554`）修完 P0-01/P0-02/P1-01/P1-02；补回被 G-03 删掉的 `danLevel`/`lieOdds`，推门改为先 `realmMap.start` 成功再扣 5 年；`scenes.html` 补 `body.q-low` 低画质规则；舆图热点被人物栏遮挡时整块右移让开。证据在 `docs/review/w6/W6-09F/`。
- **自检**：`node --check` OK；`validate-content` ERROR 0/WARN 2；`test-first-hour` 88/0/1；`test-endings` 99；`test-goals` 41；`check-chain` exit 0；`build:all` exit 0；`release:check` **33/33 PASS**；浏览器四项验收全 PASS（pageerror 0 / console error 0），390 抽屉三条路径 3/3 PASS。
- **请 lead 定**：基线 `origin/main` 未含 `deliver/W6-08F`（`88f0d2a`），干净基线上 390 抽屉「图鉴」会被首小时引导拦截；为满足本卡「三条路径复跑没回退」，把 W6-08F 的 6 行样式一并带入 `scenes.html`（与 `origin/deliver/W6-08F` 用 `git merge-tree` 验证可干净合并）。若 lead 先合 W6-08F，本段可视为重复内容丢弃。

## 1. 根因与修法

### P0-01 / P0-02 · `danLevel is not defined`（同根因）

- **来源**：`git show 5a0cb78^:src/scenes.js` 里有原始定义：
  ```js
  /* 学过丹的人（craft 的丹途师承）不止会看火：认得药味，也闻得出秘境里哪一格是空的 */
  const danLevel = () => (craft.hasPath(state, 'dan') ? 1 : 0);
  const lieOdds = () => (danLevel() ? 0.12 : 0.25);
  ```
  G-03 重写丹房（`5a0cb78`）时把这段辅助函数一起删了，但 `bindRealm`、`panelForest`、`forestStart`、`bindForest` 的调用还在。正确来源就是 `craft.hasPath(state, 'dan')`（丹道师承/丹线权限），不是掩盖式 `typeof` 判断。
- **修法**：
  1. 在 `darkOpen` 后补回 `danLevel`（`craft.hasPath(state, 'dan') ? 1 : 0`）与 `lieOdds`（`0.12 / 0.25`）。`lieOdds` 也是同一批被删的：只修 `danLevel` 的话，迷雾森林面板能开，但点「进林」会在先扣 2 年后抛 `lieOdds is not defined`，故一并补回；`forestStart` 还改为先算 `lie` 再 `life.spend(2)`。
  2. `bindRealm` 的 `#realm-go` 改为**先 `realmMap.start(state, …)`**，成功后再 `life.spend(state, 5)`；`start` 抛错时清掉半截 `state.realmRun` 并把异常抛回去，年份不会被先划掉；`run.startedYear` 对齐到扣年后的年份，`realmVisits`/日志顺序不变。
- **玩家可见**：干净档可正常从舆图「后山秘境 → 入秘境·推门」进入门后地图（面板 165 格），只在成功进入时扣 5 年一次；迷雾森林「循声深入」面板正常打开，「进林（两年）」不再抛错。

### P1-01 · 主体 `scenes.html` 低画质档无效果

- `src/settings.js` 的 `applyQuality('low')` 会给 `body` 挂 `.q-low`，但主体内联样式没有同名规则（只有标题页 `src/style.css` 有）。
- 在 `scenes.html` 内联样式补 `body.q-low`：全局动画/过渡压到 `.01ms`、`iteration-count:1`，`.panel / .ev-panel / #map-dock .dock-card / .spot .lab` 去阴影，`.spot` 直接 `animation:none; opacity:1`，`.backdrop` 去毛玻璃。

### P1-02 · 1440×900 人物栏展开遮住「外围迷雾森林」

- 选**偏移**方案（不动人物栏默认展开逻辑，影响最小）：`clampSpotLabels()` 在排热点时读取展开的 `#people-rail` 宽度（用 `offsetWidth`，不依赖过渡中的 `transform`）；若热点与栏重叠，整块木牌右移 `railRight + 8 - rect.left`，栏收起后下一轮自动复位。`setRailClosed()` 开合时补一次 `requestAnimationFrame` + 230ms 重排。

## 2. 浏览器实测证据（1440×900，Chrome headless）

> 本地 clone 按约定不带 `pano/hero/beasts/npc/cg/bgm` 大件素材（已知镜像限制）。测试脚本用 Playwright 路由桩补 200 占位（pano 用非图片响应触发既有 fallback），不修改任何 JS 逻辑，因此 console 里不再混入静态 404；`evidence.json` 记录 `pageerrors=[]`、`consoleErrors=[]`、`httpErrors=[]`。

| 项 | 结果 | 关键数据 | 截图 |
|---|---|---|---|
| P0-01 后山→入秘境→推门 | **PASS** | 舆图点「后山秘境」→ 面板 `pid=realm` 标题「秘境 · 空殿之旧塔」；点 `#realm-go`：年 16→21（Δ5，仅一次）、`realmVisits=1`、`realmRun.active=true`、`#realm-go` 消失、面板 165 格、0 error | `p0-01-realm-panel-1440.jpg`、`p0-01-realm-after-push-1440.jpg` |
| P0-02 迷雾森林→循声深入 | **PASS** | `?scene=forest` 点「循声深入」→ 面板标题「迷雾森林 · 循声深入」；点「进林（两年）」→ 年 16→18（Δ2）、标题「第1次听声」、4 个方向键、0 error | `p0-02-forest-panel-1440.jpg`、`p0-02-forest-round-1440.jpg` |
| P1-01 低画质 vs 常规 | **PASS** | low：`body.q-low`、`html[data-quality=low]`、`.panel` animationDuration `1e-05s`、boxShadow `none`、`.spot` animationName `none`；auto：`.panel` `0.22s`、boxShadow `rgba(0,0,0,0.6) 0 30px 80px`、`.spot` `spotIn / 0.52s` | `p1-01-lowq-panel-1440.jpg`、`p1-01-normal-panel-1440.jpg` |
| P1-02 人物栏展开命中 | **PASS** | rail 展开 `[0,170,199,816]`，森林 spot `[207,707,334,753]`，`overlap=false`；中心 `(271,730)` `elementFromPoint` 命中 spot 内 `SPAN`（非 rail）；真实点击无拦截，落地 `#spots[data-scene=forest]`，出现「循声深入」 | `p1-02-rail-open-forest-1440.jpg`、`p1-02-forest-after-click-1440.jpg` |

原始 JSON：`docs/review/w6/W6-09F/evidence.json`（四项 `pass: true`，`pageerrors/consoleErrors/httpErrors` 均为 `[]`）。

## 3. 回归自检（真实命令输出）

```text
$ node --check src/scenes.js && node --check src/life.js && node --check scripts/release-check.mjs
NODE_CHECK_OK

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/test-goals.mjs
PASS 41 · FAIL 0
五幕目标验收通过。

$ node scripts/check-chain.mjs
exit 0

$ ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all
exit 0（pixelfx/abyss/backhill/secret-realm/shijing/petal/petal2d/yujian/viewer 全产出）

$ npm run release:check
33 PASS / 0 FAIL · 全部通过（exit 0）
```

## 4. 390 抽屉三条路径复跑

- 基线 `origin/main` 没有 `deliver/W6-08F` 的修复（`88f0d2a`，仅 `scenes.html` 6 行）；在干净基线上复跑时「图鉴」被 `#hour-guide` 拦截（`guideZ=14 > #hud z6`），与 W6-08 原报告一致。
- 已把这 6 行带入 `scenes.html`（`body:has(#hud-more:not([hidden])) #hour-guide { z-index:5 }` + 按钮 `pointer-events:none`）。与 `origin/deliver/W6-08F` 执行 `git merge-tree --write-tree --messages origin/deliver/W6-08F HEAD` 退出 0，可干净合并。
- 复跑结果（390×844，`docs/review/w6/W6-09F/390-drawer-evidence.json`）：**3/3 PASS**
  - 图鉴 / 成就 / 命簿：真实指针点击均打开对应面板（`clicked=true, opened=true, match=true`）；
  - 抽屉打开时 `guideZ=5, ctaPointer=none`；关闭抽屉后恢复 `guideZ=14, ctaPointer=auto`，引导节点仍为 1、步骤/文案不变；
  - `pageerrors=[] / consoleErrors=[] / httpErrors=[]`；截图 `390-drawer-guide-before.jpg`、`390-drawer-codex.jpg`、`390-drawer-achievements.jpg`、`390-drawer-archive.jpg`。

## 5. 改动文件清单

- `src/scenes.js`：上述 4 段（热文件）
- `scenes.html`：低画质 `body.q-low` 规则 + W6-08F 抽屉让位 6 行（热文件）
- `docs/handoff/REPORT_W6-09F.md`：本报告
- `docs/review/w6/W6-09F/`：14 张截图 + `evidence.json` + `390-drawer-evidence.json`

## 6. 未做 / 局限

- 未跑 W6-08 的 145 条全矩阵（按卡要求只复跑 390 抽屉三条路径）。
- 未重跑 W6-09 的 12 结局实卡与 `/yujian` `/shijing` `/dungeon` `/panorama` 全量走查（本卡未触及这些路径；W6-09 原证据仍在 `origin/deliver/W6-09`）。
- 秘境推门后未实际打完一局到 `finishRealmRun`；已验证 `state.realmRun.active=true`、门后地图面板正常打开，`state.done.realm` 的写入路径未被改动且不再被崩溃阻断。
- 本地 clone 缺大件素材的 404 属已知镜像限制；测试用路由桩补齐，未改仓库素材。
- W6-09 的 P2-01/02/03 不在本卡范围，未动。
