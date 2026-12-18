# LX-INT14 · 合流冲突与热文件复核（第二轮）

- 日期：2026-12-18
- 基线：`lingxu/integration` @ `567f690`（LX-INT13）
- 合流方式：按任务给定顺序逐个 `git merge --no-ff`
- 合并终点：`35be843`（`Merge deliver/K-14 (6ec864c) into lingxu/integration`）
- 结果：**3 次实际合入，2 个文件文本冲突（`scenes.html` 1 处、`src/main.js` 1 处，均手工解），最终冲突标记 0**；`deliver/W5-VF2`、`deliver/F-05`、`deliver/G-08` 本轮不合，标「待下一轮」。

## 1. 冲突统计

| 序 | 输入分支 | 分支头 | 本次合流提交 | Git 文本冲突 | 备注 |
|---:|---|---|---|---:|---|
| 1 | `deliver/G-07` | `e502573` | `b88b0d2` | **1**（`scenes.html`） | 十二结局收口：`src/life.js`、`src/scenes.js`、`scenes.html`、`src/craft.js`、`scripts/test-endings.mjs`、`scripts/sim-endings.mjs` |
| 2 | `deliver/W5-VF1` | `0287ebf` | `0e40bb0` | **1**（`src/main.js`） | 序章口径与版本统一：`index.html`、`src/main.js`、`src/legal-config.js` |
| 3 | `deliver/K-14` | `6ec864c` | `35be843` | **0** | 性能与包体：`package.json`、`scripts/build-*.mjs`、`scripts/prune-dist.mjs`、`scripts/perf-k14.mjs`、`scripts/offline-check-k14.mjs`、`scripts/publish.sh`、`src/scenes.js` |
| — | `deliver/W5-VF2` | — | 未合 | — | 仍在跑，**待下一轮** |
| — | `deliver/F-05` | — | 未合 | — | 仍在跑，**待下一轮** |
| — | `deliver/G-08` | — | 未合 | — | 仍在跑，**待下一轮** |

- 冲突标记扫描（`<<<<<<<` / `>>>>>>>` / 单独 `=======` 行）：全树 **0**。
- 最终相对基线 `git diff --stat 567f690 35be843`：**77 files changed, 5131 insertions(+), 62 deletions(-)**（含各分支交付报告、截图与交付证据）。
- 全量 `node --check`：`checked=415 fail=0`。

## 2. 冲突与解法

### 2.1 `scenes.html`（G-07 ↔ 既有 I-01 / G-11）

- 冲突位置：`<style>` 尾部、`@media (max-height: 720px)` 规则之后、`</style>` 之前。
- 冲突形态：HEAD 侧为 I-01「UI 升级 II」整段与 G-11「本世目标条」整段（末尾停在 `#act-card` 的 `@media (max-width: 820px)` 内层规则），G-07 侧从 `/* G-07 结局可读性 … */` 开始到 `@media (max-width: 640px)` 内层规则；两侧都在同一锚点追加，Git 把闭合 `}` 当作公共上下文。
- 处置：**两侧整段全保留**——HEAD 侧（I-01 + G-11）在前并补一个 `}` 闭合其 `@media (max-width: 820px)`；紧接 G-07 样式段，由公共的 `}` 闭合 G-07 的 `@media (max-width: 640px)`。
- 解后验证：
  - 冲突标记 0；`<style>` 去注释后 `{` / `}` = **2227 / 2227**（平衡）。
  - HTML 静态 `id`：**97 个，重复 0**。
  - `I-01 · UI 升级 II`、`G-11 · 本世目标条`、`G-07 结局可读性` 三段均在。
  - 解冲突后 `validate-content` exit 0；`test-endings` **99 PASS / 0 FAIL**；`test-save` **15 PASS / 0 FAIL**；`check-chain` OK。

### 2.2 `src/main.js`（W5-VF1 ↔ 基线 J-01）

