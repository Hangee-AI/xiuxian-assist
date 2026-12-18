# REPORT_W6-08 · QA 矩阵 A（桌面 / 视口 / 缩放 / 离线 / 弱网 / 旧档 / 坏档 / 多档）

- 卡：W6-08（只核不改，热文件只读）
- 基线：`origin/main` 0.4.0 源 `d73fd8c`（分支 `deliver/W6-08`；未改 `src/`、`scenes.html`、`scenes.js` 等热文件）
- 测试对象：本地 `dist`（`npm run build` / `npm run build:all` 产物；标题 `v0.4.0`，`index-CKLlvKrh.js` / `index-C8bpnKBU.css`）
- 证据：`docs/review/w6/W6-08/results.json`（145 条用例）、`docs/review/w6/W6-08/shots/`（150 张截图）、脚本 `docs/review/w6/W6-08/qa_matrix_a.py`
- 口径：遵守 R-18-06 —— 事件 **687** · 心事 **265** · 人物 **44**（栏 27 / NPCS 11）· 开篇 **42** · 回响 **46** · 主线 **54** · 图鉴 **244 / 去重 190** · `data_*.js` 中文 **324,488** · 40 世中位 **118 卡 / 纯读 65 分 / 含决策 81 分（实读 71/87）** · 重复 **0.13%**。

## 1. 结论摘要

- 自动化矩阵：**144 PASS / 1 FAIL**（共 145 条）；**JS 控制台错误 0、uncaught 0、横向溢出 0**（全部用例 `documentElement.scrollWidth == innerWidth`）。
- 唯一 FAIL：**390×844 舆图「更多」抽屉被首小时引导遮挡**（P1，见 §4）；其余 1440 / 768 / 390 三视口关键路径均为 PASS。
- 资源层面：本地镜像缺少 `MISSING-ASSETS.md` 已登记的二进制素材（`intro-a-poster.jpg`、`hero_face.png`、`bgm-*.mp3`、`ending.mp3`、`s01_gate.jpg`、`pano/alchemy.jpg`、`dungeon/*` 等），因此原始 console 里存在资源 404；**应用 JS 错误为 0，所有页面均有兜底且不白屏**。这不是本轮逻辑回归，但正式发布树需按 §5 再复核。
- 玩家可见变化：本轮仅核不改，未改任何游戏行为；实测确认 1440 / 768 / 390 全流程、旧档迁移、坏档恢复、三档备份、导出导入、离线/弱网、缩放与无障碍设置均可用，唯一阻断体验的问题是 390 上「更多 → 图鉴/成就」被首小时引导按钮拦截。

## 2. 环境与素材说明（读数口径）

- 本地镜像按 `LEAD_NOTES` / `MISSING-ASSETS.md` 说明故意不带大件素材；`npm run build` 会打印 missing asset 警告，但 2D 主流程、云游、后山、剑狱占位渲染均正常。
- `results.json` 中每条用例同时保留：
  - `js_console_errors` / `pageerrors`：应用错误（本轮全部为 0）
  - `resource_console_errors` / `http_errors`：缺失素材造成的 404（不计为逻辑 FAIL，但如实列出）
  - `overflow`：`scrollWidth / innerWidth / bodyScrollWidth`
- 本轮出现的资源 404 去重清单：`/assets/video/intro-a-poster.jpg`、`/assets/hero/hero_face.png`、`/assets/voice/bgm/bgm-1..6.mp3`、`/assets/voice/bgm/ending.mp3`、`/assets/cg/s01_gate.jpg`、`/assets/pano/alchemy.jpg`、`/assets/dungeon/xianxia/manifest.json`、`/assets/dungeon/cg/cg_prologue.{jpg,webp}`、`/public/assets/dungeon/{xianxia/manifest.json,cg/cg_prologue.{jpg,webp}}`、`/assets/npc/b_01.png`。均见 `MISSING-ASSETS.md`。

## 3. 矩阵结果表（三主视口 1440 / 768 / 390）

> 记法：`√` = PASS；`{vp}` 分别取 `1440` / `768` / `390`；截图均在 `docs/review/w6/W6-08/shots/`。控制台列为 `JS错误 / 资源404`（资源 404 详见 §2）；横向溢出三档均 `scrollWidth==innerWidth`。

