# 人物 / 状态 / 资源 UI 2.0（本轮改动记录）

> 触发：用户 2026-12-14「应该对人物进行丰富 不管是别人还是自己 比如要有一个清晰的ui界面 知道主角的状态和资源之类的东西」。
> 范围：只改主游戏（`scenes.html` / `src/scenes.js` / `src/main.js` / `index.html`）的界面层与入口接线；不改存档结构、不改玩法数值与叙事内容；老档（`lingxu.save.v1`）直接兼容。

## 一、做了什么

### 1. 人物面板「自己」页：从文字堆 → 仪表盘（`src/scenes.js` `panelBio`）

重写 `panelBio` 的「人物」页（`bio-*` 组件），由 8 个信息层组成，全部读现有 `state`，不新增字段：

| 区块 | 内容 |
|---|---|
| 头像主卡 `.bio-hero` | 像素头像、姓名、境界 · 道行/下一境门槛 · 战力（含试炼）、气血条、寿元条（remaining/span）、一句 `life.bioLine`、6 个标签（性别/岁、灵根、路线、幕、出身、故事进度）；右上「储物袋 →」直达袋子页 |
| 六格状态 `.bio-stats` | 年岁（剩 N 年）／道行（距下一境差 N）／道心（悟 · 业力 · 功德）／剑（剑阶 · 剑意 · 胜/负）／账（账本行数 · 选择次数）／伤（旧伤处数 · 剑狱趟数 · 最深层） |
| 资源条 `.bio-res` | 7 个 chip：灵石、丹药（`bag.pill` + 有名字的 `p_*`）、护身符（`bag.charm` + `c_*`）、草药、信物、材料（`craft.matsOwned`）、神功（`arts.owned`），0 值时虚线降透明，带 title 说明 |
| 命途 `.bio-path` | 路线、出身、此生所求（`runInfo` + 进度条）、命里人（`fateInfo` + 进度条）、章节（做成/错过/该做 + 已做成 n/4）、周砚（状态 + 战力对比）、名单（`huntOf`）——有则显示 |
| 身边人 `.bio-people` | `life.personList` 里 `seen` 的人，按「可交差 > 有在办的事 > 亲疏」排序；头像/名/亲疏·身份/徽章（命/交差/事N/同行/走）；整卡可点，直达该人物面板（`data-bio-person`） |
| 折叠细节 `.bio-fold` | 这一章／灵根／剑与伤（含 `#heal-wound`）／未了的事（有挂碍时默认展开）／这一年（默认展开）／做过的选择／沙漏；保留原有 `#eatpill`、`data-close`、`data-tab`、`#craft-charm` 等绑定 id |
| 账本 | 沿用原 `rows`（最近六行 `lx-sheet` 版式）+ 道行公式注记 |

原「人物」页的文字段落（灵根条、人脉列表、年份摘要等）没有丢，全部迁入折叠区或由新组件替代展示（人脉列表 → 身边人卡片 + 人物页；章节/周砚/名单 → 命途行 + 这一章折叠）。

### 2. 人物面板「别人」页：加「这些年，你们之间」（`panelPerson`）

在初遇之后、小传之前插入 `shared` 区块：取 `state.life.chronicle` 里 `npc === 该人物 id` 的记录，倒序最近 8 条，按 `第N年 文本` 列出；没有记录时显示「还没什么值得记下的。日子还长。」（例：青梧 → 第 24 年「你答应青梧的事，最后没做成。」、第 17 年「青梧托你一件事：半篮就够。」）

### 3. HUD：不点面板也看得见状态与资源

- 右上顶栏原有三行之外，新增资源条 `#vc-res`（`scenes.html` `#hud-right` 内，`renderVitals()` 填充）：`灵石 24 · 丹药 0 · 护身符 0 · 草药 5 · 信物 0 · 材料 0`，与人物页资源口径一致（丹药/护身符含 `p_*`/`c_*` 有名字物品）；0 值虚线降透明。
- 有资源变动时 `renderVitals()` 会在每次 `syncHud()` 时重绘（换年、用丹、制作等都会走到）。
- 资源条放在右上而不是塞进左上 `#vitalcard`：左上卡保持 120px 高，不与 `#people-rail`（top 170）/`#people-toggle` 相撞。

