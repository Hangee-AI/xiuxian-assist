# REPORT_K-04 · W3 首局直达（启航 → 第一笔 → 测灵根）

> 分支：`deliver/K-04`（基于 `deliver/K-01R` @ `2d6f9fc`，未基于 `origin/main`）。
> 只动卡内文件：`index.html`、`scenes.html`、`src/main.js`、`src/scenes.js`；新增本报告与 `docs/handoff/artifacts/K-04/`。
> 未碰 `src/data_ledger*.js`、任何 `data_*.js`、`life.js`、剑狱线、`dist/assets/public`；未跑构建/发布；未推 `main`，未 force。

## 给 lead 的短版

- **首屏「启航」直达第一局**：标题页主按钮由「新开一世」改为「启航」，不再绕全景页/开场视频/性别门；有旧档先弹原有确认框，确认后清档并直接进 `scenes.html?first=1`。老玩家的「继续命途」保持原路径（→ `panorama.html`），未改。
- **一条漏斗、一次一件事**：`_openFirstRun()` 接管首局——问「你是谁」→ 落第一笔（出身卡）→ 只给一个下一步「去广场测灵根」→ 按手测灵根。整段把 HUD / 底栏 / 舆图热点 / 人物栏 / 生命条 / 影集按钮全部收掉，30 秒内不会同时出现两个以上并列入口。
- **实测**：三档视口从点「启航」到第一张选卡可操作 **1.08–1.23 秒**；到灵根落定 **5.2–5.7 秒**。5/10/15/20/25/30 秒采样点全部有下一步可点（第一张卡的 4 个选项），HUD/底栏/热点可见数始终 **0**；控制台 **0**、`pageerror` **0**。
- **可读性**：卡牌正文统一 **18px / 1.7**（含矮屏与窄屏的覆盖规则），选项按钮最小高度 44px；`ev-note`/`ev-tail`/`ev-keyhint` 对比度上调；首局第一张卡隐藏场景横幅，避免 1024×536 正文被挤断。
- **可重看**：`?guide=1` 直接打开「入门」；首局漏斗也会写 `GUIDE_SEEN`，不再在开局强塞入门面板。
- **想请 lead 拍板**：标题页 6 个二级入口（剑狱/后山/命簿/设置/说明/名单）本卡未收；如果「首屏只留一个入口」也要覆盖标题，需要动标题信息架构（见 §8）。HUD 主入口已是 6 个（≤8），「更多」抽屉里的 9 个二级功能未强删，避免断功能。

---

## 1. 改动文件清单

| 文件 | 位置 | 改了什么 |
|---|---|---|
| `index.html` | L37–41 | `.title-quick` 小字样式（窄屏/矮屏适配） |
| `index.html` | L82–86 | 主按钮文案「新开一世 / NEW LIFE」→「启航 / FIRST RUN」；下方加一句「启航 · 直接落第一笔；旧命簿从「继续命途」接上」 |
| `src/main.js` | L581–590（新增 `startFirstRun`） | 清 `lingxu.autostart`、拉门动画 200ms 后跳 `./scenes.html?first=1` |
| `src/main.js` | L613–618 | 无旧档点「启航」：清 `KEY` 后直接 `startFirstRun()`（不再 `enter()` 去全景页） |
| `src/main.js` | L629–633 | 有旧档确认「重开」：清 `KEY` 后 `startFirstRun()`（不再 `location.reload()` 让玩家再点一次） |
| `scenes.html` | L174–245 | 首局单入口漏斗样式：`body.first-run` 收起 HUD/底栏/热点/人物栏/生命条/影集；`#first-run` / `#first-run-next` 封面与下一步卡；18px/1.7 的 `fr-goal`；44px 触控 |
| `scenes.html` | L2576–2601 | 首局封面 DOM（身份 + 名字 + 一枚「启航 · 落第一笔」）与下一步 DOM（一枚「去广场 · 测灵根」） |
| `scenes.html` | L781–846, L1542–1563, L2050–2075, L2366–2385 | 正文 18px/1.7、选项 15px、`ev-panel .btn` 44px；`ev-note`/`ev-tail`/`ev-keyhint` 对比度；矮屏/窄屏覆盖规则同步 |
| `src/scenes.js` | L266–281 | `FIRST_RUN_QS` / `FIRST_RUN`；刷新兜底：仍是「16 岁、无出身、无记事、性别未定」时 `?first=1` 继续走漏斗 |
| `src/scenes.js` | L424–430 | 生命条加 `id="life-bar"`，供首局漏斗隐藏 |
| `src/scenes.js` | L1239–1242 | 首局漏斗期间不弹场景旁白/引子 toast（避免压住第一张卡标题） |
| `src/scenes.js` | L6325–6437 | `_openFirstRun` / `_firstRunStart` / `_firstRunNext` / `_firstRunToPlaza` / `_firstRunRelease`；`window._openFirstRun` 暴露 |
| `src/scenes.js` | L6439, L6489–6491 | 旧开场三秒在 `FIRST_RUN` 时跳过；启动时 60ms 打开首局封面；`?guide=1` 420ms 打开入门 |
| `src/scenes.js` | L6594 | `window.__scene.firstRun` 便于实机/自动化复现 |
| `docs/handoff/artifacts/K-04/` | 18 张 jpg + `timestamps.json` | 三档视口截图与时间戳原始数据 |

