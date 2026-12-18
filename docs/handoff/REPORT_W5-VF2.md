# REPORT_W5-VF2 · 修 W5-V 走查 P0-2 与移动端 P1-3 / P1-4

> **碰热文件：是**（`src/life.js`、`scenes.html`；未改 `src/scenes.js`）
> 未碰：序章 / 版本口径（另一张卡）、云游入口与触控（J-01）、`src/data_ledger*.js`。

- 日期：2026-12-18
- 基线：`lingxu/integration` @ `8f0f71f643269f501ea1596ce850d59bf607dc28`
- 交付分支：`deliver/W5-VF2`
- 结论：**PASS**（P0-2 / P1-3 / P1-4 三项已修；验收命令全绿，计数与基线一致）

## 1. 改了什么

| 文件 | 位置 | 改动 |
|---|---|---|
| `src/life.js` | L5474-5520、L5699-5708 | 账本开头排期提前：`due` 从 `22 + seenN*3` 改为 `18 + seenN*3`；在 18 岁立愿之前加「第一笔账」保底槽（只对尚未见过任何 `LEDGER_OPENERS` 的世生效），确保进山门后前三年内必有一次开链机会；第一件（`seenN=0`）保留按场景取 fit，不提前启用 `due+2` 的全地点兜底，保持原有「22 岁丹房开 `lg_med_open` / 林子开 `lg_night_open`」口径 |
| `scenes.html` | L202-208 | 首局 `body.first-run` 下：事件卡打开时露出 `#hud` 的寿元/资源行（隐藏 `#hud-btns`），问名 / 命格 / 测灵根步骤仍保持单一入口 |
| `scenes.html` | L1470-1488 | ≤820px：恢复 `.vc-res` 显示并压成紧凑一行；人物卡 `top` 118→148、人物栏/把手 340→372；事件卡（含首局首卡）打开时顶栏只留年岁/寿元/资源，`z-index:10` 压在卡面上方、卡顶 59px 与顶栏 53px 不重叠 |
| `scenes.html` | L2669-2673、L2713-2719 | 删除 760/820 断点里隐藏 `.vc-res` 的两条规则，保留人物栏下移 |
| `scenes.html` | L3313-3337 | ≤420px 命格三选一：收紧标题/说明/卡片内边距与字号；动作区改为两行（换三张/先不选各半行，确认钮整行），390 一屏内完整可见 |

## 2. P0-2 · 40 世模拟「首笔账出现年龄」改前 / 改后

口径沿用 `REPORT_W5-V.md` V1-06 的 40 世模拟：每世新建档、每年 `spend(1)` 后 `drawEvent`（场景按 9 场景轮转），每个事件选第 1 个可用选项；统计第一张 `LEDGER_OPENERS` 开头卡出现时的 `l.year`（同时给出第一笔真正写入 `l.ledger` 的年份）。脚本放仓库外（`/tmp/sim_ledger_first.mjs`），核心逻辑：

```js
const st = { merit: 0, done: {}, spirit: { element: ELEMS[seed % 5], purity: 60, gradeKey: 'up', traits: [] } };
life.newLife(st);
const l = life.ensure(st);
while (l.year < l.span && !life.isDead(st)) {
  life.spend(st, 1, true); life.takeSpent();
  const card = life.drawEvent(st, SCENES[(n + seed) % SCENES.length]);
  if (card && life.LEDGER_OPENERS.some(o => o.id === card.id) && firstOpen == null) firstOpen = l.year;
  const opt = (card?.opts || []).find(o => !o.cond || o.cond(st));
  if (opt) { life.applyOption(st, opt, card); life.takeSpent(); }
  if ((l.ledger || []).length && firstLedger == null) firstLedger = l.year;
}
```

40 世（seed = `9001 + i*137`，i=0..39）原始输出摘要：

