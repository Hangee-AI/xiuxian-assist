# REPORT W8-B7 · 终章致谢卡 /「谢谢你玩到这里」

结论：PASS
分支：`deliver/W8-B7`（从 `origin/main@5908541` 拉出）
日期：2026-12-19

## 1. 交付内容

大限 / 离山结算页尾部新增致谢段 `endingThanksHtml()`：
- 文案：「谢谢你玩到这里」+ 一段收尾文字；
- 制作名单入口：`<details>` 折叠展示制作分工（内容 / 程序 / 美术 / 音频 / 测试）、AI 辅助美术声明（AI 生成 + 人工筛选修整）、程序化音效、字体与组件许可、版本号（读 `LEGAL_CONFIG.version`）；
- 一句宣传语：「把这一世讲给朋友听，就是最好的谢礼。」；
- 可跳过：`#thanks-skip` 按钮点击后 `hidden` 收起，不挡「重入轮回」等既有按钮；零新机制、不写新存档 key、不改结局判定 / 路由 / 存档 key。

对外数字只用 R-19-01（755 事件 / 约 38.6 万字 / 开篇 68 / 回响链 72 / 人物 44 / 单世 129 卡）。

## 2. 改动文件 / 热文件标注

| 文件 | 是否热文件 | 说明 |
|---|---|---|
| `src/scenes.js` | 是（碰了） | 顶部 W8-B7 标注段；新增 `endingThanksHtml()` / `bindEndingThanks()`（约 L651–684）；`showDeparture()`、`showDeath()` 各插入 `${endingThanksHtml()}` 与 `bindEndingThanks()`（约 L9544、L9823） |
| `scenes.html` | 是（碰了） | 顶部 W8-B7 标注段；新增 `.end-thanks` 样式段（约 L4683–4719），未改其余样式 |
| `docs/review/w8/B7/probe.mjs` | 否 | 无头 Chrome CDP 验收探针 |
| `docs/review/w8/B7/ending-thanks-1440.png` | 否 | 1440×900 截图 |
| `docs/review/w8/B7/ending-thanks-390.png` | 否 | 390×844 截图 |
| `docs/review/w8/B7/probe.json` | 否 | 探针原始结果 |
| `docs/handoff/REPORT_W8-B7.md` | 否 | 本报告 |

未改 `src/life.js`、`index.html`、`scripts/publish.sh`、路由、存档 key、数值公式。

## 3. 门禁与验收逐条

| 验收项 | 结果 | 证据 |
|---|---|---|
| 大限 / 结局结算后出现致谢段 | PASS | 探针 1440/390 均命中 `#ending-thanks`，标题「谢谢你玩到这里」 |
| 文字 + 制作名单入口 + 宣传语 | PASS | 探针断言 `thanks-credits summary` 含「制作名单」、`.et-tagline` 含「讲给朋友听」 |
| 零新机制、可跳过 | PASS | 点击 `#thanks-skip` 后 `hidden=true`；`#reborn` 仍在，不挡重入轮回 |
| 回滚安全 | PASS | 仅呈现层函数 + 两处调用 + 样式；删之即恢复（见 W8-B7 标注段） |
| 截图 | PASS | `docs/review/w8/B7/ending-thanks-1440.png`（522,992 B）、`ending-thanks-390.png`（196,679 B） |
| 回归 `test-endings` | PASS | `node scripts/test-endings.mjs` → `===== 107 PASS / 0 FAIL =====`（exit 0） |
| 无横向溢出 / JS 无报错 / 关键路径无 4xx | PASS | 探针 1440、390：`scrollW<=innerW`、`pageErrors=[]`、`httpErrors=[]` |

探针输出（`docs/review/w8/B7/probe.json`）：

```text
PASS 1440 致谢段出现在大限结算页 · title=谢谢你玩到这里
PASS 1440 标题/宣传语/制作名单入口/跳过齐全
PASS 1440 无横向溢出 · 1440/1440
PASS 1440 截图已落盘 · 522992 B
PASS 1440 可跳过且不挡重入轮回 · {"hidden":true,"skip":"跳过致谢","reborn":true}
PASS 1440 JS pageError = 0
PASS 1440 关键路径 HTTP 4xx/5xx = 0
PASS 390 致谢段出现在大限结算页 · title=谢谢你玩到这里
PASS 390 标题/宣传语/制作名单入口/跳过齐全
PASS 390 无横向溢出 · 390/390
PASS 390 截图已落盘 · 196679 B
PASS 390 可跳过且不挡重入轮回 · {"hidden":true,"skip":"跳过致谢","reborn":true}
PASS 390 JS pageError = 0
PASS 390 关键路径 HTTP 4xx/5xx = 0

===== 14 PASS / 0 FAIL =====
```

复现命令：

```bash
node --check src/scenes.js
node scripts/test-endings.mjs
node scripts/build-viewer-test.mjs   # 产出 dist/scenes.js + dist/scenes.html
node docs/review/w8/B7/probe.mjs --out docs/review/w8/B7
```

## 4. 提交与分支

- 实现提交：`1b7ecdcfca9ab9aa3319e7debd85e28cb6a1d73f`（`W8-B7: 终章致谢卡「谢谢你玩到这里」+ 可跳过 + 证据`）；本报告回填提交为其后一笔文档提交，分支 tip 以 `git ls-remote origin refs/heads/deliver/W8-B7` 为准。
- 推送：`git push -u origin deliver/W8-B7`（未 push main / integration，未 force）。
