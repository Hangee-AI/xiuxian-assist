# REPORT W8-B5 · 标题页「1.0 正式版」提示

结论：PASS
分支：`deliver/W8-B5`（从 `deliver/W8-B7@8d3e77d` 拉出，基线含 B7）
日期：2026-12-19

## 1. 交付内容

标题页新增一条小公告条（非模态、不挡操作、可关）：
- 文案：「1.0 正式版」+「新结局 / CG / 音乐」；
- 入口：「制作名单」（复用既有 `#menu-credits` 面板）与「更新说明」（展开小面板，列 12 结局 280 世 12/12、755 事件 / 约 38.6 万字 / 开篇 68 / 回响链 72 / 人物 44 / 单世约 129 卡、主题曲/配乐/程序化音效等，全部 R-19-01 口径）；
- 关闭按钮 `×`：收起公告与小面板，并记 `lingxu.notice.v1_0_0=hidden`（界面开关，非存档 key），刷新保持关闭；
- 不新增教程、不弹全屏、不拦截「新开一世 / 继续命途」，首卡流程未改；回滚安全（仅 `index.html` 的静态 DOM/样式/脚本段）。

## 2. 改动文件 / 热文件标注

| 文件 | 是否热文件 | 说明 |
|---|---|---|
| `index.html` | 是（碰了） | 顶部 W8-B5 标注段；`.title-notice/.title-notes` 样式（L65–97）；公告条与更新说明 DOM（L490–512）；关闭/展开/入口脚本（L613–644） |
| `docs/review/w8/B5/probe.mjs` | 否 | 无头 Chrome CDP 验收探针 |
| `docs/review/w8/B5/title-notice-1440.png` | 否 | 1440×900 截图 |
| `docs/review/w8/B5/title-notice-390.png` | 否 | 390×844 截图 |
| `docs/review/w8/B5/probe.json` | 否 | 探针原始结果 |
| `docs/handoff/REPORT_W8-B5.md` | 否 | 本报告 |

未改 `src/scenes.js`、`scenes.html`、`src/life.js`、`scripts/publish.sh`、路由、存档 key、`main.js` 逻辑。

## 3. 验收逐条

| 验收项 | 结果 | 证据 |
|---|---|---|
| 1440×900 截图 | PASS | `docs/review/w8/B5/title-notice-1440.png`（1,509,058 B） |
| 390×844 截图 | PASS | `docs/review/w8/B5/title-notice-390.png`（387,386 B） |
| 公告文案含「1.0 正式版 · 新结局/CG/音乐」 | PASS | 探针断言 `.tn-tag=1.0 正式版`、`.tn-text=新结局 / CG / 音乐` |
| 制作名单 / 更新说明入口 | PASS | 点击「制作名单」打开面板标题「制作名单」；点击「更新说明」展开含 R-19-01 数字的说明 |
| 可选、可关、不挡操作 | PASS | `#notice-close` 后 `hidden=true` 且刷新保持；`#menu-new` 中心点 `elementFromPoint` 命中自身（首卡未被遮挡） |
| 不新增教程 / 不挡首卡 | PASS | 无新增引导步骤；`#menu-new` 可点，未改 `main.js` 首卡流程 |
| 两视口无横向溢出 | PASS | 1440：1440/1440；390：390/390（更新说明展开后同样） |
| 无 JS pageError / 无 4xx | PASS | 两视口 `pageErrors=[]`、`httpErrors=[]` |
| 回滚安全 | PASS | 仅 `index.html` 新增段；删除 `.title-notice/.title-notes` DOM+样式+脚本即复原 |

探针输出（`docs/review/w8/B5/probe.json`）：

```text
PASS 1440 标题页公告条可见 · 1.0 正式版
PASS 1440 公告文案=1.0 正式版 · 新结局/CG/音乐 · 1.0 正式版 | 新结局 / CG / 音乐
PASS 1440 制作名单/更新说明入口 · 制作名单/更新说明
PASS 1440 不挡首卡（新开一世可点） · hitOk=true
PASS 1440 无横向溢出 · 1440/1440
PASS 1440 截图落盘 · 1509058 B
PASS 1440 更新说明可展开且含 R-19-01 口径
PASS 1440 更新说明展开后无横向溢出 · 1440/1440
PASS 1440 制作名单入口可打开面板 · 制作名单
PASS 1440 可关闭且刷新保持关闭 · now=true after=true
PASS 1440 JS pageError = 0
PASS 1440 HTTP 4xx/5xx = 0
PASS 390 标题页公告条可见 · 1.0 正式版
PASS 390 公告文案=1.0 正式版 · 新结局/CG/音乐 · 1.0 正式版 | 新结局 / CG / 音乐
PASS 390 制作名单/更新说明入口 · 制作名单/更新说明
PASS 390 不挡首卡（新开一世可点） · hitOk=true
PASS 390 无横向溢出 · 390/390
PASS 390 截图落盘 · 387386 B
PASS 390 更新说明可展开且含 R-19-01 口径
PASS 390 更新说明展开后无横向溢出 · 390/390
PASS 390 制作名单入口可打开面板 · 制作名单
PASS 390 可关闭且刷新保持关闭 · now=true after=true
PASS 390 JS pageError = 0
PASS 390 HTTP 4xx/5xx = 0

===== 24 PASS / 0 FAIL =====
```

复现命令：

```bash
npx vite build --emptyOutDir false
node docs/review/w8/B5/probe.mjs --out docs/review/w8/B5
```

## 4. 提交与分支

- 实现提交：`6a81b8e5d42099999131aacae8c14ba1ffdc43a9`（`W8-B5: 标题页 1.0 正式版公告条（可关/不挡首卡）+ 证据`）；本报告回填提交为其后一笔文档提交，分支 tip 以 `git ls-remote origin refs/heads/deliver/W8-B5` 为准。
- 推送：`git push -u origin deliver/W8-B5`（未 push main / integration，未 force）。