| 指标 | 改前（`8f0f71f`） | 改后（`deliver/W5-VF2`） |
|---|---|---|
| 首笔开链卡 min | 25 | **18** |
| 首笔开链卡 median | 34.5（40 世偶数中位） | **18** |
| 首笔开链卡 p90 | 53 | **18** |
| 首笔开链卡 max | 59 | **18** |
| 落在 16–18 岁 | **0 / 40** | **40 / 40** |
| 首笔写入 `l.ledger` 最早年 | 24 | **18** |

改后 40 世 `firstOpen` 原始序列：`18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18`（min 18 / median 18 / p90 18 / max 18 / ≤18 40/40）。

说明：
- 18 岁是现有内容里最早的开头卡下限（`lg_med_open` / `lg_yazhang_open` / `lg_chatan_open` 均 `ageMin: 18`），未改任何 `data_ledger*.js` 内容。
- 18 岁之前没有任何 `ageMin <= 17` 的开头卡，所以保底槽放在「出身」之后、18 岁立愿之前；`seenN=0` 时按场景取 fit，18 岁场景不匹配任一条时回落到 `open[0]`（`lg_med_open`），不会空转。
- 已见 `lg_med_open` 的开链年从原来的自然首见 22–41 岁前移到 19 岁（`test-first-hour` 自然切片口径，因首年双抽时主线卡跨年），但其第二幕回响在 41 岁陈执事离山后仍会搁账，故 `test-first-hour` 的 Ⅲ-7 WARN 与 88/0/1 计数保持不变。
- 真实首局若在 17 岁主线 `s01_gate` 选「跪下（一年）」，该选项自带 `spend(s,1)` 会把下一次抽卡推到 19 岁；这是该选项的跨年口径，不跨年路径 18 岁即可见（见截图 `vf2-03-ledger-first-opener-*`）。

## 3. P1-3 · 390 命格三选一一屏完成

实测（headless Chrome 157，390×844，`is_mobile + has_touch`）：

| 项 | 改前（W5-V 报告） | 改后（实测） |
|---|---|---|
| `.fp-wrap` `clientHeight / scrollHeight` | 852 / 958（需下滑 106px） | **618 / 618（无滚动）** |
| 确认钮 `就定这个命格` 位置 | top 931 / bottom 975（首屏不可见） | **bottom 723（≤844 首屏可见，余量 121px）** |
| 三张命格卡 | 可滚到底 | 全部在视口内 |
| 1440×900 对照 | 一屏 | `.fp-wrap` 450/450，确认钮 bottom 659 |

改动：≤420px 收紧 `.fp-head` / `.fp-title` / `.fp-sub`（两行截断）/ 卡片 padding 与行高；动作区从 3 个整行按钮改为「换三张 / 先不选」并排半行 +「就定这个命格」整行，确认钮始终在首屏。

## 4. P1-4 · 首卡 / 390 资源条可见

实测（DOM 可见性与几何，非仅改 CSS 规则）：

| 场景 | 视口 | `#hud` 底 | 资源条内容 | 卡面/人物卡位置 | 横向溢出 |
|---|---|---|---|---|---|
| 首局第一张卡（出身） | 1440×900 | 64px | `灵石 8 丹药 0 护身符 0 草药 3 信物 0 材料 0` | 卡 top 92（不重叠） | 无 |
| 首局第一张卡（出身） | 390×844 | 53px | `灵石 8 丹药 0 护身符 0 草药 3 信物 0 材料 0` | 卡 top 59（不重叠） | 无（`scrollW==innerW==390`） |
| 普通事件卡 `a2e9_page_37` | 390×844 | 53px（紧凑顶栏） | 同 6 项（含灵石；寿元在 `#hud-line`） | 卡 top 59（不重叠） | 无 |
| 纯场景（收掉面板） | 390×844 | 146px（完整 HUD） | 资源条 y 118–138，`display:flex` | 人物卡 top 148、把手 top 372 | 无 |
| 纯场景（收掉面板） | 1440×900 | 137px | 资源条 y 94–117 | 人物卡 top 62、把手 top 200 | 无 |

