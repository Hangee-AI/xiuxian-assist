# REPORT W7-A2 · 首卡 ≤30 秒

> **碰热文件：是**
> - **`src/scenes.js`**（热文件）：`renderFateOverlay()`（L8547–8617，命格浮层压缩 + 细看）；`_firstRunStart()`（L8650–8697，首卡前置、命格三选一后置到首卡结算后）。
> - **`scenes.html`**（热文件）：`.fr-more` 样式（L256–264）；`.fp-compact` / `.fp-more` 样式（L3087–3100）；`@media (max-width:820px)` 细看单列（L3125）；`#first-run` 身份层结构（L4027–4047）。
> - **未碰**：`src/life.js`、`src/data_*.js`（含 `data_ledger*.js`）、路由与存档 key、`scripts/release-check.mjs`、`package.json`；未改首卡/出身卡/命格判定与数值。

- 日期：2026-12-18
- 基线：`lingxu/integration` @ `2d1fa4f`（1.0-rc 候选）
- 交付分支：`deliver/W7-A2`
- 结论：**PASS**。两视口（1440×900 / 390×844）「标题页 → 第一张事件卡（出身卡 `o_pick`）」均由 **89.6s → 19.5s**（≤30s，且 ≤20s 目标）；开局两屏可见文字均 ≤80 字（身份 32 字、命格 67–68 字），其余转「细看」可展开；`test-first-hour` 保持 PASS 88/0/1。

---

## 1. 首卡口径（严格对齐 W6-06，未改测法）

沿用 `docs/handoff/REPORT_W6-06.md` §4 FAIL-2 与 `docs/review/w6/W6-06/tools/main-run.mjs` 的测法，未新增/删减任何步骤：

- **起点**：标题页可见（含标题页阅读+点「启航」5.0s）。
- **终点**：第一张事件卡（出身卡 `o_pick`「你从哪儿来」）可见。
- **模型**：450 字/分（7.5 字/秒）；身份层阅读 `字数/7.5 + 2s`；选身份+起名 `6s`；命格三选一（若在首卡前）`字数/7.5 + 6s`；标题→身份层转场 `1.2s`；落第一笔→第一张卡转场 `1.0s`。
- **复现基线**：改动前实跑 1440×900 = **89.5s**、390×844 = **89.6s**（与 W6-06 的 89.6s 一致；拆解：身份层 91 字 14.1s + 命格 421/422 字 62.1/62.3s）。

---

## 2. 改了什么

| 文件 | 位置 | 改动 |
|---|---|---|
| `scenes.html` | L4027–4047 | 身份层只留 32 字可见文案：`第一世 · 启航 / 灵墟 / 测灵根，择一条路。/ 少年 少女 / 名字 / 启航·落第一笔 / 细看`；原长说明（完整目标、沙漏停着、存档只留本机等）收进原生 `<details>`「细看」 |
| `scenes.html` | L256–264 | 新增 `.fr-more` / `.fr-more-body` 折叠样式 |
| `src/scenes.js` | L8547–8617 | `renderFateOverlay()` 压缩命格三选一：首屏只显示标题、3 张命格名/徽标、传承点与 3 个操作（67–68 字）；三张的长处/短处/说明全部收进 `<details>`「细看三张」；选择/刷新/跳过/判定逻辑未动 |
| `scenes.html` | L3087–3100、L3125 | 新增 `.fp-compact` / `.fp-more` 样式与 ≤820 细看单列 |
| `src/scenes.js` | L8650–8697 | `_firstRunStart()`：先 `drawEvent('gate')` 交出身卡（首卡），首卡结算后再弹命格三选一，选完/跳过再进「第一笔已落 → 去广场测灵根」；Esc 取消首卡时仍补命格再释放 |
| `scripts/test-first-card.mjs` | 新增 | 真实无头 Chrome（CDP）两视口复跑脚本：按 W6-06 模型打印秒数，>30s FAIL；同时断言每屏 ≤80 字、首卡为 `o_pick`、命格后置且细看可展开、无 pageError |
| `docs/review/w7/A2/` | 新增 | 截图 10 张、两视口录屏 2 段、`first-card-result.json`、`baseline-before.txt`、回归日志、`flow-after-fate.json`、录屏脚本 |

---

## 3. 改前 → 改后（分环节）

| 环节 | 改前（`2d1fa4f` 基线） | 改后（W7-A2） |
|---|---|---|
| **命格** | 挡在首卡前；可见 **421/422 字**，模型 **62.1/62.3s**；无折叠 | 后置到首卡结算之后；首屏可见 **67–68 字**（≤80），模型 `68/7.5+6 ≈ 15.1s`；「细看三张」展开 +317~349 字；选择/刷新/跳过/判定不变 |
| **出身卡** | 仍是 `o_pick`「你从哪儿来」，但在命格之后；**89.6s** 才出现 | 仍是同一张 `o_pick`（内容/4 个选项/结算未改）；首卡前置，**19.5s** 出现 |
| **测灵根** | 顺序：身份 → 命格 → 出身卡 → 第一笔已落 → 去广场测灵根 | 顺序：身份 → 出身卡 → 命格 → 第一笔已落 → 去广场测灵根；测灵根逻辑/面板未改。`flow-after-fate.json` 验证：选命格后进入 `宗门广场 · 测灵根`，存档 `origin=mountain`、`fateCard=fuyuan`，无 pageError |
| **首卡** | 1440×900 **89.5s**；390×844 **89.6s**（FAIL） | 1440×900 **19.5s**；390×844 **19.5s**（PASS，≤30s 且 ≤20s 目标）；从点「启航」起算为 **14.5s** |

### 3.1 首卡时间拆解（两视口一致）