`git diff --stat`（不含新增 artifacts/报告）：

```
 index.html    |  10 ++++-
 scenes.html   | 131 ++++++++++++++++++++++++++++++++++++++++++++++++++++++------
 src/main.js   |  20 ++++++---
 src/scenes.js | 142 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++--
```

---

## 2. 首局链路（改前 / 改后）

**改前**：`index` 点「新开一世」→ `enter()` → `panorama.html`（开场 + 性别门 + 3D 山门）→ 玩家自己找「入」→ `scenes.html` 山门 → 叩门入宗 → 舆图 → 自己找第一件事。第一张卡（出身）没有固定时机，第一次因果记忆点可能被开场和自由探索冲散。

**改后**：

1. `index.html` 点「启航」→（有旧档则原有确认框）→ 清档 → `scenes.html?first=1`。
2. 首局封面：一句目标「这一世：测出灵根，择一条路，活到能自己决定怎么死。」+ 少年/少女 + 可选名字 + 一枚主按钮。此屏 HUD/底栏/热点全隐藏。
3. 点「启航 · 落第一笔」→ 立即 `life.drawEvent(state, 'gate')`，16 岁固定给 `ORIGIN_PICK` 出身卡（4 个选项），带原有的「沙漏从这一年走起」时间提示。
4. 选完出身 → 只给一个下一步「去广场 · 测灵根」。
5. 点下一步 → `fogTo('plaza', ..., skipEvent=true)`（不被路遇/十年回望截胡）→ 雾散后打开测灵根面板；按手或收起后，`body.first-run` 释放，恢复正常 HUD。

**关键行为边界**：

- `?first=1` 只在「新档 / 未动过的 16 岁档」生效；带一个已玩过的存档手动加 `?first=1` 会按正常续玩，不清档、不弹漏斗。
- 首局封面刷新不丢：`scenes` 加载即会落一次存档，`FIRST_RUN` 的兜底判定让刷新后仍回到封面。
- 老玩家「继续命途」路径完全没改（实测仍进 `panorama.html`）；`启航` 有旧档时仍走原确认框，确认文案不变。
- 不碰 Q6/Q7 的账本行为；K-01R 的链账锁、`ledgerOffers`/`ledgerAct` 逻辑未改。

---

## 3. 时间戳表（三档视口，t0 = 点下「启航」）

原始数据：`artifacts/K-04/timestamps.json`；截图：§4。

