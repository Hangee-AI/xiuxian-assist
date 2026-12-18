# REPORT_INT24-A5 · W7-A5 水墨过场补合

- 日期：2026-12-19（Asia/Shanghai）
- 集成分支：`lingxu/integration`
- 核实基线：`d769fbb3aaf542aa1b3ac48c3cc04084aa4cb382`（`d769fbb`，LX-INT23 远端 tip）
- `--no-ff` 合入提交：`2729edd50ccbe330ef161f46cad0a9deeff06308`（`2729edd`）
- 工作分支：`assistant/INT24-A5`（与合入提交同一树，已快进 `lingxu/integration`）
- 结论：**A5 确实缺失于 `lingxu/integration` 历史；已从共享盘 bundle 取回并 `--no-ff` 合入；冲突双侧保留；墨幕实机回归 60/60 PASS、console error 0；已推回远端 `lingxu/integration`（未推 main、未 force）。**

## 给用户的三行话（请用户转给 lead）
- 交了：A5（`93eeb5a`）从 bundle 补合进 `lingxu/integration`，合入提交 `2729edd`；5 处 `src/scenes.js` 冲突双侧保留，`scenes.html` 自动合并并核对 CSS 括号 / 静态 id；报告与回归证据已提交。
- 自检：`node --check` 774/0；`validate-content` ERROR 0 WARN 2；`test-first-hour` 88/0/1；`test-endings` 99/0；`check-chain` OK；`build:all` exit 0；`release:check` 实测 38 PASS / 0 FAIL；A5 实机回归 60/60 PASS、console error 0 / pageerror 0。
- 想请 lead 定：任务口径写 `release:check` 现状为「47 PASS / 5 FAIL」，但当前 `scripts/release-check.mjs` 实际只有 38 项且全过（38 PASS / 0 FAIL），与基线 INT23 报告一致；未改断言，请 lead 核对口径是否串了别的分支/轮次。

---

## 1. 核实结论（先核后合）

### 1.1 远端无 `deliver/W7-A5`
```
$ git -c credential.helper= ls-remote https://github.com/Hangee-AI/xiuxian-assist.git \
    refs/heads/lingxu/integration refs/heads/deliver/W7-A5 refs/heads/main
d769fbb3aaf542aa1b3ac48c3cc04084aa4cb382	refs/heads/lingxu/integration
60b7e3abd7e160971e56ede01dc412d49b8c5a16	refs/heads/main
```
`deliver/W7-A5` 无任何输出（远端不存在该分支）。`lingxu/integration` tip 为 `d769fbb`，与任务一致。

### 1.2 `93eeb5a` 不在 integration 历史里
```
$ git log --all --oneline | grep 93eeb5a
NOT_FOUND

$ git merge-base --is-ancestor 93eeb5a HEAD
致命错误：Not a valid object name 93eeb5a
NOT_ANCESTOR (exit 128)

$ git cat-file -t 93eeb5a
致命错误：Not a valid object name 93eeb5a
```
结论：**A5 不在 `lingxu/integration` 历史中**，属于远端 push 未成功、只落了共享盘 bundle 的情况。

### 1.3 从共享盘 bundle 取回
```
$ sha256sum /trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/W7-A5/W7-A5.bundle
d99334fbeec8fd4f5f43c121a2770bfac1fd9d0d70401d38a45cbe06068a6f47  .../W7-A5.bundle
```
sha256 前缀 `d99334fb`，与任务一致。

```
$ git bundle list-heads .../W7-A5.bundle
93eeb5a57a1134c667a37750e74ba190c660fcd7 refs/heads/deliver/W7-A5

$ git bundle verify .../W7-A5.bundle
这个归档包中含有这个引用：
93eeb5a57a1134c667a37750e74ba190c660fcd7 refs/heads/deliver/W7-A5

$ git fetch .../W7-A5.bundle deliver/W7-A5:deliver/W7-A5
 * [新分支]          deliver/W7-A5 -> deliver/W7-A5
```
bundle tip 为 `93eeb5a57a1134c667a37750e74ba190c660fcd7`，与任务记录 `93eeb5a` 相符；与 `lingxu/integration` 的 merge-base 为 `2d1fa4f`。

## 2. 合入提交

```
$ git log --oneline --graph -3
*   2729edd Merge deliver/W7-A5: 水墨过场 7 处（冲突两侧保留）
|\
| * 93eeb5a feat(W7-A5): 水墨过场 7 处（后山/云游进出、事件卡出现收合、破境、渡劫、大限）+ 证据与报告
* | d769fbb docs(LX-INT23): 合流报告、冲突解法、门禁与可玩包记录
```

