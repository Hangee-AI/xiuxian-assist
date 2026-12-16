# REPORT_K-20R · 合规收口（12+ / 健康忠告 / 协议隐私 / 第三方授权 / 唯一配置）

> 基线：`deliver/H-03W` @ `7000261`（来自 `/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/H-03W/deliver-H-03W.bundle`）
> 分支：`deliver/K-20R`
> 日期：2026-12-17
> 边界：只改合规/关于/设置相关文件 + 新增配置；未碰玩法、数值、`src/life.js`、事件/数据文件；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署。

---

## 0. 先看结论

1. **基线里没有 `js/legal.js` 与 `js/boot.js`**：仓库根没有 `js/`，前端源码在 `src/`。基线实际合规文本只有两处内联在面板里（`src/main.js:590-591` 说明、`src/scenes.js:8499` 游戏内设置说明），首屏完全没有 12+、健康游戏忠告、协议/隐私/第三方入口。**没有死代码 `boot.js` 可删**；「12+ 没接进运行时」的实质是文案只在二级说明里，本轮已把它真正接到首屏、设置、说明、制作名单、游戏内设置。
2. **新增唯一配置 `src/legal-config.js`**：运营主体/发行方/备案号/版号状态/联系邮箱/地址/生效日期全部留 `TODO(用户填写)`，不编造。填这一处，五处界面一起生效。
3. **首屏真显示**：右上常驻 `12+ 适龄提示` 徽标；底部可关闭的健康游戏忠告横幅（记住关闭状态，可再次打开）；页脚 5 个入口（适龄/健康/用户协议/隐私政策/第三方授权）打开同一「合规与授权」面板（5 个标签页，× / 遮罩 / Esc 关闭）。
4. **设置/说明/制作名单/游戏内设置都接上**：标题页设置面板首屏可见「合规与授权」入口；说明面板加运营主体/合规入口；制作名单加发行运营/引擎 MIT/字体 OFL；游戏内「命簿 → 设置」新增可折叠的合规段（含 AI 披露）。
5. **授权台账对齐**：新增 `docs/packaging/K-20R-rights-ledger.md`：H-03 15 张逐项（seed + PNG/JPG 双份 + 60 张派生）、H-04R 10 张草稿与结论、DreamShaper-8 = CreativeML OpenRAIL-M、LCM LoRA = openrail++（更正 H-03 的 MIT 记录）、**SDXL-turbo 标红不可商用/不进交付**、字体 OFL 1.1、其它第三方组件与未确认风险。
6. **门禁全绿**：validate ERROR 0 · ledger 222 · duel 115 · alchemy 125 · shijing 125 · fates 87 · codex 80 · actions 75 · first-hour 88/0/1 · endings 41 · save 15 · check-chain OK。
7. **1440/390 截图通过** + 交互断言通过；pass-2 从没看过的人视角复核首屏与设置：不挡操作、不烦人、找得到。

---

## 1. 改动文件

| 文件 | 性质 | 内容 |
|---|---|---|
| `src/legal-config.js` | 新增 | 合规唯一配置：age(12+)、health 四句、agreement、privacy、thirdParty（字体/three/pixelfx/Vite-esbuild/aholo、DreamShaper-8/LCM/SDXL 红牌、AI 披露）、operator 占位、effectiveDate 占位 |
| `src/legal.js` | 新增 | 纯 HTML 组装 + 面板标签切换 + 首屏徽标/横幅挂载 + 游戏内可折叠合规段（复用 scenes.html 现有类） |
| `src/main.js` | 修改 | 接入 `openLegal` / `mountTitleLegal` / 全局 `[data-legal-open]` 委托；设置顶部、说明、制作名单加合规入口；说明中的隐私/适龄改为配置口径；制作名单加运营主体占位与字体/引擎许可 |
| `src/scenes.js` | 修改（仅 2 处） | 顶部 import 配置与 `legalSettingsHtml`；`settingsBody` 的「说明」段更新版本到配置并追加合规段（含健康忠告/协议/隐私/第三方/AI 披露）。未改任何玩法逻辑 |
| `src/style.css` | 修改 | 追加 K-20R 样式：12+ 徽标、健康忠告横幅、页脚合规入口、合规面板/标签页/文档、占位符标记、移动端/矮屏横屏适配、减少动效 |
| `index.html` | 修改 | 首屏加入合规页脚入口、12+ 徽标节点、健康忠告横幅节点；高对比度样式补齐合规选择器 |
| `docs/packaging/K-20R-compliance-audit.md` | 新增 | 基线现状逐条表（文件行号）+ 改动后显示表 + 实测 |
| `docs/packaging/K-20R-user-checklist.md` | 新增 | 只有用户能填的配置字段 + 发行前需用户拍板/留档材料 |
| `docs/packaging/K-20R-rights-ledger.md` | 新增 | 授权台账对齐（H-03/H-04/H-04R、字体、PNG/JPG 双份、SDXL 红牌、第三方组件、隐私事实、AI 披露） |
| `docs/handoff/REPORT_K-20R.md` | 新增 | 本报告 |

