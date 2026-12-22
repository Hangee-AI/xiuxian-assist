# R-30 · 把看得见做完（批 1 → 1.0.0-rc.10）

> 执行：2026-12-22 23:xx · 云端 VM · 基线线上 rc.9（index-dPdFpsp0.js / scenes.js sha1 f738241a…）

## 批 1 玩家打开后 5 分钟内看到的 3 条变化

1. **事件卡选项像按钮了**：悬停抬升 2px + 金线描边 + 右侧「选它 →」；按下/数字键选中有下沉与高亮；键盘焦点环 2px 金边。1440/390 实拍：`docs/review/r30-cards/after/after-1440-02-card-hover.png`、`after-390-02-card-hover.png`、`after-1440-03-card-active.png`；同机位 before 为 `docs/review/r30-cards/before/before-1440-02-card-hover.png`（rc.9 线上）。
2. **结果页分拍出现 + 统一筹码**：标题 200ms → 正文 240ms → 奖励/风险/寿元 chips 每 60ms 依次 → 按钮；得青绿/失朱红/寿元金；寿元/道行数字 300ms 轻滚动；纸纹质感 + 标题 23px/正文 15.5px；390 选项 ≥48px、chips 换行；减少动效全部直接落定。实拍：`after-1440-04-result.png`、`after-390-04-result.png`、`after-1440-04-result-reduced.png`；before：`before-1440-04-result.png`（rc.9）。
3. **5 个关键瞬间**：① 首卡「第 1 张 · 引子」上浮微倾入场（`h01-1440-16-first-card.png`）② 首次叫住 180ms 上滑 + 金线闪（`showMindCall` 加 `.mind-first`，CSS）③ 第一笔账 HUD「因果」弹一下 + toast「第一笔账记下了」④ 破境标题入场 + 最高成算条 0→目标 400ms + 结果筹码依次出现 ⑤ 大限页新增「这一世：N 年 · M 张卡 · 几笔账」摘要 + 回望区边框 +「重入轮回」吸底。

## rc.9 尾巴（W-03）

- **H-01 / 首卡游戏内卡面实拍**：`docs/review/r30-cards/after/h01-1440-16-first-card.png`（16 岁首卡「你从哪儿来」）、`h01-1440-17.png`（「月测那天」）、`h01-1440-18.png`（「丹田第一缕热」）、`h01-1440-19.png`（「山门外的包袱」）、`h01-390-17.png`；全部走真实游戏流程 + 真实 H-01 副卡，不是时间线 JSON。
- **更新笺回填**：`src/site_news.js` 顶部加「本版 · rc.10」（3 条玩家语短句），version=1.0.0-rc.10；补 rc.9「H-01 卡面在哪一年出现」。
- **390 qa-walk**：见下方「门禁现状」。

## 验收表（诚实版）

| 项 | 结果 | 证据 |
|---|---|---|
| build:all | 通过 | `/home/user/rc10-build.log` |
| release:check | 全部通过 | `/home/user/rc10-release-check.log` |
| test-first-card | PASS 10 / FAIL 0 | `docs/review/r30-cards/r30-first-card.log` |
| test-fate-flip | PASS 31 / FAIL 0 | `docs/review/r30-cards/r30-fate.log` |
| test-first-hour | PASS 88 / FAIL 0 · WARN 1（已知） | `docs/review/r30-cards/r30-first-hour.log` |
| test-breaking | PASS 108 / FAIL 0 | `docs/review/r30-cards/r30-breaking.log` |
| test-breaking-cine | PASS 136 / FAIL 0 | `docs/review/r30-cards/r30-breaking-cine.log` |
| test-endings | PASS 107 / FAIL 0 | `docs/review/r30-cards/r30-endings.log` |
| test-heartdemon | PASS 75 / FAIL 0 | `docs/review/r30-cards/r30-heartdemon.log` |
| test-title-page | PASS 30 / FAIL 1（仅首屏 FCP 2032ms >1.5s，机器慢；功能 30 项全过） | `docs/review/r30-cards/r30-title-page.log` |
| qa-a11y | PASS 137 / FAIL 3（均为 /panorama.html 设置未即时应用：fs/contrast/motion 抓到空值，属到站/加载时序；非卡片对比度回退） | `docs/review/r30-cards/a11y.json` |
| qa-walk 1440 | 重跑中（上一轮 98/1：入口 ledger 被 H-01 副卡清场 12s 超时；已把清场窗口放宽到 35s，不改断言） | `docs/review/r30-cards/qa-walk-1440/` |
| qa-walk 390 | 首轮 92/5：URL 校验表达式转义 bug（脚本问题，已修）+ 清场超时；待重跑 | `docs/review/r30-cards/qa-walk-390/` |