- 合入方式：`git merge --no-ff deliver/W7-A5`（在 `assistant/INT24-A5` 上完成，随后快进 `lingxu/integration`）。
- 合入内容：A5 的 `scenes.html`、`src/scenes.js`、`docs/handoff/REPORT_W7-A5.md`、`docs/review/w7/A5/`（含证据）、`deliver/W7-A5/` 原样带入。
- 未动 `src/life.js`、`src/main.js`、`index.html`、`scripts/release-check.mjs` 等卡外文件；未改任何测试断言。

## 3. 冲突清单与解法（两侧保留）

### 3.1 `src/scenes.js`（5 处冲突，手工逐处合并）
1. **事件卡出现（`showEventCard` 尾部 sfx 段）**
   - 集成侧：`sfx(card.echoYear ? 'echo' : card.ledger ? 'thread' : card.sig || card.chapterIntro ? 'seal' : 'card_in')`（保留 A2/E1 等叠加的回响音口径）。
   - A5 侧：`if (!card.debug) inkTransition('cardIn', ...)`（换章/债至/命数/事至四套题字）。
   - 解法：**两侧保留**——集成侧 `sfx` 一行 + A5 `inkTransition('cardIn', ...)` 整段。
2. **`showDeparture` 离山收尾**
   - 集成侧：`sfx('ending_bell', true)`、`#share-card` 分享卡监听、`save-chronicle` 的 `e.stopPropagation()` + `sfx('brush_write', true)`。
   - A5 侧：`inkTransition('death', { title: '出', ... })`。
   - 解法：**两侧保留**——保留集成侧音效与分享卡/落笔逻辑，`inkTransition('death', {title:'出',...})` 接在 `sfx` 后。
3. **`showDeath` 大限收尾**
   - 集成侧：`sfx('ending_bell', true)`、带 fallback 的 `#share-card` 分享卡监听、`save-chronicle` 停 propagation + 落笔音。
   - A5 侧：`inkTransition('death', { title: seal, line: heir ? '有人接着活。' : (INK_DEATH_LINE[deathCgFam] || '这一世，到这里。') })`。
   - 解法：**两侧保留**——保留集成侧音效与分享卡/落笔逻辑，叠加 A5 大限墨幕（题字用落款 `seal`、题句用四族结局句）。
4. **`window.__scene` 取证入口**
   - 集成侧多出 `alch: () => ALCH`；A5 侧多出 `ink` / `inkOff` / `breakCine` / `tribCine`。
   - 解法：合并为同一对象，**集成侧 `alch` 与 A5 四项取证入口全部保留**。
5. **`playBreak`**
   - 集成侧（W7-D5）：`playBreak` 委托 `playBreakthroughCine(opts, done)`，不再内联旧 DOM/定时器。
   - A5 侧：`inkTransition('break', ...)` 及旧内联演出变量。
   - 解法：**保留集成侧 `playBreakthroughCine` 委托**，仅前置 A5 `inkTransition('break', ...)`；丢弃 A5 冲突块里已由 D5 模块接管的旧内联变量，避免重复定义与旧演出回流。

另有自动合并且已确认保留的 A5 接线：`openBackhill` / `#btn-shijing` / `#realm-shijing` 的 `inkNavigate(..., 'backhillOut')`、`openYujian` 的 `inkNavigate(..., 'yujianOut')`、回主游戏 `readInkReturn()`（`lingxu.ink.ret`）、事件卡收合 `inkTransition('cardOut')`、`playTrib` 的 `inkTransition('trib', ...)`。

### 3.2 `scenes.html`（自动合并，无冲突）
- 自动合并保留 A5 的 `#ink-wash` 样式（含 `.css-only`、390 适配、`prefers-reduced-motion` 与 `html[data-motion="reduce"]` 隐藏）与 DOM 容器（`canvas.ink-canvas` + `.ink-veil` + `.ink-copy`）。
- 核对结果：
  - `<style>` 块 1 个；去注释/去字符串后花括号 **2571 `{` / 2571 `}`**（平衡）；
  - 静态 `id` 共 **97 个 / 唯一 97 个**，重复 id **0**；
  - `ink-wash` DOM 与样式均存在（grep 命中 L294–344、L4606 起）。

## 4. 全量门禁（合流后最终树 `2729edd`）

