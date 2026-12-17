# REPORT_W5-VF1 · W5 走查 P0/P1 修复（序章口径 / 版本号 / 说明文案）

- 日期：2026-12-18 00:59 CST
- 基线：`lingxu/integration` @ `8f0f71f643269f501ea1596ce850d59bf607dc28`
- 分支：`deliver/W5-VF1`
- 范围：只修 W5-V 走查报告的 `P0-1` / `P1-1` / `P1-2`；未动云游入口（J-01）与账本链前三年（另开卡）。
- 环境：Linux 容器 + Node v22.23.4 + Python Playwright 1.61 + Chrome 157 headless；静态预览端口 `127.0.0.1:5321`（临时，仅本机）。

## 给用户的三行话

- **交了**：`deliver/W5-VF1` 分支，修了 P0-1 序章口径（判定为现行设计并改文案）、P1-1 版本号统一到 `package.json` 单一数据源、P1-2 说明页入口文案按当前真实入口重写；报告与 16 张前后对比截图在 `docs/handoff/REPORT_W5-VF1.md` 与 `docs/review/W5-VF1/shots/`。
- **自检**：`validate-content` ERROR 0 / WARN 2；`test-first-hour` PASS 88 · FAIL 0 · WARN 1；`test-endings` 41 PASS / 0 FAIL；`test-save` 15 PASS / 0 FAIL；`check-chain` OK（exit 0）；实机 1440/390 截图 `pageerror=0`。
- **想请 lead 定**：`docs/handoff/DISPATCH_W5_VISIBLE.md` §2 V1-2 仍写「新开一世 → 序章」，与现行 K-04 首局直达设计不一致，本卡按 P1-2「按当前真实入口重写」执行并改文案；若 lead 要恢复「启航」播序章，属回退 K-04 漏斗的另案，不在本卡两头都改。

---

## 1. P0-1 · 序章被绕过：判定与依据

**判定：这是 K-04 起的现行设计，不是接线事故；不恢复「启航 → 序章」，只把设计口径在各处文案写明。**

依据：

1. `docs/handoff/REPORT_K-04.md`（W3 首局直达）：「首屏『启航』直达第一局：标题页主按钮由『新开一世』改为『启航』，不再绕全景页/开场视频/性别门；有旧档先弹原有确认框，确认后清档并直接进 `scenes.html?first=1`。老玩家的『继续命途』保持原路径（→ `panorama.html`），未改。」
2. `src/main.js:830-838` 的 `startFirstRun()` 与注释（「首屏『启航』不再绕全景页」）是 K-04 的明确实现；`src/main.js:887` 的 `continueBtn` 仍进 `enter()` → `panorama.html`（`src/main.js:818-827`）。
3. 基线 `index.html:290` 已在主按钮下写「启航 · 直接落第一笔；旧命簿从『继续命途』接上」，只是没点明序章归属。
4. `README.md:101-103` 把标题页 / 山门全景 / 主游戏分列，`README.md:140-141` 目录也是分开的；README 没有「启航进全景」的表述。
5. 本卡 P1-2 明确要求「说明页仍写『启航进山门全景』之类已改的路径，按当前真实入口重写」，即当前真实入口以「启航直达 2D 首局」为准。
6. 冲突备注：`docs/handoff/DISPATCH_W5_VISIBLE.md:60` 的 V1-2 仍沿用旧文案「点『新开一世』→ 序章…」，与 K-04 之后的产品实现不一致；本卡未改派单历史文档，交由 lead 更新口径。

**文案改动（只改文案，不改流程）：**

- 标题副文案：`启航 · 直接落第一笔；旧命簿从「继续命途」接上` → `启航 · 直接落第一笔；序章与旧命簿走「继续命途」`（`index.html:290`）。
- 说明页「入口」整段重写：写明「启航」直接落第一笔（定身份 → 出身卡 → 测灵根），不播序章、不经山门全景；旧命簿从「继续命途」进山门全景，先播序章视频 `intro-a/b`（可跳过），再叩门入宗进 2D 主游戏；序章也可用 `panorama.html?intro=1` 重看（`src/main.js:659`）。
- `src/main.js:13-15` 顶部注释同步改为现行两条路径。

