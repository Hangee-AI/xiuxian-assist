# REPORT_I-01 · UI 升级 II（W5 第 1 批）

**碰热文件**：`scenes.html`、`src/scenes.js`、`src/style.css`（只动样式与舆图一处热点纵坐标；`src/life.js`、事件/账本数据、判定逻辑一行未动）

- 结论：**PASS**
- 交付分支：`deliver/I-01`（基线 `lingxu/integration` @ `8f0f71f`）
- 实现提交：`19dcf4d3f32fcdd631d6851b0075fbdf7141d0c2`
- 验收口径：用户指令 + `docs/handoff/DISPATCH_W5_VISIBLE.md` §0/§1/§2 / I-01 卡（本卡范围按用户指令收束为：标题页、舆图、事件卡；1440×900 与 390×844 各前后对比共 12 张）

---

## 1. 改了什么（文件 + 行数）

| 文件 | 改动 | 说明 |
|---|---|---|
| `src/style.css` | +360 行 | 新增共享设计 token（字号/圆角/阴影/状态色）；标题页重做视觉层级（牌位容器、主按钮 `启航` 实心金、次级入口 3×2 44px 网格、命簿卡、页脚；390 窄屏重排）；命簿/事件卡共享段同步；高对比度覆盖 |
| `scenes.html` | +471 行 | 同一套 token；事件卡（宽度 620、正文 18px/1.85、窄屏 17px/1.9、行宽 ≤36em、选项 ≥50/52px、结果条/提示行统一）；舆图（HUD 胶囊与 44px 按钮、木牌改深墨玻璃牌 + 44px、底栏/行动组/「去」按钮 44px、390 下 4 列行动组 + 12 块木牌重新排 6 行无遮挡）；高对比度覆盖 |
| `src/scenes.js` | 1 行 | 舆图 `渡劫台` 热点 `y: 13 → 18`，避开重做后的 HUD；不涉及任何玩法逻辑 |

没有改：`src/life.js`、`src/data_*`、`src/main.js`、`index.html`、判定/存档/事件抽取逻辑。

视觉体系：
- 字号阶梯：`--lx-fs-xs 12 / sm 13.5 / md 16 / lg 20 / xl 28`
- 圆角阶梯：`--lx-r-sm 4 / md 8 / lg 14 / pill 999`
- 阴影阶梯：`--lx-shadow-1 / --lx-shadow-2`
- 状态色：`--lx-gold / --lx-gold-hi / --lx-gold-dim / --lx-jade / --lx-red / --lx-amber / --lx-ink / --lx-ink-soft / --lx-ink-faint / --lx-line / --lx-line-strong`

---

## 2. 玩家可见（对应 §2 V1/V2）

- **V1-1 标题**：左侧牌位改成一张完整墨玻璃卡片（统一 14px 圆角 + 阴影），标题 72→78px，`启航` 变成整块实心金主按钮（高 64px），`继续命途` 降为次级描边卡；六个入口从一行小字改成 3×2 的 44px 按钮网格；命簿提示卡加标签与朱红边。「打开 5 分钟」第一眼层级明显拉开。
- **V1-3 第一张事件卡**：卡面从 0 圆角 560 宽改为 14px 圆角 620 宽纸面；标题 28→30px（窄屏 23px），正文 18px/1.7 → 18px/1.85（390 下 17px/1.9），行宽封顶 36em；选项 16px、最小高 50px（窄屏 52px），序号做成圆形键帽；结果条、代价 chip、提示行统一 13px 起（窄屏正文/结果/提示均 ≥13px），长卡正文可滚动、选项钉在底部。
- **V1-4 / 舆图**：12 个地点从棕色小木牌改为统一的深墨玻璃牌（44px 高、14px 字；390 下 12.5px），当前所在地金边高亮；右上 HUD 改为胶囊条 + 44px 按钮；底栏状态卡与六行动组统一成同一套圆角/描边/阴影，390 下行动组 4 列排布，12 块木牌 6 行全部露出且不被人物卡/底栏遮挡（修复了原先「符山/阵眼」被底栏盖住的可见问题）；「去」按钮 40→44px。
- **状态色统一**：大限警告/危急、当前地点、彩蛋点、可破境、推荐行动、结果条等全部走同一套金/玉/朱/琥珀 token。
- **无障碍保持**：高对比度下黑底亮字亮描边（含新增组件）；减少动效下热点/卡片直接可见；字号三档下事件正文随 `--fs-k` 缩放（特大档 390 下正文 22.44px）。

