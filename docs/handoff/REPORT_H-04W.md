# REPORT_H-04W · H-04C 立绘 / 图标接入（5 头像 + 3 图标 + 尺寸分档 + 回退）

- 日期：2026-12-17
- 分支：`deliver/H-04W`（切自 `lingxu/integration` @ `9a1e4f3`；先 cherry-pick H-04C 图资产提交 `adbae57`，再接线）
- 范围：只改接入配置与必要渲染处：`src/scenes.js`、`src/codex.js`、`scenes.html`、`public/assets/npc/h04r/`；未重画图、未改 `src/life.js`、未动事件数据、未跑 `build-*` / `vite` / `release-check` / `publish.sh`。

---

## 给用户的三行话（请用户转给 lead）

- 交了：把 H-04C 的 5 张头像（陈执事 / 守剑人 / 青梧 / 白棠 / 宗主）和 3 个图标（丹药 / 符箓 / 剑意）按 `h04r-<key>.jpg|png` 约定落到 `public/assets/npc/h04r/`，`H04R_PORTRAITS.ready` 置 `true`；头像接入人物面板 / 事件卡立绘位 / 大限与离山登场，图标接入丹道产物、制符产物、剑意卡面与图鉴条目。
- 自检：全部门禁保持（validate ERROR 0 · ledger 222 · duel 115 · alchemy 125 · shijing 125 · fates 87 · codex 80 · actions 75 · first-hour 88/0/1 · endings 41 · save 15 · check-chain 0）；1440/390 截图各一组（人物面板、带立绘真实事件卡），缺图回退链实测通过。
- 想请 lead 定：无阻塞项；`src/codex.js` 与丹道渲染处为最小图标接入，A-19F2 若改同处按文件边界保留双方改动（见 §5）。

---

## 1. 做了什么

1. **H-04C 图 rebase 到 integration**：`git cherry-pick adbae57`（H-04C 的成图与报告进入 `docs/art/gen/h04c/`，含 5 头像、3 图标、戒尺层、拼版与 manifest；H-04R 旧底图未带入本卡）。
2. **资产落位 `public/assets/npc/h04r/`**（24 个文件）：
   - 头像（1024 / 256 / 40 三档）：`h04r-chen`、`h04r-nvzi`（守剑人）、`h04r-qingwu`、`h04r-baitang`、`h04r-zongzhu`，`<key>.jpg` / `<key>-256.jpg` / `<key>-40.jpg`。
   - 图标（1024 / 256 / 40 三档，保留透明）：`h04r-icon-pill`、`h04r-icon-talisman`、`h04r-icon-sword`，`.png` / `-256.png` / `-40.png`。
   - 256 / 40 派生由 H-04C 1024 原图 Lanczos 缩放；不重画、不裁脸、不改原图。
3. **`src/scenes.js` 配置与渲染接线**：
   - `H04R_PORTRAITS.ready = true`；五个新 slot 映射 `art`（`elder_danfeng.png` / `b_06.png` / `c_01.png` / `c_03.png` / `zongzhu.png`）；`hero` / `shen` / `zhao` 无 H-04C 图时保持旧立绘路径，不硬挂空图。
   - 新增 `H04R_ICONS` 配置与 `portraitAttrs()` / `portraitSrcset()` / `iconHtml()`：统一输出 `srcset`（40w / 256w / 1024w）、`sizes`、`loading="lazy"`、`decoding="async"`；列表用 40/256，面板 `src` 为 1024 原图并按 DPR 走 `srcset`，事件卡立绘位 128px 用 256 起步，不把 1024 原图塞进列表。
   - 头像接入：人物面板列表 `.bp-face`（40/256）、人物详情 `.pp-art`（面板档）、事件卡立绘位（256/1024）、侧栏 `.pr-face`（40/256）、同行者、NPC 列、大限 / 离山页「见过的人」登场块（按亲疏取最多 3 位，且仅显示本世见过的人）。
   - 图标接入：丹道 / 制符配方卡、丹匣符囊产物列表、成丹 / 成符结果、图鉴 `g3_recipe` / `g3_product` / 旧册方术 / 残页相关条目（`src/codex.js`）；剑意：事件卡选项与结算 chip、斗法「攻」卡、剑冢、人物面板剑与伤、后山战绩。剑意丹 / 剑意符额外带剑意小标。