### 4. 入口接线：后山秘境（纯代码 3D 五景，已接通）

- 标题页：`index.html` 二级菜单加「后山秘境」`#menu-shijing`（在「剑狱残卷」之后）；`src/main.js` 绑定：点按后 `flushSaveFromDisk()` → 380ms → `./shijing.html?from=index`（与「剑狱残卷」同一写法）。
- 游戏内：`scenes.html` `#hud-more` 增加 `btn-shijing`（位于「坐骑」之后、「图鉴」之前）；`src/scenes.js` 绑定：`save()` → `./shijing.html?from=scenes`。舆图「后山秘境」→ 全景 → 水心法阵（案前 → 入后山秘境按钮）与 2D 兜底的「后山·三界门径」热点也都指向 `./shijing.html?from=scenes`。
- 重跑 Vite 构建后 `dist/index.html` 引用新 hash（最终 `index-BFqThhdu.js` / `index-C9hBSr40.css`），标题页新按钮随发布上线。
- 标题页「说明」加「入口」一行（后山秘境与命簿共用同一本账）；「制作名单」引擎/场景一栏补「three.js（后山秘境、剑狱）」「山门 · 舆图 · 后山秘境 · 心渊 · 剑狱 · 烬灯」。

### 5. 顺带修掉的界面缺陷

- 折叠标题「展开」重复两次（模板 `<i>展开</i>` + CSS `i::after{content:'展开'}`）→ 删除 CSS 的 `::after` 重复输出；展开后仍为「收起」（`[open] i{font-size:0}` + `::after{'收起'}`）。
- HUD 资源条初版放在 `#vitalcard` 内导致与左侧人物轨重叠 → 改为右上资源条（见上），几何实测无重叠。

## 二、验证（2026-12-14，dist 5291，Edge CDP 1440×900 / 1920×1080 / 1366×768 / 390×844）

- 旧档（`lx-save-seed.json`：第 76 年、阿蘅、出身山里人家、已见沈三/青梧/周砚）加载正常；`lingxu.opened`/`lingxu.guide.seen` 已设时直接进场景。
- 资源条文本：`["灵石 24","丹药 0","护身符 0","草药 5","信物 0","材料 0"]`；人物页 6 格 + 7 资源 chip + 3 命途行 + 3 人物卡 + 7 折叠全部渲染。
- 几何：`#vitalcard` 18,62 302×120；`#people-rail` 0,170；`#vc-res` 右上（1440 下 1074,78 / 340×23；1920 下 1554,78），`#hud-line` 与 `#hud-btns` 不重叠。
- 交互：`#btn-bio` 打开人物页；折叠点击后标签变「收起」；点青梧卡 → 人物页显示「这些年，你们之间」两条（第24年/第17年）；`[data-close]` / Esc 收起；标题页「后山秘境」按钮存在且跳转到 `./shijing.html?from=index`。
- 控制台：console 0、uncaught 0、netfail 0（1440/1920/1366 三次跑）。
- 截图：`docs/review/ui2/`（`ui2-1920-scene.png`、`ui2-1920-bio-top.png`、`ui2-1920-bio-bottom.png`、`ui2-1920-person.png`、`ui2-scene-fix.png`、`ui2-bio-fix.png`、`ui2-person-shared-fix.png`、`ui2-1366-scene.png`、`ui2-1366-bio.png`、`ui2-mobile-bio-fix.png`、`ui2-bio-bag.png`、`crop-hud-left.png`、`crop-hud-right.png`、`ui2-title.png`、`ui2-title-about.png`、`ui2-title-credits.png`、`ui2-mobile-scene.png`）。
- 后山秘境接入后整链路复测（`lx-final3.mjs` / `lx-final4.mjs`，1440×900，dist 5291，2026-12-14 23:35–23:42）：标题「后山秘境」→ `/shijing.html?from=index`（标题 `灵墟 · 后山秘境`、5 景/20 点、`__shijing.scenes=["back","abyss","grove","burn","deep"]`）；`go("back")` + `interact("sj_back_2")` → 道行 +3、`obs.sj_back_2=76`、`chronicle 17`（`第76年，你在古松 · 山坳前站了一会儿。`）；观景录 `五景 · 二十处` 1/20；回舆图 → `/scenes.html?scene=map`；`更多 → 后山秘境` → `/shijing.html?from=scenes`；回标题 → `/index.html`；2D 兜底 `/scenes.html?scene=realm` → 点「后山 · 三界门径」→ `/shijing.html?from=scenes`；舆图「后山秘境」→ `/panorama.html?pano=realm` → 水心法阵 → iframe `./scenes.html?panel=realm&embed=1` → `#realm-backhill` → `lx-goto` → `/shijing.html?from=scenes`；全程 console 0 / uncaught 0 / netfail 0。截图 `final2-*.png`（`final2-shijing-back.png`、`final2-shijing-journal.png`、`final2-shijing-deep.png`、`final2-realm-pano.png`、`final2-embed-realm.png`、`final2-map.png`、`final2-more-menu.png`）。

