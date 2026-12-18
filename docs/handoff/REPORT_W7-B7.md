# REPORT W7-B7 · 移动端 390 全套适配

> 2026-12-19 · W7-B7（P1，B 美术轨）· 基线 `lingxu/integration@d769fbb`
> 依据：`main@b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` W7-B7 卡面 + `docs/handoff/RULINGS_2026-12-18.md`（含 R-18-08）
> 交付分支：`deliver/W7-B7`
> 结论：**完成 · 自动验收 91 PASS / 0 FAIL（改前 68 / 91，23 FAIL）**；标题 / 开场 / 事件卡 / 命簿 / 图鉴 / 云游（横屏提示）/ 设置全部 390 适配。

---

## 0. 一句话结论

- **390×844 全套触控与可读性达标**：所有验收状态 `overflowX = 0`、可见内容横向溢出 `0`、可见交互控件 `<44px` **0 个**、可见文字 `<12px` **0 处**。
- **云游竖屏横屏提示**已接入：390×844 竖屏显示（按钮 125×44），844×390 横屏与 1440×900 桌面不显示；可点「仍要竖屏游玩」继续，不写存档、不改路由。
- **未碰** B1/B2/B3/B4 资产、B5 加载页、路由与存档 key、`main` / `lingxu/integration`；未 force。
- 本卡**未新增生图/音频素材**，不涉及生图平台条款，故无 `BLOCKED` / `CLEAR` 变更；B1 既有素材只读沿用。

---

## 1. 做了什么 / 改动文件 + 行号

| 文件 | 位置 / 行号 | 改动 |
|---|---|---|
| `src/scenes-mobile-fix.css` | L92–394（新增 304 行） | **B7 主补丁**（构建时由 `scripts/build-viewer-test.mjs` 注入 `dist/scenes.html`）：① 触控 ≥44px：`.cx-item`、人物页 4 个表情按钮、`details.legal-inline > summary`、`#fr-name`、`.fr-more/.fp-more/details summary`、`#hour-guide` 的 ×/知道了/主按钮、`.fate-gitem .btn`、`.bp-fate-btn`；② `@media (max-width:820px)` 可见文字统一 ≥12px：HUD / 资源条 / 底栏下一步 / 人物栏 / 首局 / 命格 / 引导 / 事件卡 / 面板 / 图鉴 / 人物页 / 命簿 / 设置；③ 390 横向兜底：`overflow-x:hidden` + `overflow-wrap:anywhere`；④ HUD 资源条单行铺满（`justify-content:flex-start` + 紧凑内边距，6 枚 chip 在 390 一行 12–344px）、人物小卡压紧并下移到 158px（HUD 底 156 → 8px 间隙，底部 241px 不压舆图首排热点 243px）、人物表情行标签独占一行、`.fr-more` 细看展开可读。 |
| `src/style.css` | L2321–2389（新增 69 行） | 标题页 / 设置面板 390 适配：`.title-legal button`、`.hn-more/.hn-close`、`.legal-tab`、`.legal-btn-row .btn`、`.set-key .btn`、`#set-kreset/#set-dreset`、`#panel-root details > summary` 全部 ≥44px；`@media (max-width:700px)`：`.title-en`、`.title-item .ti-en`、`.title-quick`、`.title-secondary button`、`.title-meta/#title-version`、`.title-save` 标签/正文、`.title-legal`、`.title-hint`、`.health-notice` 全部 12px；适龄徽标 66×58；`has-health` 底部留白 160px，合法入口与健康忠告间隙 6px 不遮挡；设置面板说明/分段/按钮按钮字号 12px。 |
| `yujian.html` | L332–369（移动字号）、L378–405（横屏提示 CSS）、L509–519（提示 DOM）、L531–547（脚本） | 390 移动端字号：区域 pill/HUD/按钮/提示/技能名/卡片 12px；触屏隐藏键盘键帽 `.sk-key`，技能名 12px；新增 `#rotate-hint` 竖屏横屏提示（`↻ 请横屏游玩 · 云游` + 「仍要竖屏游玩」按钮 125×44），JS 仅在 `(orientation:portrait) and (max-width:760px)` 显示，关闭状态仅存内存、不写任何 localStorage / sessionStorage、不改路由。 |
| `deliver/W7-B7/verify_b7.py` | 新增 | 真实无头 Chrome（Playwright）两视口 12 状态验收：横向滚动 / 内容溢出 / 触控 ≥44 / 文字 ≥12 / 关键字号 / JS error；云游竖屏提示 + 关闭 + 横屏/桌面隐藏断言；输出 `audit.json` + before/after 截图。 |
| `deliver/W7-B7/capture_shots.py` | 新增 | 390×844 最终 20 张证据截图脚本（标题/设置/序章/首局/细看/首卡/长卡/命格/舆图/更多/命簿/命簿操作/图鉴/图鉴详情/人物/表情/设置/设置滚动/云游提示/云游关闭）。 |
| `deliver/W7-B7/result.json` / `manifest.json` / `README.txt` | 新增 | 改前/改后指标摘要、85 个证据文件 sha256/字节清单、复跑说明。 |
| `docs/review/w7/B7/` | 新增 | `before/`（基线 1440+390 截图 + `audit.json`）、`after/`（改后 1440+390 截图 + `audit.json`）、`shots-390/`（20 张 390×844）、`gates/`（门禁与回归日志）、`verify-before.log` / `verify-after.log`。 |

