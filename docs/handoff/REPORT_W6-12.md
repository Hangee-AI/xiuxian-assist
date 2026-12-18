# REPORT W6-12 · 商店实机图与 capsule 素材包

> 2026-12-18 · 分支 `deliver/W6-12`（基于 `origin/main = df151f0`，代码 `d73fd8c`）
> 执行范围：线上 0.4.0（https://xiuxian1-a10.pages.dev）重拍实机图 14×2=28 张；胶囊/头图/库资产规格与生图 brief；未改 main、未跑 build/vite/release-check/publish、未部署。

---

## 0. 结论

- **实机图**：14 个画面 × 1440×900 / 390×844 = **28 张** 已按线上 v0.4.0 重拍，命名带 `v0.4.0` 与分辨率，全部 0 console error、390 无横向滚动；`check-store-assets.mjs` **28/28 PASS**。
- **P-27 替换**：`docs/packaging/P-27-store-page-design.md` 的 v0.3.0 旧图链接全部改为 `store-assets/screenshots/*-v0.4.0-*`（28 条链接），旧图保留在 `docs/review/P-20/` 作历史；替换清单 `docs/packaging/store-assets/SCREENSHOT-REPLACEMENTS.md`（28 行旧→新）。
- **capsule 素材包**：只交规格与需求，未生成/未提交任何 AI 图或成品；7 个素材位全部 `PENDING_USER_ART`。规格 `store-assets/CAPSULE-ASSETS-SPEC.md`、生图 brief `store-assets/CAPSULE-GEN-BRIEF.md`。
- **数字口径**：对外文案/文档已切到 R-18-06（687 / 265 / 44（栏27/NPCS11）/ 42 / 46 / 54 / 244 / 190 / 324,488 / 118卡 / 纯读65 / 含决策81（实读71/87）/ 0.13%）；637、588 等旧口径作废。
- **阻塞/缺口**：线上 0.4.0 未部署 `assets/endings/*`，S11「结局 CG」当前只能拍到线上真实的大限落款占位图，**不是 CG**；需发布树补齐 endings 后按同路径重拍（见 §4）。胶囊美术 7 项待用户侧出图（按卡面约定）。

---

## 1. 拍了什么

抓拍时间：2026-12-18（Asia/Shanghai）；线上指纹：

| 项 | 值 |
|---|---|
| 站点 | `https://xiuxian1-a10.pages.dev` |
| 入口 JS / CSS | `index-CKLlvKrh.js` / `index-C8bpnKBU.css` |
| 入口 JS 含 `0.4.0` | `true` |
| `scenes.js` SHA-1 | `2a5b840b2e0f9f3240cf648008ffe8bf1e53bf59`（2,649,209 bytes） |
| 抓拍清单 | `docs/packaging/store-assets/capture-manifest.json`（28 条，含 SHA-256 / 复现路径 / 0 console error） |
| 逐图说明 | `docs/packaging/store-assets/SCREENSHOTS.md` |
| 抓拍脚本 | `docs/packaging/store-assets/tools/capture-live-shots.py` |
| 合法演示存档 | `docs/packaging/store-assets/tools/make-states.mjs`（只读调用 `src/life.js` / `src/codex.js`） |
| 校验脚本 | `docs/packaging/store-assets/tools/check-store-assets.mjs`（结果 34 OK / 0 FAIL） |

