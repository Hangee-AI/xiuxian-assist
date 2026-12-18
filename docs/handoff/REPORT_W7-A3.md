# REPORT W7-A3 · 标题页 2.0

> 2026-12-18 · W7-A3「标题页 2.0」 · 交付分支 `deliver/W7-A3`
> 基线：`lingxu/integration @ 2d1fa4fec060c0daf404aae9ff39698c41dabf6d`（1.0-rc 候选）
> 依据：`main @ b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` §A3 与 `docs/handoff/RULINGS_2026-12-18.md`（含 R-18-08）
> 范围：只做标题页；未碰 A1 序章、A2 首卡、B1 主视觉素材、`src/scenes.js`、`src/life.js`、路由与存档 key。

## 碰热文件

- **未碰 `scenes.html`、`src/style.css`**（均 0 行改动）；`git diff --name-only` 仅 `index.html`、`src/main.js`，另新增验收脚本 `scripts/test-title-page.mjs`、证据 `docs/review/w7/A3/`、交付 `deliver/W7-A3/`。
- 标题页 2.0 新增样式全部写在 `index.html` 内联 `<style>`（用 `#intro` 提权覆盖 `style.css` 既有 I-01 样式），因此不触发两条热文件 lane。

## 给用户的三行话

- 交了：标题页 2.0——山门 / 云游 / 后山三帧主视觉慢推 + 交叉淡入（7.2 秒一轮），「灵墟」标题与副标呼吸，菜单按卡面收成八项（继续命途 / 新开一世 / 云游 / 后山秘境 / 命簿 / 设置 / 说明 / 制作名单），菜单 hover 音效，首屏首帧改为解析即挂载（不再等 `load`），旧链接（`?from=` / `?intro=1` / `#auto`）与路由保持。
- 自检：`test-title-page.mjs` **31 PASS / 0 FAIL**（1440/390 两视口 + 减少动效 + 旧链接/路由）；`release:check` 全部通过；`test-yujian` 39/0、`test-sw-nav` 10/0、`test-save` 15/0、`validate-content` ERROR 0/WARN 2、`node --check` 752 文件 0 失败；证据与 before/after 在 `docs/review/w7/A3/`。
- 想请 lead 定：① B1 三张新主视觉（`public/assets/art/w7/`）尚未落库，当前用既有 `keyart-v3-a`（山门）/ `keyart-v3-c`（云游）/ `forest-v3`（后山）兜底，B1 到位后需换 4 处路径；② 卡面八项菜单不含「存档」，已把「存档 · 三档」入口并进「命簿」面板，若要标题页保留独立「存档」按钮请说一声；③ 三帧在 `prefers-reduced-motion` / 设置「减少动效」下停在首帧不轮换，低画质轮换间隔延至 9 秒。

---

## 1. 做了什么（改动 + 行号）

### 1.1 `index.html`

| 位置 | 改动 |
|---|---|
| `index.html:194–354` | 新增「W7-A3 标题页 2.0」内联样式段：`.tb-frame` 三帧交叉淡入（1900ms）、`.tb-frame.on.active` 慢推 `titleFramePush`（9.2s）、标题呼吸 `titleBreath` / 副标呼吸 `titleSubBreath`（5.6s）、去箱体开放式排版、三列副菜单、右下三幕章节指示 `.title-scenes`、主按钮金底深字、390 适配、横屏矮屏压缩、`prefers-reduced-motion` / `html[data-motion="reduce"]` 停动效。 |
| `index.html:393–428` | 主视觉容器：保留 `gate-lite.webp` 动态占位；新增内联脚本在**解析到此处时立刻挂载首帧「山门」**（`keyart-v3-a` 960/1600/2560，WebP 优先 + JPG 兜底，`fetchPriority=high`），不再等 `window.load`；旧「等 load 再拉主视觉」逻辑移除。 |
| `index.html:439–456` | 菜单按 A3 卡面：主菜单 `继续命途` / `新开一世`（`#menu-new` ID 保留，文案由「启航」改为「新开一世」，英文 `NEW LIFE`）；副菜单六项 `云游` / `后山秘境` / `命簿` / `设置` / `说明` / `制作名单`；去掉独立 `#menu-saves`（存档入口并入命簿面板）；`title-quick` 文案同步「新开一世」。 |
| `index.html:491–495` | 新增三幕章节指示 `#title-scenes`（壹 · 山门 / 贰 · 云游 / 叁 · 后山），随当前帧高亮；≤700px 隐藏避免与底栏/健康忠告重叠。 |

### 1.2 `src/main.js`