**未改 / 只读**：`public/assets/art/w7/**`（B1）、`public/assets/cg/w7-*`（B2）、`public/assets/npc/w7/**`（B3）、`public/assets/icons/w7/**`（B4）、`index.html` 源码（标题样式走 `src/style.css`）、`scenes.html` 源码（补丁走既有 `scenes-mobile-fix.css` 注入）、`src/scenes.js` / `src/life.js` / 数据文件、`yujian` 加载遮罩（B5）、路由、存档 key、`main` / `lingxu/integration`。

---

## 2. 改前 → 改后（可量化指标 + before/after 截图）

> 口径：无头 Chrome（`/opt/google/chrome/chrome`）1440×900 与 390×844，移动视口 `is_mobile+has_touch`；同一脚本 `deliver/W7-B7/verify_b7.py` 在基线 worktree（`d769fbb`）与改后各跑一次。
> 「small」= 可见交互元素（button / a / input / summary / select / [role=button] / [tabindex]）中宽或高 <44px 的数量；「tiny」= 可见文本元素中 `font-size <12px` 的数量（上限显示 25 处；改后均为 0）。

| 卡面项 | 390 改前 small / tiny | 390 改后 small / tiny | 1440 改前 small / tiny | 1440 改后 small / tiny | before（1440 / 390） | after（1440 / 390） |
|---|---:|---:|---:|---:|---|---|
| 标题 | 7 / ≥25 | **0 / 0** | 7 / ≥25 | **0 / ≥25** | `before/1440x900-title.png` · `before/390x844-title.png` | `after/1440x900-title.png` · `after/390x844-title.png` |
| 标题 → 设置面板 | 12 / ≥25 | **0 / 0** | 12 / ≥25 | **0 / ≥25** | `before/1440x900-title-settings.png` · `before/390x844-title-settings.png` | `after/1440x900-title-settings.png` · `after/390x844-title-settings.png` |
| 开场（序章） | 2 / ≥25 | **0 / 0** | 3 / ≥25 | **0 / ≥25** | `before/1440x900-prologue.png` · `before/390x844-prologue.png` | `after/1440x900-prologue.png` · `after/390x844-prologue.png` |
| 开场（首局 · 启航） | 2 / ≥25 | **0 / 0** | 2 / ≥25 | **0 / ≥25** | `before/1440x900-first-run.png` · `before/390x844-first-run.png` | `after/1440x900-first-run.png` · `after/390x844-first-run.png` |
| 事件卡（首卡） | 0 / ≥25 | **0 / 0** | 0 / ≥25 | **0 / ≥25** | `before/1440x900-event-card.png` · `before/390x844-event-card.png` | `after/1440x900-event-card.png` · `after/390x844-event-card.png` |
| 事件卡（长文 680 字） | 0 / ≥25 | **0 / 0** | 0 / ≥25 | **0 / ≥25** | `before/1440x900-long-card.png` · `before/390x844-long-card.png` | `after/1440x900-long-card.png` · `after/390x844-long-card.png` |
| 命簿 | 0 / ≥25 | **0 / 0** | 0 / ≥25 | **0 / ≥25** | `before/1440x900-ledger.png` · `before/390x844-ledger.png` | `after/1440x900-ledger.png` · `after/390x844-ledger.png` |
| 图鉴 | **331 / ≥25** | **0 / 0** | 331 / ≥25 | **0 / ≥25** | `before/1440x900-codex.png` · `before/390x844-codex.png` | `after/1440x900-codex.png` · `after/390x844-codex.png` |
| 人物（附加核验） | 4 / ≥25 | **0 / 0** | 4 / ≥25 | **0 / ≥25** | `before/1440x900-bio.png` · `before/390x844-bio.png` | `after/1440x900-bio.png` · `after/390x844-bio.png` |
| 设置（命簿 · 设置） | 4 / ≥25 | **0 / 0** | 4 / ≥25 | **0 / ≥25** | `before/1440x900-settings.png` · `before/390x844-settings.png` | `after/1440x900-settings.png` · `after/390x844-settings.png` |
| 云游 | 0 / ≥25 · 无横屏提示 | **0 / 0** · 横屏提示显示 | 0 / ≥25 · 无提示 | **0 / ≥25** · 不显示 | `before/1440x900-yujian.png` · `before/390x844-yujian.png` | `after/1440x900-yujian.png` · `after/390x844-yujian.png`（提示态）· `after/390x844-yujian-dismissed.png`（关闭后） |
| 舆图 / HUD（附加核验） | 0 / ≥25 | **0 / 0** | 0 / ≥25 | **0 / ≥25** | `before/1440x900-map.png` · `before/390x844-map.png` | `after/1440x900-map.png` · `after/390x844-map.png` |

