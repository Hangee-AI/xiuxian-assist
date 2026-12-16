# REPORT_K-13 · W3 新手引导 / 教程（首 10 分钟 + A-12 三个 P0）

> 分支：`deliver/K-13`（基于 `deliver/K-05` @ `e6e3e08`）。
> 只动卡内文件：`src/scenes.js`、`scenes.html`；`index.html` / `src/main.js` 本卡未改。
> 新增本报告与 `docs/handoff/artifacts/K-13/`。未碰 `src/life.js`、`data_*`、`craft.js`、`data_paths.js`、`dist/assets/public`；未跑构建/发布；未推 `main`，未 force。

## 给 lead 的短版

- **引导不再被真实入口吞掉**（A-12 P0-1）：`?scene=map` 不再算深链。新档从全景页叩门进来，开场三秒照常演，结束后自动摊开一次「入门」；`lingxu.opened` 也会正常写入。只有 `?panel / ?roll / ?cg / ?npc / ?intro` 这类点名面板仍直接进。
- **前 10 分钟把玩家推到择路**（A-12 P0-2）：引导没被跳过、人满 20 岁还没择路时，当年那张卡结算完立刻补一张「你要往哪边用力」；原卡不丢、`life.js` 的抽卡顺序不动。实测 20 岁起一格沙漏（约 72 秒）内出卡，选完 `l.way=sword`、引导第 7 步自动打勾。
- **底栏第一条死路修好**（A-12 P0-3）：不再写死「去藏经阁学一门手艺」。用 `craft.reqOk` 按真实师承条件算落点：火/木→丹房、金/水→藏经阁、土→剑冢；20 岁前写「二十岁后，师承才会找上门」；条件都不够时写「手艺还没着落 · 遇见肯教的人就学」，且不挂「去」按钮，不再承诺走不通的路。
- **引导可跳过 / 可重看 / 可持久化**：状态存 `lingxu.guide.v2`（只记 skipped / done / seen / 上次走到哪），七步本身每次从存档现状算。HUD 上多一个「入门 n/7 · 下一步」（窄屏挪到底栏「入门 n/7」）；面板里有「跳过引导」与「重新开始引导」；「更多 → 入门」随时重看，`?guide=1` 仍可直接打开。
- **不阻塞主线**：不做强制弹窗链，HUD 一行提示即可；唯一自动摊开的一次是首启「入门」，Esc/收起就继续，时间照旧由沙漏走。
- **实测**：三档视口（1024×536 / 390×844 / 1280×800）开场→入门→入门入口→底栏全过，**console 0 / pageerror 0**，三档 `scrollWidth == innerWidth` 无横向溢出；`?first=1` 首局漏斗回归通过（灵根落定后 HUD 显示「入门 2/7 · 立下这一世的愿」）。
- **想请 lead 定**：见 §8（HUD 与底栏两个「下一步」是否并存、择路兜底只在引导未跳过时生效、老档默认跳过、命里人最晚 22 岁才来）。

---

## 1. 改动文件清单