| 场景 | 1440×900 | 768×1024 | 390×844 | 复现步骤（三档同流程） | 控制台 JS/资源 | 横向溢出 | 截图 |
|---|---|---|---|---|---|---|---|
| 标题页 | √ | √ | √ | 打开 `index.html`，核对版本 `v0.4.0`、主菜单按钮 | 0 / 1 | 无 | `{vp}_01-title.jpg` |
| 启航 / 身份 | √ | √ | √ | 标题「启航」→ 首局身份层；未选性别按钮禁用，选性别+填名后可点「启航·落第一笔」 | 0 / 2 | 无 | `{vp}_02-first-run.jpg` |
| 命格三选一 | √ | √ | √ | 身份确认后出现「命格·三选一」，可确认/跳过 | 0 / 1 | 无 | `{vp}_03-fate.jpg` |
| 首卡 / 出身卡 | √ | √ | √ | 确认命格后落「出身·进门」；选第一项→落章→「继续」→「第一笔已落」 | 0 / 0 | 无 | `{vp}_04-first-card.jpg`、`{vp}_05-first-card-result.jpg`、`{vp}_06-first-run-next.jpg` |
| 测灵根 | √ | √ | √ | 「去广场·测灵根」→ 按手于石上 → 灵根卡（五行/纯度/本命法器）→ 收起 | 0 / 1 | 无 | `{vp}_07-spirit-before.jpg`、`{vp}_08-spirit-after.jpg` |
| 舆图 / 首小时引导 | √ | √ | √ | 从广场回舆图，检查底栏六行动与首小时引导节点 | 0 / 1 | 无 | `{vp}_09-map.jpg` |
| 因果账 | √ | √ | √ | HUD「因果」打开因果账（空账提示/问心/操作说明）→ Esc 收起 | 0 / 0 | 无 | `{vp}_10-ledger.jpg` |
| 六行动（静/游/访/营/探/休） | √ | √ | √ | 舆图底栏逐个点开六行动，每个均出现 3 个 `[data-aopt]` 选项；静修额外走完一次结算，年份推进 | 0 / 0 | 无 | `{vp}_13-action-{seclude,travel,visit,work,explore,rest}.jpg`、`{vp}_13-action-settle.jpg` |
| 人物面板 | √ | √ | √ | HUD「人物」打开人物页（属性/灵根/账页/页签）→ Esc | 0 / 1 | 无 | `{vp}_11-bio.jpg` |
| 人物栏 | √ | √ | √ | 点击人物栏开合按钮，检查人物栏与近事内容 | 0 / 0 | 无 | `{vp}_12-people-rail.jpg` |
| 丹道 | √ | √ | √ | 舆图热点「炼丹房」→ 炼丹房·丹道 → 选第一方（疗伤丹）→ 实际开炉一次（成/败结算均正常）→ Esc | 0 / 2 | 无 | `{vp}_14-alchemy.jpg`、`{vp}_14-alchemy-recipe.jpg`、`{vp}_14-alchemy-craft.jpg` |
| 云游 · 御剑 | √ | √ | √ | 标题「云游·御剑」→ 等加载完成 → 顶栏/技能数 → 见闻册开合 | 0 / 1 | 无 | `{vp}_24-yujian.jpg`、`{vp}_24-yujian-journal.jpg` |
| 后山 · 五景 | √ | √ | √ | 标题「后山秘境」→ 等加载完成 → 五景按钮/观景录开合（768/390 抽检切景生效） | 0 / 1 | 无 | `{vp}_25-shijing.jpg` |
| 剑狱 · 附录 | √ | √ | √ | 直达 `dungeon.html`，canvas 与操作提示渲染（390 竖屏显示横屏提示） | 0 / 6（镜像缺 dungeon 素材） | 无 | `{vp}_26-dungeon.jpg` |
| 图鉴 | √ | √ | √（绕过遮挡后） | 舆图「更多」→「图鉴」→ 打开图鉴/百册；390 见 §4 的遮挡 P1 | 0 / 0 | 无 | `{vp}_15-codex.jpg` |
| 结局 / 大限 | √ | √ | √ | 把当前世推进到寿元终点 → 心魔三问（可跳过）→ 大限页/寿尽渲染 | 0 / 1–2 | 无 | `{vp}_16-heartq.jpg`、`{vp}_17-ending.jpg` |

### 补充视口（1920 / 2560 / 1366 / 820 / 1100）

均通过标题页 → 启航身份 → 命格三选一 → 首卡：**5/5 PASS**，无 JS 错误、无横向溢出；控制台资源 404 仍仅为 §2 缺素材。证据：`shots/{1920,2560,1366,820,1100}_01..04-*.jpg`。

### 专项矩阵（存档 / 旧档 / 坏档 / 环境）