### 2.1 横向滚动 / 内容溢出 / 字号 / 云游提示

| 指标 | 改前（390） | 改后（390） |
|---|---|---|
| `documentElement.scrollWidth - innerWidth`（12 状态） | 全 0 | **全 0** |
| 可见内容元素超出视口（非装饰背景，12 状态） | prologue 2（装饰图被 clip）；其余 0 | **全 0** |
| 触控目标 `<44px` 可见数量（合计） | 358（图鉴 331 + 标题 7 + 设置 4 + 人物 4 + 标题设置 12 …） | **0** |
| 可见文字 `<12px` 数量 | 每状态 ≥25 处（HUD 9.5–11.5、底栏 9–11、图鉴 10–11.5、标题 9–11.5、云游 8–11.5…） | **0**（全部 12 状态） |
| 关键字号（390 实测） | 事件正文 18 / 选项 16 / 面板正文 17 / 命格目标 17 / 图鉴条目 12 / HUD 按钮 11 / 底栏 12 | 事件正文 17 / 选项 16 / 面板正文 17 / 命格目标 17 / 图鉴条目 12 / HUD 按钮 12 / 底栏 12 / 云游技能 12 |
| 云游竖屏提示（390×844） | 无 | 显示；文案含「横屏」；按钮 125×44；可关闭继续竖屏 |
| 云游横屏（844×390）/ 桌面（1440×900） | 无 | 均不显示；横屏 `overflowX=0` |
| HUD 资源条（390） | 9.5px，6 枚 chip 一行（人物卡顶 126px 压住资源条/首排热点） | 12px，6 枚 chip 单行 12–344px；HUD 底 156px，人物卡 158–241px（8px / 2px 间隙）|
| 图鉴条目触控 | 37.6×34px | ≥44×44px（`.cx-item` min-width/min-height 44） |
| 人物表情按钮 | 31×22.5px | ≥44×44px（标签独占一行，4 枚按钮一行） |

### 2.2 关键截图（390×844 · 20 张）

`docs/review/w7/B7/shots-390/`：
`01-title.png` `02-title-settings.png` `03-prologue.png` `04-first-run.png` `05-first-run-details.png` `06-event-card-first.png` `07-event-card-long.png` `08-fate-pick.png` `09-map.png` `10-map-more.png` `11-ledger.png` `12-ledger-actions.png` `13-codex.png` `14-codex-detail.png` `15-bio.png` `16-bio-expression.png` `17-settings.png` `18-settings-scroll.png` `19-yujian-hint.png` `20-yujian-dismissed.png`。

---

## 3. 怎么验（命令 + 实测输出）

环境：Linux / Node v22.23.4 / Chrome 157（`/opt/google/chrome/chrome`）/ Playwright Python；`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci`，`rm -rf dist && npm run build:all`。

### 3.1 卡片验收（改前 / 改后）

```bash
# 改后（最终 dist）
python3 deliver/W7-B7/verify_b7.py --out docs/review/w7/B7/after --label after
# 改前（基线 worktree @ d769fbb 构建 dist）
python3 deliver/W7-B7/verify_b7.py --dist /tmp/lingxu-base/dist --out docs/review/w7/B7/before --label before
# 最终 20 张 390×844
python3 deliver/W7-B7/capture_shots.py
```

结果：

```text
before: == W7-B7 before: 68 PASS / 23 FAIL ==
after : == W7-B7 after: 91 PASS / 0 FAIL ==
```

### 3.2 门禁（全部通过）

```text
node --check（全仓 778 个 .js/.mjs，排除 node_modules/dist）: checked=778 fail=0
node scripts/validate-content.mjs        : 汇总：ERROR 0 · WARN 2（均为既有内容 WARN）
node scripts/test-first-hour.mjs         : PASS 88 · FAIL 0 · WARN 1（既有 Ⅲ-7）
node scripts/release-check.mjs           : 全部通过（exit 0）
```

