# REPORT_G-11 · 五幕目标（灵墟 W5 第 1 批）

> **碰热文件**：`src/life.js` / `src/scenes.js` / `scenes.html`
> 结论：**PASS**（分支 `deliver/G-11` 已推远端，见文末 `ls-remote`）

## 改了什么

| 文件 | 行数 | 改动 |
|---|---:|---|
| `src/act_goals.js`（新增） | +311 | 五幕定义、既有字段推导、进度/差额/奖励、顺序结算、一次性字卡队列 |
| `src/life.js` | +2 | 引入并导出 `ACT_GOALS / actGoalInfo / actGoalsTick / actCardFor / markActCardShown` |
| `src/scenes.js` | +109 / −1 | `syncHud` 结算五幕目标；目标条显隐与窄屏定位；达成字卡浮层；`closePanel`/面板观察器/`renderScene` 同步；`window.__scene.goals / tickGoals / goalCard` 调试口 |
| `scenes.html` | +72 | 舆图与事件页的「本世目标」常驻条、达成字卡浮层 DOM + CSS（含 390 窄屏） |
| `scripts/test-goals.mjs`（新增） | +297 | 五幕结构 / 条件推导 / 一次性奖励与字卡 / 40 世引导式模拟验收 |
| `docs/review/G-11/*.png` | 10 张 | 1440 / 390 各 5 张（未达成 / 达成字卡 / 切换幕 / 事件页未达成 / 事件页切幕后） |

五幕条件全部用既有字段推导，**没有新增人物 / 物品 / 系统字段**；「已结算 / 字卡已看」只往既有 `l.seen` 记键，奖励只走既有入口（道行、灵石、悟、寿元）：

| 幕 | 名称 | 钩子 | 可验证条件 | 进度（x/y） | 达成给什么 |
|---|---|---|---|---|---|
| 第一幕 | 山门 | 境 | 踏入筑基（`realmIndex ≥ 1`） | 道行 x/80 | 寿元 +3 · 道行 +12 |
| 第二幕 | 内门 | 人情 | 一位在册人物亲疏到 60（交心） | 最高亲疏 x/60 | 道行 +12 · 悟 +1 |
| 第三幕 | 山底 | 账 | 了结 2 笔因果账（`ledgerDone`） | 已了账 x/2 | 灵石 +15 · 道行 +15 |
| 第四幕 | 井口 | 图鉴 | 命簿「奇遇图鉴」记满 20 张（`l.seen` ∩ `EVENTS`） | 奇遇 x/20 | 悟 +1 · 灵石 +12 |
| 第五幕 | 台上 | 结局线 | 后山问话里写下 `resolve`（上/退/换/封） | 真相 x/1 | 寿元 +4 · 道行 +20 |

文风按「具体物、动作、价钱」写：达成字卡如第一幕「你在洞府里关到第十五天早上，膝上那口气终于沉进丹田。执事房把名册翻到新的一页……」（详见截图）。

## 玩家可见（对应 DISPATCH_W5 §2 · G-11 / V2 目标感）

- **舆图常驻条**：打开舆图就能看到「本世目标 · 第N幕 · 幕名」、`x/y`、还差什么（具体到数字或人）、达成奖励；随结算即时切幕。
- **事件页常驻条**：任意事件卡/事件结果/年牌面板打开时，目标条固定在顶部，不挡卡面。
- **达成**：条件一满足就记账、发奖、落一行日志，弹出一次性**达成字卡**（幕名 / 标题 / 正文 / 奖励）并弹 toast；点「收下」或按回车/空格/Esc 收起，下一幕目标条随即接上。
- **切幕**：同一拍可顺序补齐多幕（不越级），字卡逐张翻；看完即切到下一幕。
- **窄屏**：390 下目标条自动贴在舆图底栏上方（实测不遮底栏、无横向滚动 `scrollWidth - innerWidth = 0`）。

## 验收命令与原始输出摘要