| 专项 | 结果 | 要点与证据 |
|---|---|---|
| 存档台：三档存入/删除 | PASS | 档位 1 存入成功、档位 2 删除后为空；`shots/1440_18-save-desk.jpg`、`1440_18-save-slot-stored.jpg`、`1440_18-save-slot-deleted.jpg` |
| 自动备份/恢复 | PASS | 自动备份 1 份，恢复后回标题主档可读；`1440_18-save-backup.jpg`、`1440_18-save-backup-restored.jpg` |
| 导出下载 / 粘贴导入 / 坏导入拒绝 | PASS | 下载文件名 `灵墟-命簿-16岁.json`；修改 JSON 导入后 name/year 生效；坏 JSON 被拒且主档保持 `year=33`；`1440_18-save-export.jpg`、`1440_18-save-imported.jpg` |
| 旧档迁移 0.2.0 / 0.3.0 / 0.3.1 / 0.4.0 | 4/4 PASS | 标题「继续命途」可用，摘要识别；进入 `scenes.html` 后 name/year 保留、未知字段保留、`saveVersion` 升到 2、人物面板可开；`1440_19-old_{020,030,031,040}-*.jpg` |
| 坏档：截断 JSON / 非法 JSON / 空对象 | 3/3 PASS | 标题不白屏、进主体按新档（year=16）处理、坏档原文留底 `lingxu.save.corrupt.v1`；`1440_20-bad_{truncated,invalid,empty}-*.jpg` |
| 超长文本 / 未知字段 | PASS | 1200 字名字、超长编年史不崩、人物面板可开；未知顶层/生命字段保留；`1440_20-bad-oversize.jpg` |
| 坏主档 + 自动备份恢复 / 槽位恢复 | PASS | 自动备份优先恢复；无备份时从槽位恢复且留底；`1440_20-bad-recover-backup.jpg`、`1440_20-bad-recover-slot.jpg` |
| 离线（Service Worker） | PASS | SW 激活，缓存 37 条；断网重开标题仍可交互并显示离线提示；断网直达已缓存 `scenes.html` 正常加载；`1440_21-offline-title.jpg`、`1440_21-offline-scenes.jpg` |
| 弱网（80kbps / 450ms 延迟） | PASS | 首屏可交互约 25.5s，文字/按钮可读，不白屏、无 JS 错误；`1440_21-weak-title.jpg` |
| 缩放 100% / 125% / 150% | PASS | 125%（有效视口 1152×720/DPR1.25）与 150%（960×600/DPR1.5）标题→首局→命格→首卡均正常，无横向溢出；`1440_22-zoom_125.jpg`、`1440_22-zoom_150.jpg` |
| 减少动效 / 高对比度 / 系统媒体查询 | PASS | 设置面板切换后 `html[data-motion=reduce]` / `html[data-contrast=high]` 生效；`prefers-reduced-motion` 下动画时长 0.001s；`1440_22-reduce-motion.jpg`、`1440_22-high-contrast.jpg`、`1440_22-reduced-media.jpg` |
| 边角：空名 / 超长名 / 特殊字符 | 3/3 PASS | 空名回落「无名」；超长名截 6 字；`<>&"'x` 原样文本渲染且无注入元素；`1440_23-edge-*.jpg` |
| 边角：双击开始 / 连按回车 | PASS | 连续点击启航只出现单张首卡（5 个选项）；首卡连按 Enter 3 次无白屏/无异常；`1440_23-double-start.jpg`、`1440_23-enter-repeat.jpg` |
| 键盘全流程 | PASS | Tab 首焦点落「少年」；数字键 1 选卡、Enter 继续/下一步、Esc 收面板、C 开人物均生效；`1440_23-keyboard.jpg` |
| 浏览器 | Chrome PASS / Firefox PASS / Edge 未测 | Chromium 157 全量通过；Firefox 1440 首屏+身份+命格+首卡通过（`1440-firefox_01-first-card.jpg`）；环境无 Edge 可执行文件，记未测 |

## 4. FAIL 清单（按 P0 / P1 / P2）

### P0（阻断）
- 无。

### P1（明显）
1. **390×844 舆图：「更多」抽屉被首小时引导遮挡，图鉴/成就/命簿点不到**
   - 证据：`docs/review/w6/W6-08/shots/390_15-more-overlap.jpg`；`results.json` 用例 `mobile_more_overlap`（390 / FAIL，`elementFromPoint(#btn-codex 中心)` 命中 `#hour-guide` 内的 `hg-cta`「看入门」）。
   - 复现步骤：390×844 干净档 → 标题「启航」→ 完成身份/命格/首卡/测灵根到舆图 → 让首小时引导「入门 2/7 · 下一步」处于显示状态（窄屏为 `next` 形态，无关闭 ×）→ 点 HUD「更多」展开抽屉 → 点「图鉴」或「成就」。
   - 观察：`#hud-more` 区域约 x=239–378、y=157–585；`#hour-guide` 约 y=338–501，压在抽屉下半（图鉴/成就/命簿行）；按钮中心被 `hg-cta` / `hg-ok` 拦截，点击会打开入门而非图鉴。
   - 绕过：先点「看入门」进面板并「跳过引导」，或等引导步骤推进后抽屉可点。
   - 归属建议：W6-02（`scenes.js`/`style.css` 热文件，需排期）或 W6-06（首小时引导）；本轮只核不改，未动热文件。