| 编号 | 画面 | 卖点短句（≤20字） | 1440×900 | 390×844 | 状态 / 备注 |
|---|---|---|---|---|---|
| S01 | 标题页 | 十六岁上山，一世的账本 | `p20-s01-title-v0.4.0-1440x900.png` | `p20-s01-title-v0.4.0-390x844.png` | READY；全新存档，页脚 v0.4.0 |
| S02 | 舆图 · 六行动 | 一年一格，六种行动花同一份寿元 | `p20-s02-map-v0.4.0-1440x900.png` | `p20-s02-map-v0.4.0-390x844.png` | READY |
| S03 | 事件卡（炉边那碗药） | 每个选择都写进命簿 | `p20-s03-event-v0.4.0-1440x900.png` | `p20-s03-event-v0.4.0-390x844.png` | READY；生产卡片 `lg_med_open` |
| S04 | 因果账 | 欠恩仇约都记到期年 | `p20-s04-ledger-v0.4.0-1440x900.png` | `p20-s04-ledger-v0.4.0-390x844.png` | READY |
| S05 | 到期回响（裴七） | 到期的账会自己找上门 | `p20-s05-echo-v0.4.0-1440x900.png` | `p20-s05-echo-v0.4.0-390x844.png` | READY；见 §5 说明 |
| S06 | 命格三选一 | 命格三选一，一长一短 | `p20-s06-fate-v0.4.0-1440x900.png` | `p20-s06-fate-v0.4.0-390x844.png` | READY |
| S07 | 试炼斗法 | 试炼斗法，招式与气血压上 | `p20-s07-duel-v0.4.0-1440x900.png` | `p20-s07-duel-v0.4.0-390x844.png` | READY |
| S08 | 丹道 · 丹房 | 丹道制符，开炉前先看火候 | `p20-s08-craft-v0.4.0-1440x900.png` | `p20-s08-craft-v0.4.0-390x844.png` | READY |
| S09 | 云游 · 御剑 | 御剑云游，一张山水三段路 | `p20-s09-yujian-v0.4.0-1440x900.png` | `p20-s09-yujian-v0.4.0-390x844.png` | READY |
| S10 | 后山秘境 | 后山五景，入山寻物 | `p20-s10-backhill-v0.4.0-1440x900.png` | `p20-s10-backhill-v0.4.0-390x844.png` | READY |
| S11 | 结局 CG / 大限 | 大限判词，从账本里长出来 | `p20-s11-ending-v0.4.0-1440x900.png` | `p20-s11-ending-v0.4.0-390x844.png` | **READY（但线上 CG 资源缺失，当前为落款占位）**，见 §4 |
| S12 | 图鉴 | 跨世图鉴，见过就不再丢 | `p20-s12-codex-v0.4.0-1440x900.png` | `p20-s12-codex-v0.4.0-390x844.png` | READY；滚动到旧册「244 / 去重 190」，见 §5 |
| S13 | 人物 | 人物命簿，谁在山上记着你 | `p20-s13-people-v0.4.0-1440x900.png` | `p20-s13-people-v0.4.0-390x844.png` | READY |
| S14 | 渡劫台 · 第一问 | 渡劫三问，问的是你自己 | `p20-s14-trib-v0.4.0-1440x900.png` | `p20-s14-trib-v0.4.0-390x844.png` | READY |

**复现方式**：每张记录均在 `capture-manifest.json` 中有 `source_url`、`state`、`repro_path`；通用步骤为 `make-states.mjs` 生成合法演示存档 → 线上对应 URL 写入存档 → 关闭目标/首小时提示（事件/回响/斗法/大限按脚本内生产页面 API 进入）→ 截图。全部使用线上真实页面；未用旧版截图、美术验收页或开发页面；未改界面数字、未合成画面。

**已知画面观感（保留线上真实 UI，未 CSS 修改）**：
- 0.4.0 新增的「本世目标」条在 390 舆图会压到底部行动区上沿（S02 390），建议 UI 侧确认。
- 0.4.0 事件卡 `.ev-panel > .ev-body` 为 `flex:0 1 auto; min-height:0`（`scenes.html:717`），内容超出时正文区会被压扁；只含立绘无正文的账卡（如陈执事 `lg_lg_med_due_0`）立绘区实测被压到 11px，因此 S05 改拍有正文 + 2 选项的裴七回响卡。
- S03 事件卡正文底部有 20px 渐隐（`.ev-body.more` 可滚动提示），是线上原生表现。

---

## 2. 替换了哪些旧图