未触碰：`src/life.js`、`src/data_*.js`、`src/duel.js` / `alchemy.js` / `fates.js` / `codex.js` / `shijing.js` 等玩法与数据文件；未改打包脚本。

---

## 2. 关键设计说明

### 2.1 唯一配置与占位

`src/legal-config.js` 导出 `LEGAL_CONFIG` + `LEGAL_PLACEHOLDER = 'TODO(用户填写)'`。所有界面用 `fillFields()` 替换 `__OPERATOR__` / `__CONTACT__` / `__EFFECTIVE__` / `__ICP__` / `__APPROVAL__`，占位值统一渲染为橙色虚线下划线（`.legal-todo`），一眼可查。**没有编造主体名、备案号、版号、邮箱或生效日期。**

### 2.2 不挡操作 / 可关闭 / 可再次打开

- 健康忠告横幅：`position:absolute` 贴底、无遮罩、不拦截主菜单点击；× 关闭后写 `localStorage['lingxu.legal.health.v1']='1'`，刷新保持关闭；可从页脚「健康游戏忠告」、12+ 徽标、设置、说明随时再次打开（面板）。
- 12+ 徽标：常驻右上，点击打开「合规与授权 → 适龄提示」。
- 合规面板：`showPanel` 复用既有对话框（role=dialog / 焦点管理 / Tab 循环 / Esc / 遮罩 / ×）。5 个标签：适龄提示、健康忠告、用户协议、隐私政策、第三方授权；底部固定显示运营主体/联系邮箱/生效日期/备案号/版号占位。
- 高对比度、减少动效、大字号均沿用现有机制；合规元素补了高对比度选择器。

### 2.3 打包包含（不是「被忽略」）

- 标题页：`index.html` → `src/main.js`（Vite / `build-standalone.mjs`）→ 静态 import `legal-config.js`、`legal.js`，必然进入 bundle。
- 2D 主体：`src/scenes.js`（`build-standalone.mjs` / `build-4399.mjs` / Vite）→ 静态 import 同上，必然进入 bundle（实测 `npx esbuild src/scenes.js --bundle` 成功产出含合规文案的 3.4MB 包）。
- 项目没有单独的合规文件清单或忽略列表；`build-4399.mjs` 只用 `src/scenes.js` + `src/pano.js`，游戏内设置的合规段随 `scenes.js` 一起进包。

### 2.4 AI 披露口径

`src/legal-config.js` 的 `thirdParty.aiDisclosure` 与 `docs/packaging/P-02-steam-page.md` Q7、`P-04-assets-ai-legal.md` §2 同事实口径：预生成、运行时不调用 AI、无真人配音/无声音克隆、不模仿在世艺术家具体作品、不含第三方 IP 角色。游戏内「第三方素材与字体授权」页可直接查看。

### 2.5 授权台账

- H-03：15 张入库（12 场景 + 3 keyart）+ 1 张候选未入库，逐项 seed + PNG/JPG + 派生路径；模型 DreamShaper-8（CreativeML OpenRAIL-M）+ LCM LoRA（openrail++）。
- H-04R：10 张草稿（5 头像 + 3 图标 + 1 CG + 1 场景），合法可商用但 0 张可直接上架；分支未合入当前基线。
- **SDXL-turbo：Stability AI Non-Commercial Research Community License，标红「不可商用 / 不进交付」**；H-04 草稿与对照图不得进包/上线。
- 字体：Noto Serif SC 子集 OFL 1.1，需随包保留 OFL 全文（基线快照无 `public/assets/fonts/`，需完整工作区核对）。
- PNG/JPG 双份与响应式派生同源同许可，不得单独再分发。

---

## 3. pass-2（没看过的人视角）与截图

截图（1440×900 / 390×844）：
- `shots/title-1440.png` / `title-390.png`：首屏 12+ 徽标 + 底部健康忠告 + 页脚合规入口。
- `shots/legal-age-*`、`legal-health-*`、`legal-agreement-*`、`legal-privacy-*`、`legal-third-*`：面板 5 页（含占位符橙色标记）。
- `shots/settings-*`：设置首屏合规入口（1440/390 均在视口内）。
- `shots/about-*`、`credits-*`：说明/制作名单（运营主体占位、字体/引擎许可）。
- `shots/ingame-settings-*`：游戏内 `scenes.html?panel=archive&tab=settings` 的合规段（含展开第三方授权与 AI 披露）。