| 位置 | 改动 |
|---|---|
| `src/main.js:12–17` | 顶部注释改为标题页 2.0 口径（`继续命途 / 新开一世`）。 |
| `src/main.js:271–277`、`336–344` | `openLedger()` 空簿与有档两种面板都加「存档 · 三档」按钮 `#ledger-saves` → `openSaves()`，补上移除独立菜单后的存档入口。 |
| `src/main.js:660–663` | 「说明 → 入口」文案「启航」→「新开一世」（仅标题页说明，不碰 scenes）。 |
| `src/main.js:834–836` | 注释段「启航」→「新开一世」（函数名与 `scenes.html?first=1` 行为不变）。 |
| `src/main.js:874–1000` | 新增 `TITLE_EXTRA_FRAMES` / `buildTitleFrame()` / `setupTitleBackdrop()`：首帧落定（或 1.2s 兜底）后再延迟挂载「云游 / 后山」两帧，不和首屏抢带宽；每 7.2 秒（低画质 9 秒）交叉淡入并重起慢推；页面隐藏 / 转场 / `gate-open` 时暂停；`prefers-reduced-motion` 或设置减少动效时不轮换、不慢推；暴露只读诊断口 `window.__titleA3`（`frames/active/cyclable/next()/hoverPlays()`）。 |
| `src/main.js:1002–1025` | 新增 `setupMenuHoverSfx()`：对 `.title-item` 与副菜单按钮挂 `pointerenter`（触屏跳过）/ `focus`，80ms 节流，调既有 `playSfx('open')`（`src/audio.js` 在首次真实手势后才建 AudioContext，首屏零音频开销）。 |
| `src/main.js:1103–1104` | `boot()` 接线：`setupMenuHoverSfx(); setupTitleBackdrop();`。 |
| `src/main.js:1119–1128` | 旧链接兼容：读 `?from=` 写入 `document.documentElement.dataset.from`；保留 `?intro=1`、`?nointro=1`、`#auto`、`lingxu.autostart` 原行为，不改 URL、不拦旧入口。 |

### 1.3 新增文件

- `scripts/test-title-page.mjs`：零第三方依赖（Node 内置 + 无头 Chrome CDP）验收脚本（31 项断言）。
- `docs/review/w7/A3/`：before/after 截图（1920/1440/390）、三帧与 hover 截图、`test-title-page.json`、`gates/*.log`。
- `deliver/W7-A3/`：`README.txt` + `result.json`。

### 1.4 明确未碰

`scenes.html`、`src/style.css`、`src/scenes.js`、`src/pano.js`、`src/audio.js`、`src/settings.js`、`src/save-keys.js`、路由（`scenes.html?first=1` / `yujian.html?from=index` / `shijing.html?from=index` / `panorama.html`）与存档 key（`lingxu.save.v1` 等）均未改；未动 A1 序章、A2 首卡、B1 素材；未改 `main` / `lingxu/integration`，未 force。

---

## 2. 改前 → 改后

| 项 | 改前（`lingxu/integration@2d1fa4f`） | 改后（`deliver/W7-A3`） |
|---|---|---|
| 主视觉 | 单张 `keyart-v3-a` 静态慢移（52s 外框 drift）；图片等 `window.load` 后才挂载 | 山门（`keyart-v3-a`）/ 云游（`keyart-v3-c`）/ 后山（`forest-v3`）三帧；每 7.2 秒交叉淡入（1.9s）并各自 9.2s 慢推；右下章节指示同步；首帧解析即挂载 |
| 首屏可见 | 等 load 后再拉 keyart；基线 Playwright FCP 180–288ms（1440/1920/390） | 内联首帧 + `fetchPriority=high`；FCP 64–232ms；`perf-k14` 冷启可交互中位 113ms（基线 INT22 59ms，同量级无头波动）；≤1.5s 断言通过 |
| 标题 / 副标 | 静态文字 | 「灵墟」5.6s 呼吸光晕、副标 5.6s 透明度呼吸；`prefers-reduced-motion` / 设置减少动效时停 |
| 主菜单 | `继续命途` / `启航`（FIRST RUN） | `继续命途` / `新开一世`（NEW LIFE）；ID `#menu-continue` / `#menu-new` 保留 |
| 副菜单 | 7 项：云游 · 御剑 / 后山秘境 / 命簿 / 存档 / 设置 / 说明 / 制作名单；无独立「云游」短名 | 6 项：云游 / 后山秘境 / 命簿 / 设置 / 说明 / 制作名单（共 8 项，按 A3 卡面）；「存档 · 三档」移入命簿面板 |
| 菜单音效 | 仅 `click` 点击音；无 hover | 保留点击音，新增 hover/focus 音（`playSfx('open')`，80ms 节流，触屏跳过） |
| 排版 | `.title-shell::before` 箱体面板 + 圆角按钮网格 | 去箱体开放式排版、左侧暗金竖线、标题桌面 104px / 390 58.5px、主按钮金底深字、三列副菜单、右下三幕章节 |
| 旧链接 / `?from=` | `#auto` / `lingxu.autostart` 自动进 `panorama.html`，`?intro=1` 忽略即标题页 | 原行为全部保留；额外把 `?from=` 记到 `<html data-from>` 不拦旧入口；`#auto` 仍进 `panorama.html` |
| 既有门禁 | `release-check` 39/39；`test-yujian` 39/0；`test-sw-nav` 10/0 | `release-check` 全部通过（keyart 5 项引用/落盘仍被识别）；`test-yujian` 39/0；`test-sw-nav` 10/0；`test-save` 15/0；`validate-content` ERROR 0/WARN 2 |