4. **回退（不空框、不裂图）**：
   - 头像链：`h04r` → `data-fb` 旧 `./assets/npc/<art>` → 现有占位（`立绘暂缺` / 首字 `.noart` / 列表首字）。修复了 fallback 判断用绝对 `this.src` 与相对 `data-fb` 比较导致二次失败仍反复赋值的问题，改为比较 `getAttribute('src')` 并清空 `data-fb`。
   - 图标链：图片 `onerror` 自摘，露出 `<i>` 字形占位（丹 / 符 / 剑），不出现裂图或空框。
5. **样式（`scenes.html`）**：`img.h04r` 统一收旧纸色与轻微降饱和，让白底头像落进深色界面不刺眼；`.lx-ico` 图标盒与字形占位；`.end-cast` 大限 / 离山登场排布（含 560px 以下竖排 label 与 60px 头像档）。

---

## 2. 尺寸分档与引用位置

| 用途 | 档位 | 实际引用 |
|---|---|---|
| 人物详情 / NPC 列 / 左上主角头像 | 面板原图 1024（`src=1024` + `srcset` 40/256/1024） | `panelPerson` `.pp-art`、`panelCast` `.pp-art`、`npcSlot` `.npc-art`；主角无 H-04C 图走旧 `hero_face.png` |
| 列表 / 同行 / 事件卡立绘位 / 大限登场 | 256（`src=256` 或 40；`srcset` 40/256/1024） | 事件卡 `shot` 128px 选 256；`panelFolk` 62px；大限 / 离山 `.end-cast` 72px |
| 40px 缩略图 | 40 | 人物面板 `.bp-face` 34px、侧栏 `.pr-face` 30px（`sizes` 指向实际显示尺寸，1x 选 40 档） |
| 丹道 / 制符产物与配方 | 图标 40 / 256 / 1024，`sizes` 14–32px | `alchListView`、`alchHeatView`、`alchResultView`、`codex.js` 图鉴条目 |
| 剑意卡面 / 图鉴 | 图标 40 / 256 / 1024 | 事件选项 chip、结算 diff、斗法 `cd-act[data-cd=attack]`、剑冢 / 人物面板 / 后山战绩、图鉴剑意丹/剑意符/残页 |

实测（Playwright，1440 & 390）：
- 人物列表 34px：`currentSrc = h04r-chen-40.jpg`（40 档）；
- 事件卡 128px：`currentSrc = h04r-baitang-256.jpg`（256 档，`srcset` 含 1024w）；
- 丹道产物 / 图鉴图标：`currentSrc = *-40.png`（小尺寸档，`srcset` 含 256/1024）。

---

## 3. 视觉自查（1440 / 390）

- **同一款游戏**：5 张头像统一加了旧纸底色与轻微降饱和，在深色面板 / 深色事件卡里读作「一叠人物画片」；人物列表 34×40 小像（2 列）与事件卡 128×172 立绘位比例稳定，390 下正文绕排正常、无横向溢出、无遮挡选项。
- **图标**：丹药 / 符箓 / 剑意三图标在丹道配方卡、丹匣产物、成符结果与图鉴中尺寸 14–32px 均能认出；剑意丹 / 剑意符带双标（丹/符 + 剑意），40px 下仍可分辨。
- **大限登场**：大限页「见过的人」最多 3 张（按亲疏排序），带姓名；无 H-04C 头像的旧人物不混入，没遇过则不出现。
- **缺图态**：拦截 `h04r-chen*` 时先把 `src` 切到旧 `elder_danfeng.png` 并正常显示；两档都失败时事件卡显示 `e / 立绘暂缺`（`imgs=0`，无裂图），人物列表回退首字「陈」。
- 截图见共享盘 `H-04W/screenshots/`：`bio-1440.png`、`bio-390.png`、`card-1440.png`（真实事件《接我三剑》/白棠）、`card-390.png`、`person-1440.png`、`death-1440.png`、`alchemy-1440.png`、`codex-1440.png`、`fallback-1440.png`。

---

## 4. 自检原始输出

```text
$ node --check src/scenes.js && node --check src/codex.js
node --check OK

=== validate-content ===
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

=== test-ledger ===
===== 222 PASS / 0 FAIL =====

=== test-duel ===
===== 115 PASS / 0 FAIL =====

=== test-alchemy ===
===== 125 PASS / 0 FAIL =====

=== test-shijing ===
===== 125 PASS / 0 FAIL =====

=== test-fates ===
===== 87 PASS / 0 FAIL =====
命格验收通过。

=== test-codex ===
===== 80 PASS / 0 FAIL =====

=== test-actions ===
===== 75 PASS / 0 FAIL =====
年度行动验收通过。

=== test-first-hour ===
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠

=== test-endings ===
===== 41 PASS / 0 FAIL =====

=== test-save ===
===== 15 PASS / 0 FAIL =====

=== check-chain ===
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）  # 退出码 0
```