| 视口 | t1 首局封面可操作 | t3 第一张选卡可操作 | t4 下一步引导 | t5 测灵根可操作 | t6 灵根落定 |
|---|---:|---:|---:|---:|---:|
| 1024×536 | +479 ms | **+1113 ms** | +2790 ms | +4813 ms | +5399 ms |
| 390×844 | +502 ms | **+1081 ms** | +2654 ms | +4665 ms | +5195 ms |
| 1280×800 | +553 ms | **+1231 ms** | +2957 ms | +5020 ms | +5653 ms |

> 这组数含自动化脚本在封面停留 420ms 截图、第一张卡停留 760ms 截图的时间；真人连续点击只会更快。

### 5 秒采样（停在第一张选卡，不点，观察 30 秒）

| 采样点 | 5s | 10s | 15s | 20s | 25s | 30s |
|---|---|---|---|---|---|---|
| HUD + 底栏 + 舆图热点可见数 | 0 | 0 | 0 | 0 | 0 | 0 |
| 漏斗按钮可见数（封面/下一步） | 0 | 0 | 0 | 0 | 0 | 0 |
| 可操作项 | 4（出身卡选项） | 4 | 4 | 4 | 4 | 4 |

三档视口结果一致。也就是说：每个 5 秒采样点都有下一步可点（没有 >5 秒的死等），30 秒内没有出现 HUD/底栏/舆图热点这类并列入口；唯一的决策面是那张出身卡。

---

## 4. 三档视口证据

`1024×536`（矮屏，最紧的一档）：

![1024 标题](artifacts/K-04/1024x536-01-title.jpg)
![1024 首局封面](artifacts/K-04/1024x536-02-first-run.jpg)
![1024 第一张选卡](artifacts/K-04/1024x536-03-first-card.jpg)
![1024 下一步](artifacts/K-04/1024x536-05-next.jpg)
![1024 测灵根](artifacts/K-04/1024x536-06-spirit.jpg)
![1024 30秒采样](artifacts/K-04/1024x536-08-30s.jpg)

`390×844`（竖屏手机）：

![390 标题](artifacts/K-04/390x844-01-title.jpg)
![390 首局封面](artifacts/K-04/390x844-02-first-run.jpg)
![390 第一张选卡](artifacts/K-04/390x844-03-first-card.jpg)
![390 下一步](artifacts/K-04/390x844-05-next.jpg)
![390 测灵根](artifacts/K-04/390x844-06-spirit.jpg)
![390 30秒采样](artifacts/K-04/390x844-08-30s.jpg)

`1280×800`（桌面）：

![1280 标题](artifacts/K-04/1280x800-01-title.jpg)
![1280 首局封面](artifacts/K-04/1280x800-02-first-run.jpg)
![1280 第一张选卡](artifacts/K-04/1280x800-03-first-card.jpg)
![1280 下一步](artifacts/K-04/1280x800-05-next.jpg)
![1280 测灵根](artifacts/K-04/1280x800-06-spirit.jpg)
![1280 30秒采样](artifacts/K-04/1280x800-08-30s.jpg)

> 证据口径：克隆没有 `assets/` 与 `dist/`，本地测试服务对缺失图片返回 1×1 占位，因此截图背景是纯色；文字、布局、DOM、计时、控制台与真实构建一致。测试副本只做两处 shim（`main.js` 去掉 `import './style.css'` 改为 `<link>`、`scenes.html` 脚本指向 `./src/scenes.js`），仓库源文件不含这两处测试改动。

---

## 5. 可读性 / HUD

- 卡牌正文：`.ev-body` / `.lx-card-body` 全路径统一 **18px / 1.7**（含 `max-width:640`、`max-height:720` 的覆盖规则），不再在矮屏掉到 13.5px。
- 选项：`.lx-opts` 14→15px；`.ev-panel .btn` 最小高度 44px。
- 对比度：`.ev-note` 0.5→0.66、`.ev-tail` 0.46→0.6、`.ev-keyhint` 0.32→0.52；`.panel-text` 0.72→0.82、14.5→17px。
- 首局第一张卡：`body.first-run .lx-card .ev-scene { display:none }`，把场景横幅的 92px 让给正文；1024×536 下 4 个选项与正文完整可见，不再出现正文被截半行。
- HUD 主入口仍是 6 个：人物 / 心事 / 因果 / 袋子 / 破境 / 更多（≤8）；后山秘境在「更多」内，回舆图是离图时的上下文按钮。未强行删除抽屉里的二级功能，避免断入口（见 §8）。

