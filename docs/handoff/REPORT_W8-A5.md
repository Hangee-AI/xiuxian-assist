# REPORT W8-A5 · 1.0 QA 回归矩阵

结论：PASS
分支：`deliver/W8-A5`（从 `deliver/W8-A3@107782c` 拉出）
日期：2026-12-19

## 1. 交付内容

- 新增三视口（1920×1080 / 1440×900 / 390×844，390 开触屏模拟）QA 探针 `docs/review/w8/qa/qa-probe.mjs`，覆盖：
  - 标题页：页脚 v1.0.0、公告条、无溢出、无 404、无 JS pageError、音乐/音效 API（`__lxAudioDebug` + `__lingxuTitleTheme` 实际 loaded/started/running）、390 触屏 tap 打开「制作名单」面板；
  - 主游戏：首屏可操作（13 个 scene spots）、无溢出、图鉴面板、成就面板、场景墨迹过场（三视口均 760ms ≤1.2s）、404=0、JS 无报错；
  - 后山秘境（`shijing.html` 可开 + `__shijing.scene()=back`）、云游（`yujian.html?lite=1`）、风回原 2D（`petal2d.html`）、剑狱（`dungeon.html?test=1`）：可开 + canvas/钩子就绪 + 无溢出 + 404=0 + 无 JS pageError；
  - 静态素材：结局 CG（webp）、主题曲/BGM（5 首）、音效（bell/click）存在且非空。
- 复跑既有回归：`test-first-card`（10/0，两视口 19.5s）、`test-title-page`（31/0）、`test-w7-b5`（25/0）、`test-codex`（80/0）、`test-shijing`（125/0）、`test-yujian`（39/0）、`test-endings`（107/0）、`test-first-hour`（88/0/1 既有 WARN）、`test-fates`（87/0）、`test-ledger`（222/0）、`test-save`（29/0）。
- 回归矩阵表：`docs/review/w8/qa/MATRIX.md`；原始日志与探针 JSON 在 `docs/review/w8/qa/logs/`、`qa-probe.json`。
- 结论：阻断 / 高优缺陷 **0**。

## 2. 改动文件 / 热文件标注

| 文件 | 是否热文件 | 说明 |
|---|---|---|
| `docs/review/w8/qa/MATRIX.md` | 否 | 回归矩阵表 |
| `docs/review/w8/qa/qa-probe.mjs` | 否 | 三视口浏览器 QA 探针 |
| `docs/review/w8/qa/qa-probe.json` | 否 | 探针原始 JSON（97 PASS / 0 FAIL） |
| `docs/review/w8/qa/logs/**` | 否 | 全部测试原始输出 |
| `docs/handoff/REPORT_W8-A5.md` | 否 | 本报告 |

未改任何源码/热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）。

## 3. 验收逐条

| 验收项 | 结果 | 证据 |
|---|---|---|
| 首卡 ≤30s（两视口） | PASS | `test-first-card` 10/0；1440 = 19.5s、390 = 19.5s（`logs/test-first-card.log`） |
| 404 = 0 | PASS | QA 探针三视口所有页面 `httpErrors=[]`（`qa-probe.json`）；标题页测试 31/0 |
| 过场 | PASS | `test-w7-b5` 25/0（含可跳过/轻量/减少动效）；QA 探针三视口场景过场 760ms |
| 音乐 / 音效 | PASS | 探针：`sfx('click')` 可调，主题曲 `loaded:true, started:true, duration:72, contextState:running`；素材文件检查 9 项 |
| 高光 CG | PASS | 结局 CG webp 存在且非空；`test-codex` 80/0；`test-endings` 107/0 |
| 图鉴 | PASS | 三视口打开「百册 · 跨世图鉴」面板；`test-codex` 80/0 |
| 成就 | PASS | 三视口打开「成就已达成 0/60」面板；`test-codex` 覆盖成就 |
| 后山五景 | PASS | `shijing.html` 可开 + `test-shijing` 125/0 |
| 云游 | PASS | `yujian.html` 可开 + `test-yujian` 39/0 |
| 风回原 | PASS | `petal2d.html` 可开、canvas 就绪、404=0 |
| 剑狱 | PASS | `dungeon.html?test=1` 可开、canvas + `__lxTest` 就绪、404=0 |
| 触屏 | PASS | 390 触屏 `dispatchTouchEvent` 点开制作名单（目标高 44px）；`test-first-card` 390 PASS |
| 三视口无横向溢出 | PASS | 1920/1440/390 全部 `scrollW<=innerW` |
| 矩阵表放 `docs/review/w8/qa/` | PASS | `docs/review/w8/qa/MATRIX.md` |
| 全部 PASS、阻断/高优缺陷 0 | PASS | QA 探针 97/0；全部既有回归 exit 0；缺陷 0 |

关键输出：

```text
qa-probe: ===== 97 PASS / 0 FAIL =====
test-first-card: PASS 10 · FAIL 0（1440x900=19.5s / 390x844=19.5s）
test-title-page: pass=31 fail=0
test-w7-b5: SUMMARY viewport=1440x900 pass=25 fail=0
test-codex 80/0 · test-shijing 125/0 · test-yujian 39/0 · test-endings 107/0
test-first-hour 88/0/1(WARN 既有) · test-fates 87/0 · test-ledger 222/0 · test-save 29/0
```

备注（环境冷启抖动，非缺陷）：`test-w7-b5` 首次冷启在本机 631 MB `dist`（仓库 `public/` 含 3D 大素材）上出现过 1 次过场计时超时（real 6182/6717ms，状态 `duration=760, done=true`，无头 Chrome 冷启主线程冻结）；复跑 25/0 PASS，QA 探针三视口过场均 760ms。lead 工作区 27.8 MB slim dist 无此体量；不记阻断，已如实记录。

复现命令：

```bash
# 当前 1.0.0 dist 就绪后
node docs/review/w8/qa/qa-probe.mjs --out docs/review/w8/qa
node scripts/test-first-card.mjs
node scripts/test-title-page.mjs
node scripts/test-w7-b5.mjs
for t in test-codex test-shijing test-yujian test-endings test-first-hour test-fates test-ledger test-save; do node scripts/$t.mjs; done
```

## 4. 提交与分支

- 实现提交：`113be843977cc8f801f880114ac67a840848a691`（`W8-A5: 1.0 QA 回归矩阵（三视口 97/0 + 全量回归）+ 证据`）；本报告回填提交为其后一笔文档提交，分支 tip 以 `git ls-remote origin refs/heads/deliver/W8-A5` 为准。
- 推送：`git push -u origin deliver/W8-A5`（未 push main / integration，未 force）。