Playwright 回退 / 档位实测：

```text
card img {'src': './assets/npc/h04r/h04r-baitang-256.jpg', 'cur': '.../h04r-baitang-256.jpg', 'srcset': '...-40.jpg 40w, ...-256.jpg 256w, ....jpg 1024w', 'sizes': '128px', 'loading': 'lazy'}
legacy fb {'src': './assets/npc/elder_danfeng.png', 'w': 20}
both fb {'imgs': 0, 'text': 'e\n立绘暂缺'}
bp-face on fail 陈
```

---

## 5. 文件与边界（含 A-19F2）

- 改动文件：
  - `src/scenes.js`（`H04R_PORTRAITS` / `H04R_ICONS` 配置与 helper、头像 / 图标渲染处、大限登场块、事件 chip / 剑意面板接图标；**未动** `src/life.js` 判定与事件数据）
  - `src/codex.js`（仅图鉴条目 / 详情图标前缀与 `cxIcon` helper；**未动**分类表、总数、记录/余泽逻辑）
  - `scenes.html`（仅 H-04W 新增 `.h04r` / `.lx-ico` / `.end-cast` 样式；未改既有选择器）
  - `public/assets/npc/h04r/`（新增 24 个文件）
  - `docs/art/gen/h04c/*`（cherry-pick 自 H-04C `adbae57`，未改）
  - `docs/handoff/REPORT_H-04W.md`（本文件）
- **A-19F2 边界**：本卡未改 codex 数据与丹道 / 制符逻辑；图标前缀只落在 `src/codex.js` 的 `secHtml` / `detailHtml` 两处渲染行，以及 `src/scenes.js` 的 `alchListView` / `alchHeatView` / `alchResultView`。若 A-19F2 同时改 codex / alchemy 页面：按文件边界保留其页面改动，再叠加本卡 `iconHtml()` / `cxIconHtml()` 前缀即可；不要回退 `H04R_PORTRAITS` / `H04R_ICONS`。
- 未碰：`src/life.js`、`src/data_*.js`、构建产物、部署配置；未跑 `build-*` / `vite` / `release-check` / `publish.sh`。

---

## 6. 交付物

共享目录：`/trae/shared/agv2_e15135d0fa62c74c826e680ef039b5451927c42d/H-04W/`

- `H-04W.bundle`（含 `deliver/H-04W` 与 `lingxu/integration` 基线历史）
- `REPORT_H-04W.md`（本文件）
- `screenshots/`（1440 / 390 人物面板、带立绘事件卡，及人物详情 / 大限 / 丹道 / 图鉴 / 缺图回退）
- `SHA256SUMS.txt`

---

## 7. push 记录

- 分支：`deliver/H-04W`（实现提交见 bundle 头）。
- 按约定尝试一次 `git push https://github.com/Hangee-AI/xiuxian-assist.git deliver/H-04W:refs/heads/deliver/H-04W`，token 仅通过进程环境变量传给临时 `GIT_ASKPASS` 脚本，未写入任何文件 / 报告 / `.git/config` / 日志，脚本用后即删。
- 结果见下方「push 结果」（403 即停，未重试）。

**push 结果**：尝试一次失败并停手，未重试：
`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.`
`致命错误：无法访问 'https://github.com/Hangee-AI/xiuxian-assist.git/'：The requested URL returned error: 403`（exit 128）。
token 仅用于本次 push 调用，未写入任何文件、报告、`.git/config` 或磁盘日志，已从输出中脱敏；临时 askpass 脚本用后即删。本地分支 `deliver/H-04W` 与共享盘 bundle 已就绪，待 lead 核对写权限后从 `H-04W/H-04W.bundle` 推送即可。

---

## 8. 待 lead 定

1. **A-19F2 同文件冲突**：见 §5，若 lead 先合 A-19F2，本卡 `src/codex.js` / 丹道渲染处的图标前缀按其页面结构调整后合并即可。
2. **H-04C 既有 4 项待定**（`design-tokens-v2.json`、苏持底图、丹药 40px 辨识、AI 披露口径）仍按 H-04C 报告留给 lead，本卡未扩大范围处理。
3. **旧 `hero` 头像**：H-04C 未出主角头像，`H04R_PORTRAITS.ready=true` 后主角仍走 `./assets/hero/hero_face.png`（缺图时落首字占位），符合当前 5 张头像范围；若后续补主角头像，在 `slots.hero.file` 填 `h04r-hero` 并补三档即可。