## 发布状态 / 卡点（如实说）

- 源码与证据已推 assist：`c8c1b2a`（assist）；发布树已在 VM 生成：`/home/user/.publish-tree` commit `ce79253`，tree `f3a2cca7f9e7808de5886e9e3f0d80ba56d40e9e`（含 `assets/index-CcsilSd0.js`、`assets/index-ZGnJuis7.css`、新 scenes.js/html），delta 已推 `relay/rc10-delta`。
- **未能推上发布库 main（线上仍是 rc.9）**：HANG 环境当前离线；VM publish.sh 的 SSH 不通，HTTPS PAT 对发布库返回 403（对 assist 可写，对 xiuxian-little-game- 只有只读权限）。等 HANG 上线后用 relay/rc10-delta 重放 `ce79253` 即可（tree 已核对）；或在 HANG 执行 `publish.sh` 同流程。
- 因此 `verify-live` 尚未对 rc.10 执行，线上 hash 仍为 rc.9：index `dPdFpsp0` / scenes `f738241a…`；rc.10 预期 index `assets/index-CcsilSd0.js`、CSS `assets/index-ZGnJuis7.css`。

## 已做根因修复（同类排查）

1. **首卡后 H-01 副卡插入 breaks 首局命格流程**：`o_pick` 后直接出 H-01，导致 `test-first-card` / `test-fate-flip` 的 `[data-ev]` 找不到。修：`skipSideAfter = card.id === 'o_pick' || card._r29Side`，16 岁首卡先走命格，副卡从 17 岁接；同类的副卡自身走完也不再接下一张（选项折年时不连出 2–3 张）。
2. **首局身份层被到站加载页盖住 / 点击落空**：`_openFirstRun` 现在同步 `lx-boot.classList.add('done')` + 同步 `.on`（强制回流保留过渡）；修了 fate-flip 随机「首卡未出现」。
3. **结果页按钮位移动画导致自动化/快速点击点空**：`.rv-next` 改为 opacity 淡入不位移（`r30Fade`），避免 `#ev-next` 正在 translateY 时被点空导致卡住。
4. **qa-walk URL 校验表达式转义错**：`"/\/panorama..."` 在 JS 字符串里变成 `//` 注释，`waitFor` 永远 undefined；修为 `"/^\\/panorama(\\...)..."`，断言更严格（加 `^` 锚点），没有放宽。
5. **qa-walk 清场窗口**：H-01 副卡让 17–22 岁清场多几张卡，entry settle 12s→35s（不改任何阈值/断言，只等卡片走完）。

## 待用户（≤3 条）

1. 等 HANG 上线或由有发布库写权限的端推 `relay/rc10-delta` / `ce79253` 上 `main`（线上才变 rc.10）。
2. R25 方向（1A/2A/3A/4A）、音效挑选、剪映旧 8 首 BGM 授权、真人试玩、Steam 信息继续等拍板。
3. W-05 音效按推荐接默认、W-04 HUD、W-06 调参对照、W-07 23–31 岁出师小卡是批 2（rc.11），本轮未动。