---

## 3. 怎么验（复跑命令 + 结果）

> 环境：Linux / Node v22.23.4 / Chrome 157（`/opt/google/chrome/chrome`）；`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` 后。

```bash
# 1) 构建（全量：index + 子页）
npm run build:all

# 2) W7-A3 专项验收（1440/390、三帧自动轮换、hover、面板、减少动效、旧链接/路由）
node scripts/test-title-page.mjs

# 3) 语法 / 门禁
node --check $(git ls-files '*.js' '*.mjs' '*.cjs') scripts/test-title-page.mjs
node scripts/release-check.mjs
node scripts/test-yujian.mjs
node scripts/test-sw-nav.mjs
node scripts/test-save.mjs
node scripts/validate-content.mjs

# 4) 冷启性能（可选）
node scripts/perf-k14.mjs --runs 3 --targets title --browser /opt/google/chrome/chrome
```

| 命令 | 结果 | 证据 |
|---|---|---|
| `node scripts/test-title-page.mjs` | **31 PASS / 0 FAIL**（连跑 3 次稳定） | `docs/review/w7/A3/gates/test-title-page.log`、`docs/review/w7/A3/test-title-page.json` |
| `node --check`（751 个既有 js/mjs/cjs + 新脚本） | `checked=751+1 fail=0` | `docs/review/w7/A3/gates/node-check.log` |
| `node scripts/release-check.mjs` | 全部通过（exit 0；keyart 引用 5 项 WebP 2/JPG 3、文件均在 dist 落盘） | `docs/review/w7/A3/gates/release-check.log` |
| `node scripts/test-yujian.mjs` | 39 PASS / 0 FAIL | `docs/review/w7/A3/gates/test-yujian.log` |
| `node scripts/test-sw-nav.mjs` | 10 PASS / 0 FAIL（308 重定向 23 次 · 1440×900） | `docs/review/w7/A3/gates/test-sw-nav.log` |
| `node scripts/test-save.mjs` | 15 PASS / 0 FAIL | `docs/review/w7/A3/gates/test-save.log` |
| `node scripts/validate-content.mjs` | ERROR 0 · WARN 2（既有） | `docs/review/w7/A3/gates/validate-content.log` |
| `node scripts/perf-k14.mjs --runs 3 --targets title` | 可交互中位 113ms；FCP 采样 0/276ms（无头波动）；失败 3 = 每轮 1 个既有缺视频 404 | `docs/review/w7/A3/gates/perf-k14-title.log` |

关键断言节选（`test-title-page.mjs`）：

```text
PASS 1440 首屏可见 ≤1.5s · FCP 184ms
PASS 1440 标题「灵墟」可见
PASS 1440 三帧挂载（gate/yun/back） · gate,yun,back
PASS 1440 首帧为山门且章节指示同步 · 壹 · 山门
PASS 1440 菜单=继续命途/新开一世 + 六项副菜单 · 继续命途/新开一世 | 云游/后山秘境/命簿/设置/说明/制作名单
PASS 1440 标题/副标/帧慢推有动画 · titleBreath/titleSubBreath/titleFramePush
PASS 三帧自动交叉淡入（7.2s 轮换） · gate → yun
PASS 第三帧后山可切换且指示同步 · back/叁 · 后山
PASS hover 菜单触发音效（hoverPlays +1） · 0 → 1
PASS 命簿面板可开且含「存档 · 三档」入口 · 命簿 → 存档 · 三档 → closed=true
PASS 390 首屏可见 ≤1.5s · FCP 144ms
PASS 390 无横向滚动 · 390/390
PASS 390 触控目标 ≥44px（副菜单 / 主按钮） · sec>44 main>58
PASS prefers-reduced-motion：不轮换 / 无慢推 / 无呼吸
PASS ?from=yujian 兼容：页面正常且记录来源 · data-from=yujian
PASS ?intro=1 旧链接可打开标题页
PASS #auto 旧链接仍自动进入 panorama.html · /panorama.html
PASS menu-yujian 路由不变（yujian?from=index）
PASS menu-shijing 路由不变（shijing?from=index）
PASS menu-new 路由不变（scenes?first=1）
```