| 文件 | 位置 | 改了什么 |
|---|---|---|
| `scenes.html` | L632–646 | `#btn-guide-step` / `#dock-guide` 样式：金色描边、窄屏把入门挪到底栏、`hidden` 收起 |
| `scenes.html` | L2556 | HUD 增加「入门」按钮（静态占位，文案由 JS 写） |
| `scenes.html` | L2529, L1201 | 底栏增加窄屏用的「入门」按钮，并与「静修一年」同排 |
| `src/scenes.js` | L326–478 | 引导系统：`GUIDE_KEY`、`readGuide/writeGuide`、七步判定、`syncGuide`、`guideAutoOpen`、师承落点计算、择路兜底 |
| `src/scenes.js` | L360–392 | `studyHintTarget()`：用 `craft.reqOk` 去掉 `touched` 后按灵根/悟性/关系选真正有师承卡的地点；`studyHintStep()` 给文案与兜底 |
| `src/scenes.js` | L393–398 | `guideNextStep()`：只替换 `life.nextStep` 里「去藏经阁学一门手艺」这一条，其余不碰 |
| `src/scenes.js` | L400–413 | `guideWayDue()` / `guideWayCard()`：20 岁未择路时补卡 |
| `src/scenes.js` | L415–444 | 七步定义：定身份 / 测灵根 / 立愿 / 学手艺 / 第一笔因果 / 命里人 / 择路；每步带「带我去」或「等它自己来」 |
| `src/scenes.js` | L445–468 | `syncGuide()`：HUD 文案 `入门 n/7 · 下一步`，状态变化才落盘 |
| `src/scenes.js` | L470–478 | `guideAutoOpen()`：首启只自动摊开一次；老档（旧 `lingxu.guide.seen=1`）不再重复教学 |
| `src/scenes.js` | L818 | `syncHud()` 末尾刷新引导 |
| `src/scenes.js` | L849 | 底栏改用 `guideNextStep(life.nextStep(state))` |
| `src/scenes.js` | L6422–6450 | 沙漏翻年：原卡结算后若 `guideWayDue()` 则补择路卡，再走年牌 |
| `src/scenes.js` | L6502–6503 | 深链拆分：`panelDeepLink` 只含点名面板；`?scene=…` 不再吞开场 |
| `src/scenes.js` | L6623 | 开场条件改为 `!openSeen && !panelDeepLink && !FIRST_RUN` |
| `src/scenes.js` | L6638 | 开场结束改调 `guideAutoOpen()` |
| `src/scenes.js` | L6781–6787 | `window.__guide`（state / steps / sync / open / wayDue），供实机与自动化复现 |
| `src/scenes.js` | L6795–6796 | HUD / 底栏「入门」按钮点击打开面板 |
| `src/scenes.js` | L7312–7339 | 「入门」面板顶部新增「首十分钟 · n/7」清单、逐项「带我去 / 现在就选」、跳过/重开按钮 |
| `src/scenes.js` | L7365–7405 | `bindGuide()` 绑定清单动作、跳过、重新开始 |
| `src/scenes.js` | L6557–6563 | 首局漏斗不再写 `lingxu.guide.seen`：灵根落定后引导继续走到立愿/师承/择路 |
| `docs/handoff/artifacts/K-13/` | 11 张 png + `result.json` | 三档视口截图与原始结果 |

`git diff --stat`（不含新增报告/截图）：

```
 scenes.html   |  19 ++++-
 src/scenes.js | 266 +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++-----
 2 files changed, 261 insertions(+), 24 deletions(-)
```

---

## 2. A-12 P0-1：`?scene=map` 不再跳过开场与入门

**改前**：`deepLink = !!startId || qsPanelEarly || roll/cg/npc/intro`，而全景页叩门固定跳 `?scene=map`，`startId='map'` → `deepLink=true` → 开场三秒与强制「入门」整段跳过，`lingxu.opened` / `lingxu.guide.seen` 都不写。

**改后**：

- `panelDeepLink` 只保留「点名要看某个面板」的深链（`?panel / ?roll / ?cg / ?npc / ?intro`）；
- `?scene=…` 走正常首启：开场三秒 → `endOpening()` 写 `OPEN_KEY` → `guideAutoOpen()` 自动摊开一次「入门」；
- `GUIDE_SEEN` 的判定换成 `lingxu.guide.v2.seen`；老档旧键为 1 时默认跳过，不重教一遍。

**实测**（三档视口一致）：干净档案打开 `/scenes.html?scene=map` → `body.opening=true`；点一下结束开场 → 800ms 后「入门 · 这一世怎么走」自动打开；`lingxu.opened='1'`、`lingxu.guide.v2.seen=true`。

---

## 3. A-12 P0-2：前 10 分钟推到择路

`life.js` 里主线排在择路之前，择路中位 58 岁。本卡不改 `life.js`，只在 **UI 层补一张卡**：

```
沙漏翻年 → drawEvent → 当年的卡照常结算
        → 若引导未跳过/未完成 && !l.way && l.year >= 20
        → 立刻 showEventCard(life.WAY_PICK)
        → 选完再开「这一年做什么」
```

- 原卡不丢：`drawEvent` 已经抽出来的卡先显示、先结算，择路卡排在它后面；
- 不会重复：`WAY_PICK` 选完 `l.way` 立起，`guideWayDue()` 立刻为 false；自然抽到的 `w_pick` 也不会被二次插入（`ev.id !== 'w_pick'`）；
- 只在引导有效时兜底：玩家点过「跳过引导」或七步已完成就不插入，老档默认 `skipped` 也不会被突然塞卡。