---

## 6. 自检原始输出

```
$ node --check src/scenes.js
SYNTAX OK
$ node --check src/main.js
SYNTAX OK
$ node scripts/test-ledger.mjs
PASS K14c Q7 露面后老档解锁 · got=true want=true
PASS K15 Q7 第二笔链账不再锁 · got=true want=true

===== 169 PASS / 0 FAIL =====
$ node scripts/validate-content.mjs
   yifan      新格式  回响 2 张
   fuxu       新格式  回响 2 张
   dongshou   新格式  回响 2 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 60，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

浏览器实测（三档视口）：控制台 `0` 条 error/warning，`pageerror` `0`；每档首局加载→第一张选卡 `≤1.23s`；5–30 秒采样点 `nav=0 / step=0 / act=4`。

补充回归：

- 老档「继续命途」：仍进 `panorama.html`（未改）。
- 老档点「启航」：原确认框出现，确认后清档并进 `scenes.html?first=1`，首局封面正常。
- 首局封面刷新：仍回到封面（`FIRST_RUN` 兜底），不会掉进旧三秒开场。
- `?guide=1`：打开「入门 · 这一世怎么走」。

---

## 7. 与 K-01R 的叠加关系

- 分支基于 `deliver/K-01R` @ `2d6f9fc`，K-01R 的 `life.js` / `test-ledger.mjs` 原样保留；169 条用例仍全绿。
- K-01R 在 `scenes.js` 的账本 UI（`ledgerRow` / `panelLedger`）未改；K-04 只加首局启动函数、`FIRST_RUN` 判定、场景 toast 条件、生命条 id 与 `window.__scene.firstRun`。
- 可读性上调同时作用于账本面板的 `.panel-text`，但不动任何数值与账本逻辑；`data_ledger*` 未碰。
- Q6/Q7 行为不在本卡范围，未改。

---

## 8. 待定 / 请 lead 拍板

1. **标题页二级入口**：首屏仍有 6 个二级入口（剑狱/后山/命簿/设置/说明/名单）+「启航」（新档时「继续命途」为禁用态）。本卡按「30 秒内」从点下启航后开始计，未动标题信息架构。如果 lead 要求「首屏也只留一个入口」，建议把 6 个二级收进一个「更多」，需要单独确认标题 IA。
2. **「更多」抽屉二级功能**：主入口 6 个已 ≤8；抽屉里仍有入门/出门/天时/世人/宗门/坐骑/图鉴/命簿/后山秘境 9 个。强删会断功能，若要总数也 ≤8，需要先给出这些功能的迁移落点（命簿面板/舆图/人物栏）。
3. **名字/性别**：首局封面收集，写入原字段 `life.gender` / `life.name`，不新增存档字段；留空为「无名」。当前游戏内没有改名入口；如果 lead 希望首局后还能改名，建议另开卡（命簿编辑）。
4. **中途退出**：首局封面一打开就已落 16 岁存档；若玩家在封面直接关页，下次点「继续命途」会走全景页并补问性别（因为 `未定`）。这是旧路径的既有行为，未额外改。

---

## 9. 回滚

- 四个源文件的改动互不依赖数据迁移：回滚 `index.html` / `scenes.html` / `src/main.js` / `src/scenes.js` 到 `2d6f9fc` 即可。
- 首局只写既有的 `gender` / `name` / `OPEN_KEY` / `GUIDE_SEEN_KEY`，不新增存档版本号；已产生的首局存档在老代码下可正常继续。
- 没有改 `scripts/*`、`data_*`、`dist`、`assets`、`public`。

---

## 10. commit

- 分支：`deliver/K-04`
- 基线：`deliver/K-01R` @ `2d6f9fc`
- commit：见 push 后的分支 HEAD（本报告随 commit 一起入库）