---

## 3. 验收命令与原始输出摘要

均在本仓库基线上实际运行（Node v22.23.4）：

```text
$ node --check src/scenes.js
node --check scenes.js OK

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。

$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 第三环到齐
OK 了了就消失
回山双消费 → {"first":true,"second":false,"runs":1,"added":2,"swordLines":1,"echoes":1}
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
```

完整原始日志：`deliver/I-01/logs/log_validate.txt`、`log_first_hour.txt`、`log_endings.txt`、`log_save.txt`、`log_chain.txt`。

### 界面量测（Playwright + Chromium，本地静态服务，仓库源码直出）

- 横向溢出（`scrollWidth <= innerWidth + 1`）：`title/map/event` × `375 / 390 / 750 / 768 / 820 / 1100 / 1440` 全部通过（无一项 FAIL）。
- 390×844 关键操作可点高度：标题菜单/次级入口/提示按钮、舆图热点、HUD 按钮、底栏「去」/行动按钮/入门、事件卡选项全部 **≥44px**（修复前 HUD 40、去 40、入门 40；修复后 HUD 57×44、去 44×44、入门 374×44）。
- 390 舆图遮挡检查：12 块木牌与 `#vitalcard / #hud-line / #hud-btns / #map-dock` 碰撞数 **0**；12 块全部在视口内。
- 事件卡（390）：正文 `font-size 17px / line-height 32.3px`，卡宽 370，选项高 52–75px，提示/结果/代价 13px。
- 标题（1440）：标题 72→78px；主菜单 330 宽 → 484 宽；`启航` 58→64px 高。
- 无障碍状态（`lingxu.settings.v1 = {textScale:'xlarge', highContrast:true, reduceMotion:true}`）：375/390/1440 均无横向溢出，热点可见；事件正文 23.76px（1440）/22.44px（390）。

量测脚本与 JSON：`deliver/I-01/verify-ui.py`、`deliver/I-01/ui-verify.json`、`deliver/I-01/metrics-before.json`。

---

## 4. 截图（12 张前后对比 + 无障碍抽查）

`docs/review/W5/ui/`（同时镜像到 `deliver/I-01/shots/`）：

| 画面 | 1440×900 | 390×844 |
|---|---|---|
| 标题 before | `before-title-1440x900.png` | `before-title-390x844.png` |
| 标题 after | `after-title-1440x900.png` | `after-title-390x844.png` |
| 舆图 before | `before-map-1440x900.png` | `before-map-390x844.png` |
| 舆图 after | `after-map-1440x900.png` | `after-map-390x844.png` |
| 事件卡 before | `before-event-1440x900.png` | `before-event-390x844.png` |
| 事件卡 after | `after-event-1440x900.png` | `after-event-390x844.png` |

事件卡样本为真实事件 `lg_med_open`（357 字长正文 + 代价选项），用于验证行宽/行距/滚动。截图由本地静态服务 + Chromium 实际渲染，未修图、未合成。

---

## 5. 未做 / 限制

- 本卡按用户指令聚焦**标题页 / 舆图 / 事件卡**三类高频界面；原 I-01 卡里的身份页、命簿/人物/设置/成就面板未在本轮重做（留待后续批次）。
- 未录 60–90 秒实机视频（本轮验收只要求前后对比截图）；未跑 `vite`/`build-*`/`release-check`（clone 无 `node_modules`，按分工由 lead 完整工作区做构建与线上复验）。
- 仓库没有 `scripts/test-a18.mjs`；无障碍用上述浏览器断言（字号三档/高对比/减少动效/390 触控与溢出）代替并留证。
- clone 缺部分美术资源产生的 404 与本次改动无关（背景/场景主图均正常加载）；正式发布素材由 lead 完整工作区打包。

---

## 6. 远端证据

```text
$ git rev-parse HEAD
19dcf4d3f32fcdd631d6851b0075fbdf7141d0c2

$ git ls-remote origin refs/heads/deliver/I-01
19dcf4d3f32fcdd631d6851b0075fbdf7141d0c2	refs/heads/deliver/I-01
```

推送输出：`* [new branch] deliver/I-01 -> deliver/I-01`（退出码 0）。token 仅经临时 `GIT_ASKPASS` + 环境变量使用，未落盘、未写入 remote URL / 报告 / 日志。以上为功能提交的 `ls-remote`；本报告的回填提交追加在其后，最终远端 HEAD 以 `git ls-remote` 复核为准。