| 阶段 | 字数 | 时长 | 累计 |
|---|---:|---:|---:|
| 标题页阅读+点启航 | — | 5.0s | 5.0s |
| 标题→首局身份层转场 | — | 1.2s | 6.2s |
| 身份层阅读（32 字） | 32 | 6.3s（32/7.5+2） | 12.5s |
| 选身份+起名 | — | 6.0s | 18.5s |
| 落第一笔→第一张卡 | — | 1.0s | **19.5s** |
| 命格三选一 | 67–68 | 首卡后（不再计入首卡） | — |

---

## 4. 证据（`docs/review/w7/A2/`）

| 证据 | 路径 |
|---|---|
| 改动前基线输出 | `docs/review/w7/A2/baseline-before.txt` |
| 改动后两视口结果 JSON | `docs/review/w7/A2/first-card-result.json` |
| 1440 截图（标题/身份/首卡/命格/细看） | `docs/review/w7/A2/shots/1440x900-01-title.png`、`02-identity.png`、`04-first-card.png`、`05-fate-after-card.png`、`06-fate-expanded.png` |
| 390 截图（同上） | `docs/review/w7/A2/shots/390x844-01-title.png`、`02-identity.png`、`04-first-card.png`、`05-fate-after-card.png`、`06-fate-expanded.png` |
| 两视口录屏（18.0s / 17.8s，webm） | `docs/review/w7/A2/videos/first-card-1440x900.webm`、`first-card-390x844.webm` |
| 命格后置 → 测灵根通路 | `docs/review/w7/A2/flow-after-fate.json` |
| 回归日志 | `docs/review/w7/A2/test-first-hour.log`、`test-fates.log` |
| 录屏脚本 | `docs/review/w7/A2/tools/record-first-card.py` |

---

## 5. 复跑命令

```bash
# 1) 依赖与构建（本地 dist；不跑 release-check / publish）
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npx vite build
node scripts/_scenes-only.mjs

# 2) 首卡验收（两视口，>30s FAIL）
node scripts/test-first-card.mjs --shots docs/review/w7/A2/shots --json docs/review/w7/A2/first-card-result.json

# 3) 两视口录屏
python3 docs/review/w7/A2/tools/record-first-card.py

# 4) 回归
node scripts/test-first-hour.mjs
node scripts/test-fates.mjs
node scripts/validate-content.mjs
```

### 5.1 原始输出摘要

```text
$ node scripts/test-first-card.mjs
PASS 1440x900 首卡 ≤30s · 19.5s（o_pick · 你从哪儿来）· 目标 ≤20s
PASS 1440x900 开局每屏 ≤80 字 · identity=32字 · fate=67字(首卡后)
PASS 1440x900 命格浮层在首卡之后且「细看」可展开 · fateAfterCard=true fate=67字 展开后+317字
PASS 1440x900 第一张事件卡是出身卡 o_pick · card=o_pick title=你从哪儿来
PASS 1440x900 无 JS pageError · 0
[1440x900] first-card playerSec = 19.5s
PASS 390x844 首卡 ≤30s · 19.5s（o_pick · 你从哪儿来）· 目标 ≤20s
PASS 390x844 开局每屏 ≤80 字 · identity=32字 · fate=68字(首卡后)
PASS 390x844 命格浮层在首卡之后且「细看」可展开 · fateAfterCard=true fate=68字 展开后+349字
PASS 390x844 第一张事件卡是出身卡 o_pick · card=o_pick title=你从哪儿来
PASS 390x844 无 JS pageError · 0
[390x844] first-card playerSec = 19.5s
================ 汇总 ================
PASS 10 · FAIL 0

$ node scripts/test-first-hour.mjs
================ 汇总 ================
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠

$ node scripts/test-fates.mjs
===== 87 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
```

---

## 6. 残留待拍板

1. **命格三选一后置到首卡之后**：这是为满足 W6-06 同口径 ≤30s（且目标 ≤20s）的必要改动（W6-06 P1-1 也列为备选）。命格仍在本世测灵根前选完，判定/数值不变；请 lead 确认与 **W7-A4 命格翻牌**的时序/演出层边界（A4 可直接基于本版压缩浮层做翻牌）。
2. **首卡口径披露**：本报告沿用 W6-06 口径（含标题页 5s 阅读）为 19.5s；若从点「启航」起算为 14.5s。两种都 ≤30s，建议对外统一写「W6-06 口径」。
3. **极小刷新窗口**：首卡结算完、命格尚未选时若立刻刷新，现有 `?first=1` untouched 判定不会重开首局漏斗，命格可在命簿里再定；是否需要补一条首局兜底，待 lead 定。
4. **`test-first-hour` WARN Ⅲ-7**（陈执事记忆点自然排期不可靠）为既有 WARN，与 W7-A2 无关，按原口径保留。
5. 未跑 `release:check` / `publish.sh` / 未部署；按约定不 push `integration` / `main`。

---

## 7. 交付与推送记录

- 分支：`deliver/W7-A2`（基线 `lingxu/integration` @ `2d1fa4f`）
- 代码/证据提交：`f5fc923`（`feat(W7-A2): 首卡 ≤30s — 压缩开局两屏文字墙 + 命格后置 + test-first-card`）
- 推送：`git push https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/deliver/W7-A2:refs/heads/deliver/W7-A2` 成功（无 403；未 push `integration` / `main`；token 仅经临时 `GIT_ASKPASS` 进程环境变量传入，未写入任何文件 / 报告 / `.git/config`，脚本用后即删）。
- 交付目录：`deliver/W7-A2/`（报告副本 + `scripts/test-first-card.mjs` + 证据副本）；证据源目录：`docs/review/w7/A2/`。