## 2. P1-1 · 版本号统一到单一数据源

- 单一真源：`package.json` 的 `version`（当前 `0.3.0`）。
- `src/legal-config.js:13,18`：`import pkg from '../package.json' with { type: 'json' };`，`LEGAL_CONFIG.version = \`v${pkg.version}\``。
- 标题页 `index.html:319` 去掉硬编码 `v0.3.0`，改为 `<span id="title-version"></span>`；`src/main.js:940-941` 启动时用 `LEGAL_CONFIG.version` 填成 `v0.3.0 · 存档只留本机`。
- 说明页（`src/main.js:654`）与游戏内脏本页脚（`src/scenes.js:8770`）继续使用同一个 `LEGAL_CONFIG.version`，不再各自硬编码。
- 已 `grep` 校验 `index.html` / `src/*.js` 无 `v0.2.1` / `v0.3.0` 硬编码残留。

## 3. P1-2 · 说明页入口文案重写

基线（`v1-01-about-1440.png` / 本卡 before 截图）：

> 主线是 2D 账本主游戏：「启航 / 继续命途」进山门全景，再叩门入宗。……

改后（`src/main.js:659`，本卡 after 截图）：

> 主线是 2D 账本主游戏：「启航」直接落第一笔（定身份 → 出身卡 → 测灵根），不播序章、不经山门全景；旧命簿从「继续命途」进山门全景（先播序章视频 intro-a/b，可跳过；再叩门入宗进 2D 主游戏，序章也可用 panorama.html?intro=1 重看）。标题页「后山秘境」与游戏内「更多 → 后山秘境」是纯代码实景扩展……「云游 · 御剑」与「剑狱残卷」收在本页附录……

## 4. 改动文件清单

| 文件 | 改动 |
|---|---|
| `src/legal-config.js` | 版本号改从 `package.json` 读取（`with { type: 'json' }`），`LEGAL_CONFIG.version` 为 `v0.3.0` |
| `index.html` | 标题副文案明确「序章与旧命簿走『继续命途』」；标题页版本号改为 `#title-version` 由配置填充，去硬编码 |
| `src/main.js` | 顶部注释、说明页「入口」文案按现行入口重写；boot 时把 `LEGAL_CONFIG.version` 写入标题页版本号 |
| `docs/review/W5-VF1/shots/` | 新增 16 张前后对比截图（4 项 × 2 视口 × before/after） |
| `docs/handoff/REPORT_W5-VF1.md` | 本报告 |

`git diff --stat`（代码，不含本报告与截图）：

```text
 index.html          | 4 ++--
 src/legal-config.js | 4 +++-
 src/main.js         | 9 ++++++---
 3 files changed, 11 insertions(+), 6 deletions(-)
```

未改 `src/scenes.js`、`scenes.html`、`panorama.html`、`vite.config.js`、`docs/handoff/DISPATCH_W5_VISIBLE.md`；未碰 token / keystore / `node_modules` / `release/`。

## 5. 前后对比截图（`docs/review/W5-VF1/shots/`）

每项每视口各 1 张 before / after（共 4 项 × 2 视口 × 2 张 = 16 张），像素尺寸已校验：`-1440.png` 均为 1440×900，`-390.png` 均为 390×844（390 使用 `is_mobile + has_touch`，`device_scale_factor=1`）。