- 冲突位置：`openAbout()` 的「入口」说明行（`set-row`）。
- 冲突形态：HEAD 侧含 J-01 已合入的「云游 · 御剑已接入主游戏（标题页 / 舆图 / 秘境面板 / 更多均可进），落地会把见闻与奖励记进本世命簿，云游进度单独存 `lingxu.yujian.v1`」；W5-VF1 侧重写序章口径（「启航」直接落第一笔、不播序章不经山门全景；旧命簿从「继续命途」进山门全景先播序章视频），但基于旧基线仍写「云游 · 御剑与剑狱残卷收在本页附录」。
- 处置：合并为 **W5-VF1 的新序章口径 + 基线 J-01 的云游接入现状**，保留 `lingxu.yujian.v1` 与「剑狱残卷仍为附录」；不丢任一侧信息。
- 解后验证：
  - 冲突标记 0；`node --check src/main.js` OK。
  - `index.html` 自动合并：`#title-version` 与 `menu-yujian`、新 `title-quick` 文案并存。
  - `src/legal-config.js` 自动合并：`version` 从 `package.json` 读取（`v0.3.0`）。
  - `test-first-hour` **PASS 88 · FAIL 0 · WARN 1**（既有 Ⅲ-7）；`validate-content` exit 0。

### 2.3 `src/scenes.js`（G-07 ↔ K-14，自动合并 0 冲突）

- G-07 新增结局预判/线索/图鉴（`life.endingOutlook`、`endingCodexSection` 等）；K-14 改动页面存在性探测（`probeHtmlHead` / `afterFirstPaint`）并删除启动 1.2s 的 `preloadEventArt()`。
- 两侧改动区域不重叠，Git 自动合并；解后核对两套符号均在（`logs/conflicts-check.log`），`node --check src/scenes.js` OK。
- 相关测试：`test-endings` 99 PASS / 0 FAIL；`test-first-hour` 88/0/1；`test-save` 15/0。

## 3. 热文件 / 重叠面复核

| 文件 | 涉及分支 | 合并后状态 |
|---|---|---|
| `scenes.html` | G-07（结局预判/图鉴 CSS）↔ 既有 I-01 / G-11 | 唯一一次文本冲突已手工两段全保留；括号平衡、无重复 id，三段样式并存 |
| `src/scenes.js` | G-07（结局预判/图鉴/线索）↔ K-14（探测流式化/立绘按需） | 自动合并 0 冲突；G-07 钩子与 K-14 加载优化并存，`node --check` OK |
| `src/life.js` | G-07（`ENDING_ORDER` / `ENDING_GUIDE` / `endingOutlook` / 结局可达修复）↔ 既有 F-06 `REALMS`（320/440/560） | 自动合并 0 冲突；`test-breaking` 108、`test-endings` 99 全过 |
| `src/craft.js` | G-07（邪门拜师 `teacher` 修正） | 无冲突；`test-endings` 覆盖「魔」结局可达 |
| `src/main.js` | W5-VF1（序章口径/说明文案/版本填充）↔ 基线 J-01 | 1 处文案冲突已合并两侧；`node --check` OK，`test-first-hour` 88/0/1 |
| `index.html` | W5-VF1（`#title-version`、`title-quick`）↔ 基线 J-01（`menu-yujian`） | 自动合并 0 冲突；两处入口/版本位均在，`release:check` 33/33 PASS |
| `src/legal-config.js` | W5-VF1（import package.json 取版本） | 自动合并；版本 = `v0.3.0`（与 `package.json` 一致） |
| `package.json` / `scripts/build-*.mjs` / `scripts/prune-dist.mjs` / `scripts/perf-k14.mjs` / `scripts/offline-check-k14.mjs` / `scripts/publish.sh` | K-14 | 无冲突；`build:all` exit 0，剪枝 15 张 PNG / 21.38 MB，`release:check` 33/33 PASS |
| 文档与交付证据 | 各分支各自目录/文件 | 无冲突 |

## 4. 结论

- 本轮实际合入 3 支（G-07、W5-VF1、K-14）；`W5-VF2`、`F-05`、`G-08` 按要求不合，标「待下一轮」。
- 2 处文本冲突均已手工解决并保留两侧功能/文案，最终 0 冲突标记。
- 所有热文件（`scenes.html`、`src/scenes.js`、`src/life.js`、`src/main.js`、`index.html`）功能并存；18 项门禁、四步构建与 `release:check` 全 exit 0。