**实测**（1280×800）：存档 year=20、引导有效 → 导航后 `window.__guide.wayDue() === true`；等一格沙漏（**72.5 秒**）后「你要往哪边用力」出现；选剑修后 `life.way='sword'`、`wayAt=21`，`__guide.steps()` 里 `way.done=true`。20 岁约等于开局第 4 分钟，落在首 10 分钟内。

---

## 4. A-12 P0-3：底栏第一条不再是死路

`life.nextStep()` 的「去藏经阁学一门手艺 / 炼丹 / 制符 / 阵法 选一门」只在 `updateDock()` 里替换这一条，排序与其余指引原样：

1. 用 `craft.PATH_CARDS` + `craft.reqOk` 复算三张师承卡（`p_dan` / `p_fu` / `p_zhen`），**去掉 `touched`**（这一步就是去那儿），其余年岁/灵根/品阶/悟性/关系/Know 全按真实条件；
2. 命中哪张，就把底栏落到那张卡的场景：火/木→丹房、金/水→藏经阁、土/木→剑冢；
3. 还没满 20 岁：写「去丹房坐一坐 · 二十岁后，师承才会找上门」，不再假装现在就能拜师；
4. 条件都不够：写「手艺还没着落 · 遇见肯教的人就学 · 不耽误日子」，**不挂「去」按钮**，不再把玩家送进没有学艺入口的藏经阁。

**实测**：

- 中品火、21 岁：底栏「去丹房学一门手艺 / 炼丹 · 遇见教你的人就学」；点「去」→ 丹房（转场中被路遇卡截住也算点对方向，三档最终 `onAlchemy=true`）。
- 下品火（无副灵根）、21 岁：底栏「手艺还没着落 / 遇见肯教的人就学 · 不耽误日子」，`#dock-next-go` 收起。
- 同时修正「入门」面板里「藏经阁拜师后才学得会炼丹、制符、阵法」这句错文案，改成按灵根分三处。

---

## 5. 引导状态、跳过与重看

| 项 | 实现 |
|---|---|
| 持久化键 | `lingxu.guide.v2`：`{ v:2, skipped, done, seen, step, at }` |
| 步骤进度 | 不存布尔，每次从存档算：`gender/name`、`state.spirit`、`l.run`、`l.craft.paths`、`l.ledger`、`l.fate`、`l.way` |
| HUD | `#btn-guide-step` 文案「入门 n/7 · 下一步」，完成或跳过后收起；点击打开面板 |
| 窄屏 | ≤760px 时 HUD 收起，改在舆图底栏显示「入门 n/7」（和「静修一年」同排），避免第 7 个按钮压住左上人物卡 |
| 跳过 | 面板「跳过引导」→ `skipped=true`，HUD 收起，toast 提示可从「更多 → 入门」重看 |
| 重看 | 「更多 → 入门」或 `?guide=1`；`skipped/done` 时面板给「重新开始引导」，重置后 HUD 立刻回来 |
| 自动摊开 | 仅首启一次（`seen=false` → 开场结束后 800ms）；之后不再强制 |
| 老档 | 旧 `lingxu.guide.seen=1` 视为已看过：默认跳过，不自动弹、不补择路卡；可手动重开 |
| 可测 | `window.__guide = { state, steps, sync, open, wayDue }` |

七步：定下身份 → 测灵根 → 立下这一世的愿 → 学一门手艺 → 记下第一笔因果 → 遇见命里人 → 择一条路。前六步给「带我去」或「等它自己来」；择路给「现在就选」（≥18 岁可提前手动打开）。

---

## 6. 三档视口实测

原始数据：`artifacts/K-13/result.json`；截图在 §7。

| 视口 | 开场（?scene=map） | 自动入门 | 「入门 n/7」位置 | 底栏→丹房 | 横向溢出 | console | pageerror |
|---|---|---|---|---|---|---|---|
| 1280×800 | body.opening=true | 7 项清单 + 跳过 | HUD：0/7 · 定下身份 | 转场成功 | 1280=1280 | 0 | 0 |
| 1024×536 | true | 7 项 | HUD：0/7 | 转场成功 | 1024=1024 | 0 | 0 |
| 390×844 | true | 7 项 | 底栏：入门 0/7（HUD 收起） | 转场成功 | 390=390 | 0 | 0 |

补充（1280）：