同时 `#hud-line` 保留 `年 16 · 寿元剩 64 · 道行 0 · 练气 · 灵石 8`，因此首卡与 390 全场景都能同时看到**寿元**与**灵石**（及完整 6 项资源条）。

## 5. 验收命令与原始输出

在 `/workspace/repo`（`deliver/W5-VF2`，Node v22.23.4）执行：

```text
$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/test-first-hour.mjs
================ 汇总 ================
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠

$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 第三环到齐
...
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node --check src/life.js && node --check src/scenes.js
（无输出，退出码 0）
```

## 6. 截图（各 6 张，已校验像素尺寸）

目录：`docs/review/W5-VF2/shots/`（均为真实 Chrome 渲染 + 真实 DOM 点击；`scenes.html` 由 `esbuild` 打包 `src/scenes.js` + `scenes.html`，本地静态服务 `127.0.0.1:5314`；`?first=1` 走真实首局流程；账本 opener 两张截图在首局出身落定后把 `life.year` 置为 18 再走真实 `drawEvent` / `showEventCard`，属已标注的状态注入）。

| 文件 | 尺寸 | 内容 |
|---|---|---|
| `vf2-01-fate-pick-1440.png` / `vf2-01-fate-pick-390.png` | 1440×900 / 390×844 | 命格三选一；390 确认钮 bottom 723 |
| `vf2-02-first-card-hud-1440.png` / `vf2-02-first-card-hud-390.png` | 1440×900 / 390×844 | 首局第一张卡 + HUD 寿元/资源条 |
| `vf2-03-ledger-first-opener-1440.png` / `vf2-03-ledger-first-opener-390.png` | 1440×900 / 390×844 | 18 岁首笔账 `lg_med_open`「炉边那碗药」 |
| `vf2-04-ledger-panel-1440.png` / `vf2-04-ledger-panel-390.png` | 1440×900 / 390×844 | 选第 1 项后因果面板挂上 `lg_med_chen`（18 岁，due 26） |
| `vf2-05-scene-hud-1440.png` / `vf2-05-scene-hud-390.png` | 1440×900 / 390×844 | 纯场景完整 HUD：资源条 + 人物卡不重叠 |
| `vf2-06-normal-card-hud-1440.png` / `vf2-06-normal-card-hud-390.png` | 1440×900 / 390×844 | 普通事件卡 `第三十七页`，390 紧凑顶栏资源条在卡面上方 |

## 7. 未做 / 限制

- 未改序章、版本号、云游入口/触控（按卡片要求）。
- 未改 `src/data_ledger*.js` 内容；未新增/删除账本开头卡。
- 未跑 `vite`/`build-*`/`release-check`/`publish.sh`/部署；本地只做 `esbuild` 打包 `scenes.js` + 静态服务用于截图与 DOM 实测。
- 截图里的 1440×900 / 390×844 用 `device_scale_factor=1`；其它高度（如 375×667）未另测，移动端 CSS 仍走同一 `≤820 / ≤420` 断点。
- 未验证真实移动端浏览器字体回退差异（与 W5-V 同一环境口径：Linux headless Chrome）。

## 8. 交付记录

- 分支：`deliver/W5-VF2`（基于 `lingxu/integration` @ `8f0f71f643269f501ea1596ce850d59bf607dc28`）
- 本地 `git rev-parse HEAD`（源码 + 报告 + 12 张截图提交）：`21bccfc69ab4fee99d32cf88b64cc7be6030b1af`
- `git ls-remote origin refs/heads/deliver/W5-VF2` 原始输出（push 后核对）：

```text
21bccfc69ab4fee99d32cf88b64cc7be6030b1af	refs/heads/deliver/W5-VF2
```

- remote URL 已核对为 `https://github.com/Hangee-AI/xiuxian-assist.git`（无 token）；token 仅走临时 `GIT_ASKPASS`，未落盘、未进报告/日志。
- 说明：上表为「源码 + 报告 + 截图」提交 `21bccfc` 的推送核对；之后仅回填本节交付记录形成一次 docs 提交，源码与截图内容不变。