- P-27 中 **28 条** v0.3.0 截图链接已全部替换为 v0.4.0 新图；旧文件 28 张保留在 `docs/review/P-20/` 作历史，不再被 P-27 引用。
- 完整 28 行旧→新对照：`docs/packaging/store-assets/SCREENSHOT-REPLACEMENTS.md`。
- 关键差异：
  - **S01**：v0.3.0 旧图 → 新图使用全新存档（无旧档继续进度），页脚明确 v0.4.0。
  - **S05**：旧图陈执事账卡 → 新图「裴七的一枚旧铜钱」第二幕回响（规避 0.4.0 线上立绘压扁问题；见 §5）。
  - **S11**：旧图来自本地预览的结局 CG → 线上 0.4.0 未部署 endings，新图为大限落款占位；**CG 补齐前不能当结局 CG 商店图用**（见 §4）。
  - **S12**：旧图含 317/263 新玩法合计 → 新图滚到「旧册 · 十类 244 项 · 去重 190」，对外只露 R-18-06 的 244 / 190 口径（见 §5）。
- P-27 的数字/文案同步切换到 R-18-06（687 / 265 / 44（栏27/NPCS11）/ 42 / 46 / 54 / 244 / 190 / 324,488 / 118 卡 / 纯读 65 / 含决策 81（实读 71/87）/ 0.13%）；637 / 588 / 261,185 / 113 张 / 21,876 / 49 分 / 64 分等旧口径移除（仅保留「588 与 637 作废」说明）。

---

## 3. Capsule 需求清单（只交规格；0/7 成品）

规格与需求：`docs/packaging/store-assets/CAPSULE-ASSETS-SPEC.md`
生图 brief：`docs/packaging/store-assets/CAPSULE-GEN-BRIEF.md`

| # | 资产 | 上传尺寸 | 派生 QA | 文案层 | 分层交付 | 状态 |
|---:|---|---|---|---|---|---|
| C-01 | Main Capsule 主图 | 1232×706 | 616×353 | 仅「灵墟」+「墟」印；安全边 ≥64 | PSD（分层 + 隐藏安全区参考）+ 字标/印 SVG | PENDING_USER_ART |
| C-02 | Small Capsule 小图 | 462×174 | 231×87 / 184×69 / 120×45 | 同上；120×45 仍可辨 | PSD + SVG | PENDING_USER_ART |
| C-03 | Header Capsule 头图 | 920×430 | 460×215 | 同上；无边距 <44 | PSD + SVG | PENDING_USER_ART |
| C-04 | Library Capsule 库胶囊 | 600×900 | 300×450 | 同上；靠上 ≥48 | PSD + SVG | PENDING_USER_ART |
| C-05 | Library Hero 库主页图 | 3840×1240 | 1920×620 | **零文字**；中心安全区 860×380 | PSD（无字） | PENDING_USER_ART |
| C-06 | Library Logo 库徽标 | 1280×720 透明 | 256×144 / 128×72 | 字标 300px + 印 148×148 | **SVG 母版** + PSD + 透明 PNG | PENDING_USER_ART |
| C-07 | Community Icon 社区图标 | 184×184 | 64×64 / 32×32 | 单字「墟」112×112 | SVG + PSD + PNG | PENDING_USER_ART |

需求要点（详见 spec）：
- 每个成品必须交可编辑 PSD（`BG_* / ART_* / FX_* / TXT_Wordmark_灵墟 / ART_Seal_墟 / GUIDE_SafeArea`，字标/印独立层不烘焙）；Logo 与社区图标另交 SVG 矢量母版；C-01–C-04 另交独立字标/印 SVG。
- 色板沿用 H-01 token：深墨 `#05070c/#080c12`、青绿 `#4f7f78/#7fb3a8/#1e3a38`、暗金 `#e8c98a/#f7e3b6`、朱砂 `#b23b32`、暖灯 `#e0b36a`、主字 `#f2e6c9`；标题宋体 400、字距 0.16em。
- 禁止副标/宣传句/英文大标题/日期/价格/平台标识；禁止把 AI 图标注或冒充实机截图。
- AI 披露与 P-02 §4-Q7 / P-04 §2 一致（spec 与 brief 均引用原句「本作在开发中使用生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型」）；若 capsule 由 AI 出图，需在 P-04 台账补生成记录与授权，按平台条款处理生成标识。
- 本任务**没有生成任何 capsule 图**；`store-assets/capsule/` 目录未交付成品，校验脚本显示 `PENDING 0/7`。