---

## 4. 证据路径（`docs/review/w7/A3/`）

- `before-1920x1080.png` / `before-1440x900.png` / `before-390x844.png`（基线 `2d1fa4f` 实拍）
- `after-1920x1080.png` / `after-1440x900.png` / `after-390x844.png`（改后实拍）
- `after-1440x900-frame-yun.png` / `after-1440x900-frame-back.png`（三帧轮换第 2/3 帧）
- `after-1440x900-hover.png`（hover 状态）
- `after-390x844-frame-yun.png` / `after-390x844-frame-back.png`（390 三帧）
- `test-title-page.json`（31 项断言 + 首屏/布局原始数据）
- `gates/*.log`（node-check / release-check / test-yujian / test-sw-nav / test-save / validate-content / perf-k14-title / test-title-page）

截图口径：1920×1080、1440×900、390×844 全窗口；基线/改后同一浏览器（Chrome 157 headless）与同一本地静态服务。

---

## 5. 已知限制 / 残留待拍板

1. **B1 主视觉尚未落库**：基线与本分支 `public/assets/art/w7/` 不存在；当前三帧用既有素材兜底——山门 `public/assets/scenes/resp/keyart-v3-a-*`、云游 `keyart-v3-c-*`、后山 `forest-v3-1440.jpg`。B1 交付后需替换 `index.html:396–426` 首帧与 `src/main.js:878–891` 两个配置项（路径/尺寸/竖裁由 B1 与 lead 约定）；届时可补拍 1920/1440/390 新主视觉截图。
2. **标题页独立「存档」入口**：A3 卡面八项菜单未列「存档」，已把「存档 · 三档」移进「命簿」面板（空簿/有档均可进）。若 lead 希望标题页仍保留独立「存档」按钮，加回一行 `#menu-saves` 与监听即可（`openSaves()` 未删）。
3. **「启航」→「新开一世」**：按 A3 卡面改名，ID `#menu-new`、`scenes.html?first=1` 与门禁测试不变；`src/scenes.js` 注释里仍写「启航」属 A2 lane，本卡未碰。
4. **动效策略**：`prefers-reduced-motion` / 设置「减少动效」时停在三帧首帧（山门）、不做慢推与呼吸；低画质只把轮换间隔从 7.2s 延到 9s。若希望减少动效下仍手动可切帧，可再加章节按钮交互。
5. **既有首访健康游戏忠告浮层**：`src/legal.js` 逻辑未动，before/after 截图同样出现，不是本卡新增。
6. **推送状态**：已推 `deliver/W7-A3`（不推 `integration` / `main`，未 force）；证据见 §7。

## 6. 是否影响既有门禁

- 不影响：`release-check` 全部通过（dist 首页仍引用 `gate-lite` 与 `keyart-v3-*` 5 项，文件均在 dist 落盘）；`test-sw-nav` 10/0；`test-yujian` 39/0；`test-save` 15/0；`validate-content` ERROR 0/WARN 2。
- `dist/` 未提交、`node_modules` 未提交；构建产物中未引用的根目录生成 JS 已清理；未写入任何凭据。

## 7. 推送与远端复核

- 使用临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→`$LX_TOKEN` 仅进程环境变量，未写入 remote URL / `.git/config` / 报告 / 日志；`credential.helper` 已先清空）。
- 仅推 `refs/heads/deliver/W7-A3`（未推 `lingxu/integration` / `main`，未 force）；首次推送成功：
  `* [new branch] deliver/W7-A3 -> deliver/W7-A3`（`push_rc=0`）。
- 代码提交：`4e7533327508baacfe2379785b984672bb352cc6`（父提交 `2d1fa4f`）；本段回填为紧随其后的 docs 提交，同一分支最终 tip 见 `docs/review/w7/A3/gates/push-ls-remote.log`。
- `git ls-remote origin` 实测（代码提交推送后）：

```text
4e7533327508baacfe2379785b984672bb352cc6	refs/heads/deliver/W7-A3
2d1fa4fec060c0daf404aae9ff39698c41dabf6d	refs/heads/lingxu/integration
b3481726310f27e6ca13061634a942356891c92e	refs/heads/main
```

- `integration` / `main` 远端 tip 与基线一致，未被本卡移动。