pass-2 自检：
- 首屏第一眼能看到 `12+ 适龄提示`（右上）与健康忠告（底部），主菜单/「启航」未被遮挡；页脚小字不抢视觉。
- 健康忠告只有首次进入出现，关闭后不再打扰；找得到：页脚「健康游戏忠告」、设置顶部「合规与授权」、说明、制作名单都能再次打开。
- 设置里合规入口在 1440/390 首屏都可见；说明/制作名单可查「谁做的/运营主体（待填）/字体与第三方授权」。
- 1440/390 均无横向滚动（`scrollWidth <= innerWidth`）；面板五个标签页关键词齐全；无 pageerror。

> 截图以临时 esbuild 预览包渲染（`/tmp/preview`，未写入仓库、未产出 dist/构建产物；未跑 `build-*` / `vite`）。

---

## 4. 门禁结果（本轮实测）

| 门禁 | 结果 |
|---|---|
| `validate-content.mjs` | ERROR 0 · WARN 2（与基线同口径） |
| `test-ledger.mjs` | 222 PASS / 0 FAIL |
| `test-duel.mjs` | 115 PASS / 0 FAIL |
| `test-alchemy.mjs` | 125 PASS / 0 FAIL |
| `test-shijing.mjs` | 125 PASS / 0 FAIL |
| `test-fates.mjs` | 87 PASS / 0 FAIL |
| `test-codex.mjs` | 80 PASS / 0 FAIL |
| `test-actions.mjs` | 75 PASS / 0 FAIL |
| `test-first-hour.mjs` | PASS 88 · FAIL 0 · WARN 1（既有 Ⅲ-7 陈执事记忆点 WARN） |
| `test-endings.mjs` | 41 PASS / 0 FAIL |
| `test-save.mjs` | 15 PASS / 0 FAIL |
| `check-chain.mjs` | OK（6 场景全通过） |

交互断言（Playwright，1440/390 双视口）：
- `badge_visible=true`、`badge_text=12+/适龄提示`
- `banner_visible=true`、四句健康忠告齐全、关闭后 `hidden=true`、刷新保持隐藏、再次从页脚打开健康面板
- 五个标签页均可打开且关键词命中、× 可关闭
- 设置符合规入口在视口内（`settings_legal_in_view=true`）
- `no_hscroll=true`、`pageerror=[]`

---

## 5. 交付与 push

共享目录 `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/K-20R/`：
- `K-20R.bundle`（含 `deliver/H-03W` 基线与 `deliver/K-20R` 完整提交）
- `REPORT_K-20R.md`
- `K-20R-compliance-audit.md`
- `K-20R-user-checklist.md`
- `K-20R-rights-ledger.md`
- `SHA256SUMS.txt`
- `shots/`（1440/390 截图）

**push 记录（如实记录，未自动重试）**：尝试 `git push https://github.com/Hangee-AI/xiuxian-assist.git deliver/K-20R:refs/heads/deliver/K-20R`，失败返回：
`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` / `The requested URL returned error: 403`（exit 128）。按任务要求 **403 即停，不重试**；token 仅用于本次 push 调用，未写入任何文件、报告、`.git/config` 或磁盘日志（已从输出脱敏）。交付以共享盘 `K-20R.bundle` 为准，可由 lead 在有写权限的环境执行：
`git fetch /trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/K-20R/K-20R.bundle deliver/K-20R:deliver/K-20R && git push origin deliver/K-20R`

---

## 6. 待 lead 定

1. `src/legal-config.js` 中 `TODO(用户填写)` 的 7 个字段（主体/发行方/备案/版号/邮箱/地址/生效日期）由用户填；详情见 `K-20R-user-checklist.md §1`。
2. 12+ 口径是否与最终发行地区/平台一致；是否需要 ESRB/PEGI 等额外分级。
3. 用户协议/隐私政策当前是依据代码事实起草的**可读版本**，正式上架前是否需法务复核/替换。
4. 字体 OFL 文件与子集化命名（保留字体名）需在完整工作区核对并随包。
5. 其它未确认素材（BGM、视频、全景去水印、GLB/Fab/Meowa/TTS）按 `A-21` + `K-20R-user-checklist.md §2` 补证/替换，**不得写成已清授权**。
6. H-04R 立绘是否采用（0 张可直接上架）；SDXL-turbo 产物一律不进包。