日志：`docs/review/w7/B7/gates/gates.log`。

### 3.3 额外回归（与本次改动面相关）

```text
node scripts/test-title-page.mjs  : PASS 31 · FAIL 0
node scripts/test-yujian.mjs      : PASS 39 · FAIL 0
node scripts/test-save.mjs        : PASS 15 · FAIL 0
node scripts/test-first-card.mjs  : PASS 10 · FAIL 0（390x844 首卡 19.5s，1440x900 19.5s）
node scripts/test-sw-nav.mjs      : PASS 10 · FAIL 0
```

日志：`docs/review/w7/B7/gates/test-*.log`。

---

## 4. 证据路径

| 证据 | 路径 |
|---|---|
| 验收脚本 | `deliver/W7-B7/verify_b7.py`、`deliver/W7-B7/capture_shots.py` |
| 交付摘要 / 清单 | `deliver/W7-B7/result.json`、`deliver/W7-B7/manifest.json`（85 个文件 sha256）、`deliver/W7-B7/README.txt` |
| 改前截图 + 指标 | `docs/review/w7/B7/before/`（12 状态 × 1440/390 + `audit.json`） |
| 改后截图 + 指标 | `docs/review/w7/B7/after/`（12 状态 × 1440/390 + `audit.json`） |
| 最终 20 张 390×844 | `docs/review/w7/B7/shots-390/` |
| 门禁 / 回归日志 | `docs/review/w7/B7/gates/` |
| 验收原始输出 | `docs/review/w7/B7/verify-before.log`、`docs/review/w7/B7/verify-after.log` |

---

## 5. 已知限制 / 边界说明

1. **B1–B4 只读**：未改 `public/assets/art/w7/**`、`public/assets/cg/w7-*`、`public/assets/npc/w7/**`、`public/assets/icons/w7/**` 及对应接入代码；标题页/云游仍沿用既有主视觉（B1 落位归 A3/B5/B8）。
2. **B5 加载页未重复做**：未改 `#loading` / `.ld-*` 样式与加载逻辑；云游只在页面右下之外新增独立 `#rotate-hint` 浮层。
3. **生图授权**：本卡未调用生图、未新增图像/音频素材，不涉及生图平台条款；故未新增/改动 L-02 台账条目，也不存在将 `BLOCKED` 伪标 `CLEAR` 的情况。
4. **数字口径（R-18-08）**：本卡不改内容/数值，不涉及字数、事件/心事/人物/结局数字；报告与证据未另起数字口径。
5. **测试矩阵**：按要求覆盖 `1440×900`、`390×844`，另验 `844×390`（云游横屏）；未跑 320/360/375/414/768/820 全宽度矩阵（跨卡片 B7 原卡面只要求 390 全套 + 1440 对照）。
6. **既有资源 404**：标题页 `<video poster="./assets/video/intro-a-poster.jpg">` 在仓库中原本缺文件（基线即 404），与 B7 无关，未在本卡修；JS error 断言只统计 pageerror / 非资源控制台错误。
7. **标题设置与命簿设置**：两份设置面板均已验（`390x844-title-settings` 与 `settings`），触控与 12px 字号均达标。
8. 未 push `lingxu/integration` / `main`，未 force；交付分支 `deliver/W7-B7`，未改路由与存档 key（云游横屏提示关闭态仅内存，不落任何存储）。

---

## 6. 交付与推送记录

- 分支：`deliver/W7-B7`（基线 `lingxu/integration@d769fbb`）
- 代码 / 证据提交：`cb11670`（`feat(W7-B7): 移动端 390 全套适配（触控≥44px / 字号≥12px / 云游横屏提示）`）；报告补登提交见其后一笔。
- 推送：`git push https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/deliver/W7-B7:refs/heads/deliver/W7-B7` **成功**（无 403）；`ls-remote`：`deliver/W7-B7 = cb11670acc8a8729fb40e9375d109a4f8c823cd2`、`lingxu/integration = d769fbb3aaf542aa1b3ac48c3cc04084aa4cb382`（未变）、`main = 60b7e3abd7e160971e56ede01dc412d49b8c5a16`（未变）；未 push `lingxu/integration` / `main`，未 force。token 仅经临时 `GIT_ASKPASS` 进程环境变量传入，未写入任何文件 / 报告 / `.git/config`，脚本用后即删。
- 回执日志：`docs/review/w7/B7/gates/push-ls-remote.log`。