| 项 | 1440×900 | 390×844 | 观察 |
|---|---|---|---|
| 序章路径（点「启航」） | `01-prologue-path-before-1440.png` / `-after-1440.png` | `01-prologue-path-before-390.png` / `-after-390.png` | 前后都落到 `/scenes.html?first=1` 首局封面（定身份 → 出身卡），`#first-run` 可见、`pageerror=0`；按判定保留设计，文案在标题副文案与说明页写明 |
| 标题版本 | `02-title-version-before-1440.png` / `-after-1440.png` | `02-title-version-before-390.png` / `-after-390.png` | 标题页页脚 `v0.3.0 · 存档只留本机`；after 由 `package.json` → `LEGAL_CONFIG.version` 渲染，副文案同步显示「序章与旧命簿走『继续命途』」 |
| 说明版本 | `03-about-version-before-1440.png` / `-after-1440.png` | `03-about-version-before-390.png` / `-after-390.png` | before `网页版 v0.2.1 · 制作：灵墟项目组` → after `网页版 v0.3.0 · 制作：灵墟项目组` |
| 说明入口文案 | `04-about-entry-before-1440.png` / `-after-1440.png` | `04-about-entry-before-390.png` / `-after-390.png` | before「启航 / 继续命途进山门全景」→ after 按现行入口重写（启航直达第一笔、序章属继续命途山门全景） |

截图采集方式：从基线 `8f0f71f` 与修复后工作树各用 esbuild 临时打出本地静态预览（未跑 `vite` / `scripts/build-*` / `release-check` / `publish.sh`），用 Playwright + Chrome 真实点击 `#menu-new` / `#menu-about` 后截取；before / after 各视口 `pageerrors=[]`。

## 6. 自检原始输出

- `node --check src/main.js && node --check src/legal-config.js` → `node --check OK`
- `grep -n "v0\.2\.1\|v0\.3\.0" index.html src/main.js src/legal-config.js src/legal.js src/scenes.js` → 无硬编码命中
- `node scripts/validate-content.mjs`（exit 0）：

```text
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

- `node scripts/test-first-hour.mjs`（exit 0）：

```text
================ 汇总 ================
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。
```

- `node scripts/test-endings.mjs`（exit 0）：`===== 41 PASS / 0 FAIL =====`
- `node scripts/test-save.mjs`（exit 0）：`===== 15 PASS / 0 FAIL =====`
- `node scripts/check-chain.mjs`（exit 0）：末尾 `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）`

## 7. 待 lead 定 / 风险

1. 派单文档 `docs/handoff/DISPATCH_W5_VISIBLE.md` §2 V1-2 的旧口径（「新开一世 → 序章」）与本卡 P1-2 / K-04 现行实现不一致；请 lead 统一为「启航直达第一笔；序章走继续命途/山门全景」，或另开卡决定是否恢复序章（本卡按「不要两头都改」只改文案）。
2. 版本号现由 `package.json` 单一读取；后续发版只 bump `package.json`，标题页 / 说明页 / 设置页会自动一致（`with { type: 'json' }` 已实测 Node 22 与 Vite 5 / esbuild 均可构建读取）。
3. 说明页 `panorama.html?intro=1` 为真实可用的重看参数（`src/pano.js:2105` `FORCE_INTRO`），若产品不希望玩家看到该 URL，可改为只保留「继续命途」指引，待 lead 定。

## 8. 交付记录

- 分支：`deliver/W5-VF1`（基于 `lingxu/integration @ 8f0f71f643269f501ea1596ce850d59bf607dc28`）
- 功能提交（代码 + 16 张截图 + 本报告初稿）：`dbc086ecaf4b7653385b747fe7f74e411c18c999`
- 本地 `git rev-parse HEAD`（功能提交时）：`dbc086ecaf4b7653385b747fe7f74e411c18c999`
- `git push origin HEAD:refs/heads/deliver/W5-VF1` 原始输出（exit 0）：

```text
To https://github.com/Hangee-AI/xiuxian-assist.git
 * [new branch]      HEAD -> deliver/W5-VF1
```

- `git ls-remote origin refs/heads/deliver/W5-VF1` 原始输出（push 后核对）：

```text
dbc086ecaf4b7653385b747fe7f74e411c18c999	refs/heads/deliver/W5-VF1
```

- 说明：随后仅回填本节交付记录形成一次 docs-only 提交并正常推送；源码与截图内容以 `dbc086e` 为准，分支最终 HEAD 以 `git ls-remote` 最新输出为准。