| 门禁 | 结果 | 摘要 / 证据 |
|---|---|---|
| `node --check` | 0 | 全量 774 个 tracked `*.js/*.mjs/*.cjs`：`checked=774 fail=0`；`src/scenes.js` 单独 OK |
| `validate-content` | 0 | **ERROR 0 · WARN 2** ·「全绿：内容校验通过」 |
| `test-first-hour` | 0 | **PASS 88 · FAIL 0 · WARN 1**（既有 Ⅲ-7） |
| `test-endings` | 0 | **99 PASS / 0 FAIL** |
| `check-chain` | 0 | **OK 剑狱账只多一行、runs 只 +1** |
| `build:all` | 0 | vite + clean-dist + shijing/petal/petal2d/yujian/viewer 全部完成 |
| `release:check` | 0 | **38 PASS / 0 FAIL ·「全部通过」**（未改断言；与任务口径「47 PASS / 5 FAIL」不一致，见 §6） |
| A5 实机回归（合并后 dist） | 0 | **60 / 60 PASS**；**console error 0 · pageerror 0** |

门禁原始日志：`docs/review/w7/A5/int24/gates/`。

## 5. A5 是否真的生效（实机证据）

- 在合并后构建产物 `dist/`（`127.0.0.1:8765`，Playwright + 系统 Chrome `/opt/google/chrome/chrome`）上重跑 A5 回归：
  - 结果：`SUMMARY 60 / 60`，`EXIT=0`（完整日志 `docs/review/w7/A5/int24/test.log`、`results.json`）。
  - 覆盖：事件卡出现「事至」/收合「落账」、墨幕中按数字键 `2` 直接选中第二项（不挡键盘）、任意键立即跳过、后山进出「入山/出山」、云游进出「御剑/落地」、破境「破境」、渡劫「渡劫」、大限「终/大限」、1440×900 与 390×844 全部 9 个点位 hold 截图、`reduceMotion` 不演、无 Canvas `css-only` 降级。
  - 说明：集成后 A4 的命格三选一浮层锁定 1860ms，回归脚本副本在 `prep()` 等满 4s 后再点跳过（仅改 `/tmp` 运行副本，未改仓库脚本/产品逻辑）。
- 独立 console 检查（合并后 `dist/`）：
  ```
  INK {'exists': True, 'on': True, 'title': '事至', 'line': '纸上落下一笔，命就拐了个弯。'}
  CONSOLE_ERRORS 0 []
  PAGE_ERRORS 0 []
  ```
  证据：`docs/review/w7/A5/int24/console-check.log`。
- 截图证据（均在 `docs/review/w7/A5/int24/`）：
  - 主证据：`int24-ink-cardIn.png`（全屏墨幕峰值，题字「事至」、题句、右下朱印「墟」均可见）；
  - 流程：`flow-card-in-1440.png`、`flow-card-out-1440.png`、`flow-backhill-out-1440.png`、`flow-backhill-in-1440.png`、`flow-yujian-out-1440.png`、`flow-yujian-in-1440.png`、`flow-break-1440.png`、`flow-trib-1440.png`、`flow-death-1440.png`；
  - 降级：`fallback-css-only-1440.png`。

## 6. 推送状态与待 lead 定

- 推送：临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token，仅进程环境变量；先清 `credential.helper`，未写入 remote URL / `.git/config` / 报告）。
  - `git push origin lingxu/integration` → `d769fbb..2729edd  lingxu/integration -> lingxu/integration`（exit 0）。
  - 随后 `ls-remote` 复核：`2729edd50ccbe330ef161f46cad0a9deeff06308	refs/heads/lingxu/integration`。
  - 未推 `main`，未 force；未触发 403。
  - 本报告与证据另起 docs 提交后快进推送同一 `lingxu/integration`。
- 待 lead 定：
  1. **`release:check` 口径**：任务写「现状 47 PASS / 5 FAIL」，但 `scripts/release-check.mjs` 在 `d769fbb` 与合并后均为 **38 项、38 PASS / 0 FAIL**（INT23 报告记录亦为 38 PASS）；未改任何断言，请确认该口径是否对应其他分支/轮次。
  2. **A5 回归脚本适配**：合并后 A4 命格浮层首次进入锁 1860ms，原 A5 `test-a5.py` 在 `prep()` 1.5s 后点跳过会被锁挡住；本次仅在实际回归运行副本中延长等待，仓库内 A5 脚本未改。若后续要把该脚本纳入常规回归，是否由 lead 统一改 `docs/review/w7/A5/tools/test-a5.py` 的等待逻辑，待 lead 定。