```text
$ node scripts/validate-content.mjs
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================

$ node scripts/test-first-hour.mjs
================ 汇总 ================
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
EXIT=0 · FAIL 计数 0
... OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node --check src/act_goals.js && node --check src/life.js && node --check src/scenes.js && node --check scripts/test-goals.mjs
CHECK_OK
```

`test-goals.mjs`（新增，`PASS 41 · FAIL 0`）40 世引导式模拟（每世按目标条行动：去攒道行/破境、访友、了账、看奇遇、推主线）分布：

```text
分布（每世走到第几幕）：
  第1幕：0 世
  第2幕：0 世
  第3幕：0 世
  第4幕：0 世
  第5幕：40 世
  未过第一幕：0 世
  第1幕达成：40/40 世 · 最早 37 岁 · 中位 41 岁 · 最晚 73 岁
  第2幕达成：40/40 世 · 最早 41 岁 · 中位 75 岁 · 最晚 110 岁
  第3幕达成：40/40 世 · 最早 52 岁 · 中位 75 岁 · 最晚 110 岁
  第4幕达成：40/40 世 · 最早 58 岁 · 中位 77 岁 · 最晚 110 岁
  第5幕达成：40/40 世 · 最早 66 岁 · 中位 83 岁 · 最晚 110 岁
PASS Ⅲ-1 40 世里五幕全部可达
PASS Ⅲ-2 40 世全部走到第五幕
PASS Ⅲ-3 每世五张达成字卡都发全 · min=5
PASS Ⅲ-4 没有「永远差一格」：每世各幕进度都到满值

================ 汇总 ================
PASS 41 · FAIL 0
```

（逐世明细在 `node scripts/test-goals.mjs` 输出里，每行给 `1@岁 2@岁 3@岁 4@岁 5@岁` 与奇遇/账/亲疏；40 世全部 5/5、无卡死。）

## 截图（1440 / 390 各 5 张）

`docs/review/G-11/`：

- `1440-01-map-unmet.png` / `390-01-map-unmet.png`：舆图未达成（第一幕 32/80，还差 48 道行，达成寿元+3·道行+12）
- `1440-02-done-card.png` / `390-02-done-card.png`：第一幕达成字卡（门里换了一块匾）
- `1440-03-switched.png` / `390-03-switched.png`：点「收下」后切到第二幕 · 内门（陈执事 34/60，还差 26 点）
- `1440-04-event-unmet.png` / `390-04-event-unmet.png`：事件页常驻目标条（未达成）
- `1440-05-event-switched.png` / `390-05-event-switched.png`：事件页常驻目标条（切幕后）

截图用本地静态服务加载 `scenes.html` + `src/scenes.js` + `public/assets`（clone 缺素材按 §1.2 属预期，未改仓库构建产物），1440×900 / 390×844；10 张均实测 `document.documentElement.scrollWidth - window.innerWidth === 0`。

## 未做 / 限制

- 没有改动 `src/life.js` 的既有抽卡 / 章节 / 结局判定；目标结算由 `scenes.js` 的 `syncHud` 调 `life.actGoalsTick`，纯 life 旧测试口径不受影响。
- 40 世模拟是「按目标条行动」的引导式模拟（用来验证五幕不是永久差一格），不是无策略随机切片；`sim-events` / `test-first-hour` 的自然切片口径保持原样。
- 未跑 `build-*` / `vite` / `release-check` / `publish.sh`，未部署；只推了 `deliver/G-11` 分支。
- `window.__scene` 新增只读调试口 `goals / tickGoals / goalCard`，供走查与截图脚本使用。

## 交付与远端证据

- 分支：`deliver/G-11`（基线 `lingxu/integration` @ `8f0f71f`）
- 代码/截图提交：`e365ee28a214380d4d5827a0322df98732f8e897`

```text
$ git rev-parse HEAD
e365ee28a214380d4d5827a0322df98732f8e897

$ git ls-remote origin refs/heads/deliver/G-11
e365ee28a214380d4d5827a0322df98732f8e897	refs/heads/deliver/G-11
```

（本 `REPORT_G-11.md` 为随后单独一笔 docs 提交；分支最终 HEAD 以 `git ls-remote origin refs/heads/deliver/G-11` 为准。）