## 三、已知限制

- ≤760px 窄屏：右上资源条 `#vc-res` 隐藏（资源在「人物」面板里照常可看），避免三行顶栏把左上人物卡压得更厉害；窄屏顶栏本身（状态行+按钮两行）与左上人物卡的重叠是原有布局的遗留问题，本轮未重构移动端顶栏。桌面 1366/1440/1920 无此问题。
- 首页（`index.html`）与 `scenes.html` 的「后山秘境」入口已随 `shijing.html`（五景版）交付接通（实测见上；详见 `docs/SHIJING.md`）。五景风格与移动端限制见 `docs/SHIJING.md`。
- 人物页 2.0 只做展示与跳转，不改任何结算逻辑；`#heal-wound`/`#eatpill`/`#craft-*` 等仍只在对应条件下出现。

## 四、构建 / 发布注意

- 改动根 `index.html` / `src/main.js` 后必须重跑 `node node_modules/vite/bin/vite.js build --emptyOutDir false`，才会更新 `dist/index.html` 与 `dist/assets/index-*.js`（`publish.sh` 只兜底打 `build-viewer-test` + 拷贝，不跑 Vite）。
- `build-viewer-test.mjs` 会把 `scenes.html` 拷进 `dist/` 并重打 `dist/scenes.js`（根 `scenes.js` 是历史产物，不参与线上；需要本地根服务一致时手动同步）。
- `publish.sh` 已接入后山秘境（`shijing.*`）：`[2/5]` 在 `build-viewer-test` 后跑 `node scripts/build-shijing.mjs`（若存在）；`[3/5]` 把 `dist/shijing.html`/`dist/shijing.js` 拷进 `dist-share/`，并把 `assets/fonts/NotoSerifSC-subset.woff2`+LICENSE 带进发布目录；`[5/5]` 把 `shijing.html`/`shijing.js` 拷到发布树，`fonts`、`hero` 加入 assets 同步列表。
- 发布网络：`github.com:443`（https）在本机常被重置，`ssh.github.com:443` 通。`publish.sh` 的 `[4/5]` 首拉/补拉改为先 SSH、失败退 token https；`[5/5]` 仍先 SSH 推送。发布时用 Git Bash 运行（WSL 的 bash 里没有 node/python）：`& 'C:\Program Files\Git\bin\bash.exe' scripts/publish.sh "提交说明"`。
- 发布前流水线：`vite build --emptyOutDir false` → `node scripts/build-viewer-test.mjs` + `node scripts/build-shijing.mjs` → `node scripts/clean-dist-hashes.mjs` → `node scripts/release-check.mjs`（全部 PASS）→ `node scripts/regress.mjs` + `node scripts/verify-main-chain.mjs` → `bash scripts/publish.sh "..."`。