---

## 4. 缺什么 / 阻塞

1. **线上 0.4.0 缺少 ending CG 资源（S11 阻塞）**：
   - 线上 `https://xiuxian1-a10.pages.dev/assets/endings/ending-fall-v1.jpg` 返回 `200 text/html`（SPA 回落 23,726 B），不是 JPEG。
   - 发布仓库 `origin/main`（`efbdd46`，即应用构建树）里没有 `assets/endings/*`；而 `xiuxian-assist` 仓库 `public/assets/endings/` 有 8 个已跟踪文件。
   - `scripts/publish.sh:80` 补图目录为 `for d in beasts npc pano scenes cg video voice hero; do`，**漏了 `endings`**。
   - 影响：S11 只能拍到线上真实的大限落款占位图；**商店页不能把它标成「结局 CG」**。需发布树/`publish.sh` 补 `endings` 后按同文件名重拍 S11。
2. **胶囊/头图/库资产成品 0/7**：按卡面由用户侧生图/设计侧出图；W6-12 只交规格与需求清单，未交成品或 AI 图。
3. **0.4.0 UI 观感（建议交 UI/W6-01 侧确认，本次不改源码）**：
   - 事件卡 flex 布局把无正文账卡立绘压到 11px（`scenes.html:717`）；S05 已改用裴七卡规避，但陈执事账卡在真实玩家侧仍可能显示异常。
   - 390 舆图「本世目标」条压到底部行动区上沿（S02 390）。
   - 图鉴面板同时显示 `旧册 244/190` 与 `新玩法 73 项 / 全册 317/263`；与 R-18-06 对外口径 244/190 不一致。S12 已滚动到旧册段规避，但线上面板本身仍显示 317/263。
4. **P-23 预告片/短视频**：仍 PENDING，不在 W6-12 范围。
5. **待 lead 定**：S11 补齐前是否暂不上商店页「结局 CG」位、是否接受 0.4.0 当前 UI 观感重拍等。

---

## 5. 口径与校验

- 对外数字全部用 R-18-06：事件 **687** · 心事 **265** · 人物 **44**（栏 27 / NPCS 11）· 开篇 **42** · 回响 **46** · 主线 **54** · 图鉴 **244 / 去重 190** · data 中文 **324,488** · 40 世中位 **118 卡 / 纯读 65 / 含决策 81（实读 71 / 87）** · 重复 **0.13%**；**588 与 637 作废**。
- `node docs/packaging/store-assets/tools/check-store-assets.mjs` 结果：`34 OK, 0 FAIL -> PASS`；校验包含：
  - 28 张 PNG 存在、尺寸 1440×900 / 390×844、命名含 `v0.4.0` 与分辨率、≥40KB 且 ≤8MB；
  - manifest 28 条唯一、SHA-256 匹配、`console_errors=0`、`source_url` 指向线上域名、无横向 overflow 警告；
  - P-27 28 条截图链接全部指向 v0.4.0 且文件存在，无 v0.3.0 链接，无旧口径数字；
  - capsule 规格含 7 个尺寸、PSD/SVG/安全区/构图/文案层/PENDING 标注及 P-02/P-04 披露原句；brief 存在；capsule 成品 0/7（PENDING）。
- 抓拍期间 28 张均 `console_errors=0`；390 全部 `scrollWidth <= innerWidth`。

---

## 6. git ls-remote 证明

首次提交 `e230ddc` 推送 `deliver/W6-12` 成功后，执行：

```text
$ git ls-remote origin refs/heads/main refs/heads/deliver/W6-12
e230ddc823b9ca9b25fa366acd6b4385d2eabdc2	refs/heads/deliver/W6-12
df151f0733ffdf13dd9b0cf81448916da5b4fdef	refs/heads/main
```

- `deliver/W6-12` 已存在于远端（首次推送为快进新建分支，无 force-push）；`main` 仍是 `df151f0`（未被改动）。
- 本报告 §6 的追加提交只更新证明文本，随后同样快进推送到 `deliver/W6-12`；`main` 保持不变。