- 跳过 → HUD 收起；刷新后仍收起（持久化）；「更多 → 入门」→「重新开始引导」→ HUD 立刻回来。
- 条件不够的下品火：`手艺还没着落`、`#dock-next-go` 隐藏。
- 择路兜底：20 岁起一格沙漏 72.5s 出「你要往哪边用力」，选完 `way=sword`、引导第 7 步 done。
- 首局回归（`?first=1`）：选性别 → 出身卡 → 去广场 → 测灵根落定，`body.first-run` 释放，HUD 显示「入门 2/7 · 立下这一世的愿」，无 console 错误。

---

## 7. 证据

![舆图首启 · 开场](artifacts/K-13/1280x800-01-opening.png)
![首启自动入门 · 清单](artifacts/K-13/1280x800-02-guide.png)
![HUD 入门 n/7](artifacts/K-13/1280x800-03-hud-guide.png)
![底栏指到丹房](artifacts/K-13/1280x800-04-dock.png)
![条件不够的实话文案](artifacts/K-13/1280x800-05-dock-fallback.png)
![择路兜底卡](artifacts/K-13/1280x800-06-way-card.png)
![1024 入门面板](artifacts/K-13/1024x536-02-guide.png)
![1024 HUD](artifacts/K-13/1024x536-03-hud-guide.png)
![390 入门面板](artifacts/K-13/390x844-02-guide.png)
![390 底栏入门](artifacts/K-13/390x844-03-hud-guide.png)
![首局漏斗之后](artifacts/K-13/1280x800-07-firstrun-after.png)

> 测试副本仍只有两处 shim：`scenes.html` 脚本指向 `./src/scenes.js`、`main.js` 去掉 `import './style.css'`；仓库源文件不含。缺失 `assets/` 返回 1×1 占位，所以背景是纯色，文字/布局/DOM/console 与真实构建一致。测试服务的 `/__seed` 与 `favicon.ico` 返回 200/204，避免测试自身的 404 污染控制台。

---

## 8. 自检原始输出

```
$ node --check src/scenes.js && node --check src/main.js
SYNTAX_OK
$ node scripts/test-ledger.mjs
===== 169 PASS / 0 FAIL =====
$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====
$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

浏览器：三档视口 console 0 / pageerror 0；无横向溢出。

---

## 9. 需要 lead 定 / 实机确认

1. **两个「下一步」并存**：HUD 的「入门 n/7」是教程清单，底栏是 `life.nextStep` 的战略指引，两者可能不同（如引导说「立愿」、底栏说「测灵根」）。目前视为互补；若嫌吵，可把引导收成一个小圆点或只在底栏显示。
2. **择路兜底的条件**：只在引导未跳过/未完成且 year≥20 时插入一张。老档默认 `skipped`，不会被塞卡；新档跳过引导后也要等自然择路。若希望「所有人都保证 20 岁择路」，需要 lead 同意无视引导状态。
3. **命里人最晚 22 岁**：第 6 步在 22 岁前必然「等它自己来」，首 10 分钟走不完七步是正常；如果要求 10 分钟内全勾，需要把「命里人」从清单拿掉或提前。
4. **自动摊开一次**：首启仍会弹一次「入门」面板（可 Esc）。如果 lead 要求完全零弹窗，可以只留 HUD 行，去掉 `guideAutoOpen()`。
5. **老档不重教**：旧 `lingxu.guide.seen=1` 的存档默认跳过；如果希望老玩家也看到新清单，把 `readGuide()` 里的 `oldSeen` 初始 skipped 去掉即可。
6. **文案**：底栏三种说法（20 岁前 / 有师承 / 没着落）与 HUD「入门 n/7 · 下一步」可再统一口径。

---

## 10. 回滚

- 代码：`src/scenes.js`、`scenes.html` 回退到 `e6e3e08`，删除本报告与 `docs/handoff/artifacts/K-13/` 即可。
- 数据：新增键只有 `lingxu.guide.v2`，删掉即回到旧行为；旧的 `lingxu.guide.seen` / `lingxu.opened` 没有被破坏。
- 没有改 `life.js`、`craft.js`、`data_paths.js`、存档主档格式、构建/发布脚本。

---

## 11. commit

- 分支：`deliver/K-13`
- 基线：`deliver/K-05` @ `e6e3e08`
- commit：见 push 后的分支 HEAD（本报告随 commit 一起入库）