### P2（非阻断 / 体验或环境）
1. **本地镜像缺素材导致资源 404（非 JS 错误，MISSING-ASSETS.md 已登记）**
   - 现象：标题 `intro-a-poster.jpg`、主体 `hero_face.png` / `bgm-1..6.mp3` / `ending.mp3` / `s01_gate.jpg` / `pano/alchemy.jpg` / `npc/b_01.png`、剑狱 `xianxia/manifest.json` + `cg_prologue.*` 等返回 404；对应 console 出现 `Failed to load resource` 资源错误，但 JS 未捕获/应用 console 错误均为 0，界面按既有兜底正常显示（剑狱为程序化占位画面）。
   - 处置：不阻塞本地 QA 逻辑结论；需 lead 在完整素材工作区/发布树复核一次（§5）。
2. **大限 / 结局页仍保留顶部「本世目标」条**
   - 现象：大限页为 `.ev-panel`，`updateLifeGoalBar()` 仍显示「本世目标 · 第一幕 · 山门」条（如 `15/80`），出现在大限页上方；三视口均可见（截图 `390_17-ending.jpg`、`1440_17-ending.jpg` 顶部）。
   - 影响：非阻断、无 JS 错误/溢出；观感上像大限页还挂着本世任务条。
   - 处置：是否在 `.lx-final` 隐藏目标条，请 lead 拍板（归 W6-02/W6-05 或下轮小修）。

## 5. 复跑命令

```bash
cd /workspace/repo
# 1) 依赖与构建（本机环境构建产物已核对：标题 v0.4.0 / index-CKLlvKrh.js / index-C8bpnKBU.css）
npm ci --ignore-scripts --no-audit --no-fund
npm run build:all          # 或至少 npm run build 生成主游戏 dist

# 2) 本地静态服务（另开终端）
python3 -m http.server 8765 --bind 127.0.0.1 -d dist

# 3) 跑矩阵 A 自动化（约 9 分钟，产出 results.json + shots/）
python3 docs/review/w6/W6-08/qa_matrix_a.py

# 4) 辅助 Node 门禁（本轮附带跑过）
node scripts/test-save.mjs       # 15 PASS / 0 FAIL
node scripts/test-first-hour.mjs # 88 PASS / 0 FAIL / 1 WARN（Ⅲ-7 accepted）
```

- 矩阵 A 脚本默认使用 `/opt/google/chrome/chrome`，可用 `QA_BASE=http://127.0.0.1:8765 QA_CHROME=...` 覆盖。
- 浏览器覆盖：Chrome（Chromium 157）三主视口全量 + 5 补充视口关键屏；Firefox 1440 冒烟；Edge 因环境无二进制未测。

## 6. 残留待拍板 / 覆盖边界

1. **390「更多」抽屉遮挡**：请 lead 定归属（建议 W6-02 或 W6-06）与修法（提高 `#hud-more` 层级 / 窄屏 `next` 引导加关闭或避让 / 抽屉打开时暂收引导）。
2. **大限页本世目标条**：是否隐藏（P2 观感项）请拍板。
3. **镜像缺素材 404**：请 lead 在完整素材发布树再跑一次 `qa_matrix_a.py`（或按网络面板核对资源 404=0），确认仅镜像裁剪差异。
4. **测试边界（诚实披露）**：
   - 三主视口做了全关键路径深走查；1920/2560/1366/820/1100 仅走标题→首启→命格→首卡四屏关键页。
   - 旧档 0.2.0/0.3.0/0.3.1 为按旧字段形状构造的最小存档夹具（仓库无历史版本真实存档文件），0.4.0 为当前真实首局产物；迁移字段保留/补齐已验证。
   - 弱网/离线为 Chromium 模拟（CDP 限速、`setOffline` + SW 缓存），未做真机蜂窝弱网。
   - 1440 软件渲染下后山切景一次点击 2.6s 内未确认景名变化（768/390 生效），深度切景/演出归 W6-09 复测。
   - 数据口径只引用 R-18-06，本轮未重算内容数量。

## 7. 交付文件

- `docs/handoff/REPORT_W6-08.md`（本报告）
- `docs/review/w6/W6-08/qa_matrix_a.py`（可复跑脚本）
- `docs/review/w6/W6-08/results.json`（145 条原始结果，含逐条 console/overflow/截图）
- `docs/review/w6/W6-08/shots/`（150 张截图）
- 未改 `src/`、`scenes.js`、`scenes.html` 等热文件；工作区仅新增上述证据与报告。
