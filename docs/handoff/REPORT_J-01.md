# REPORT_J-01 · 云游 · 御剑接入主游戏

> **碰热文件**：本卡修改了 `src/scenes.js`、`scenes.html`、`src/main.js`、`index.html` 四个热文件；另改 `src/yujian/main.js`、`yujian.html`，新增 `src/yujian-bridge.js`、`scripts/test-yujian.mjs`。

- 日期：2026-12-18
- 基线：`lingxu/integration` @ `8f0f71f`
- 交付分支：`deliver/J-01`
- 任务书：`docs/handoff/DISPATCH_W5_VISIBLE.md` §1.2 / J-01 卡 + 本轮用户补充要求
- 环境：Linux 沙箱，Node v22.23.4，系统 Chrome 157（headless，SwiftShader 软件 WebGL）；本地走查用临时 `vite` 开发服务 + 临时 esbuild 产物（未入库）

---

## 0. 结论

**PASS**：云游·御剑已从「附录链接」接入主游戏主流程：

1. **四处入口**：标题页「云游 · 御剑」、舆图「御剑云游」热点、秘境面板「御剑云游 · 三区见闻（带回奖励）」、更多抽屉「御剑云游」。
2. **落地回主游戏带见闻与奖励**：落地 CG 默认「带见闻回宗门」回 `scenes.html?scene=map&yujian=return`，弹出「御剑云游 · 归来」把新见闻与奖励摊开并写入本世命簿（编年史「游历」一行 + 灵石/道行/悟）；同时保留「入后山秘境」按钮走原有 `shijing.html?from=yujian`。
3. **存档隔离**：云游页只写 `lingxu.yujian.v1`；落地前主存档 `lingxu.save.v1` 逐字节不变（哨兵 `keep-me-J01` 全程保留）；归来结算才走主游戏正常入口（`addLingshi` / `gainMerit` / `life.log` / `l.wu`），不改任何既有字段语义。
4. **390 触控前进**：云游页新增左下触控盘（前进/左转/右转/升/降/冲刺），真实 `touchStart` 按下「前进」后 `sim(0.8)` 位移 15.48m、速度 20.3；按钮 44px 高，无横向滚动。
5. **首屏与返回兜底**：加载遮罩自带「回舆图 / 回标题」链接，WebGL 初始化失败会显示错误 + 返回链接，`<noscript>` 有返回链接；CG 缺图走既有 CSS/SVG 水墨渐变兜底，不白屏。

---

## 1. 改动文件

| 文件 | 改动 |
|---|---|
| `src/yujian-bridge.js`（新增） | 云游存档桥：`lingxu.yujian.v1` 归一化/读写、落地记录 `markYujianLanding`、待领计算 `computeYujianClaim`、领取标记 `commitYujianClaim`、返回原处 `appendYujianReturn`；纯函数可注入 storage，Node 可测 |
| `src/yujian/main.js` | 改用桥读写存档；落地时写 `landing` 记录；落地 CG 新增 `goMainReturn()` 回主游戏、保留 `goShijing()`；`from`/sessionStorage 决定返回地址；新增触控状态 `touch` 与指针事件绑定；`window.__yujian` 增 `touch/returnHref/goReturn`；初始化失败显示返回链接 |
| `yujian.html` | 落地 CG 新增「带见闻回宗门 / 入后山秘境」按钮；新增 `#touch-pad` 触控盘与 390 样式；提示条/移动提示更新；加载层与 `<noscript>` 增加返回链接；补 `.cg-actions` / `.ld-links` / 触控样式 |
| `src/scenes.js` | 舆图新增 `御剑云游` 热点；`openYujian()` 记录 `sessionStorage` 原处并跳 `yujian.html?from=…`；更多抽屉 `#btn-yujian` 与秘境面板 `#realm-yujian` 接线；`tryClaimYujianReturn` 读取 `lingxu.yujian.v1` 结算见闻与奖励并写入编年史；`showYujianReturn` 弹归来面板；启动与 `focus` 时领取待领记录；秘境面板显示云游进度行 |
| `scenes.html` | 更多抽屉新增 `#btn-yujian`；新增 `#yujian-return` 归来面板与样式（桌面/390） |
| `src/main.js` | 标题页 `#menu-yujian` 接线 `openYujianFromTitle()`；首次提示条点击直接进云游；说明/附录文案改为「云游已接入主游戏」，附录链接改主游戏入口 |
| `index.html` | 标题副菜单新增「云游 · 御剑」按钮；首次提示文案改为「已接入主游戏」 |
| `scripts/test-yujian.mjs`（新增） | 39 项 Node 验收：存档隔离、落地结算/只领一次、返回原处、四处入口/触控/兜底静态检查 |
| `docs/handoff/REPORT_J-01.md` | 本报告 |
| `deliver/J-01/shots/*` | 1440/390 各 9 张截图（18 张）+ `flow-1440.json` / `flow-390.json` 原始走查记录 |

`git diff --stat`（不含新增文件）：

```
 index.html         |   3 +-
 scenes.html        |  42 +++++++++++++++++
 src/main.js        |  25 +++++++---
 src/scenes.js      | 120 +++++++++++++++++++++++++++++++++++++++++++++++-
 src/yujian/main.js | 132 ++++++++++++++++++++++++++++++++++++++++-------------
 yujian.html        |  67 +++++++++++++++++++++++++++++++++++
 6 files changed, 346 insertions(+), 43 deletions(-)
```

未改 `src/life.js`、`src/save-keys.js`、`src/codex.js`、`src/yujian/world.js` / `hero.js` / `fx.js`、`src/shijing/*`；未新增 npm 依赖（仅本地走查临时安装了 `three`/`esbuild`，`package.json`/`package-lock.json` 未改）。

---

## 2. 玩家可见（对应 DISPATCH §2）

- **V2-11 云游**：入口可达（标题 / 舆图 / 秘境面板 / 更多 4 处）；三区可飞（山门·云阶 / 剑冢·万剑 / 后山·三界门）；技能 5 个可用、破坏可见；落地 CG 可回主游戏或进后山；移动端 390 可触控前进。
- **见闻与奖励**：落地回主游戏弹出「带见闻回山」：列出新录见闻、见闻册进度、已飞三区、已入游历账（灵石/道行/悟），并写入本世命簿编年史；重复落地只按新增见闻发奖，不重复发。
- **返回原处**：从舆图进云游，云游顶栏「回舆图」回 `scenes.html?scene=map`；从秘境面板进，回 `scenes.html?panel=realm`；从标题进，顶栏「回标题」回 `index.html`。

---

## 3. 验收命令与原始输出摘要

| 门禁 | 结果 |
|---|---|
| `node --check src/yujian-bridge.js src/scenes.js src/main.js src/yujian/main.js scripts/test-yujian.mjs` | `SYNTAX_OK` |
| `node scripts/test-yujian.mjs` | `J-01 云游接入：PASS 39 · FAIL 0` |
| `node scripts/validate-content.mjs` | `汇总：ERROR 0 · WARN 2`（全绿，退出码 0） |
| `node scripts/test-ledger.mjs` | `===== 222 PASS / 0 FAIL =====` |
| `node scripts/test-first-hour.mjs` | `PASS 88 · FAIL 0 · WARN 1`（既有 Ⅲ-7） |
| `node scripts/test-endings.mjs` | `===== 41 PASS / 0 FAIL =====` |
| `node scripts/test-save.mjs` | `===== 15 PASS / 0 FAIL =====` |
| `node scripts/check-chain.mjs` | `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）` |

---

## 4. 实机走查（1440×900 与 390×844 各一遍）

工具：系统 Chrome 157 headless（SwiftShader 软件 WebGL）+ 本地 `vite` 开发服务（仅用于本地走查；`yujian.js` 由 `node scripts/build-yujian.mjs` 临时生成，`scenes.js` 由 esbuild 临时生成，均未入库）。原始记录：`deliver/J-01/shots/flow-1440.json`、`flow-390.json`。

### 4.1 主流程（两视口均通过）

| 步骤 | 1440 | 390 |
|---|---|---|
| 标题页「云游 · 御剑」按钮 | 可见，88.5×44；点击 → `yujian.html?from=index` | 可见，88.5×44；点击 → `yujian.html?from=index` |
| 舆图「御剑云游」热点 | 13 个热点，御剑云游 103.6×46；点击 → `yujian.html?from=scenes` | 13 个热点，御剑云游 70×44；点击 → `yujian.html?from=scenes` |
| 云游首屏 | `ready=true`，`loadMs=2148`（软件渲染），山门·云阶 | `ready=true`，`loadMs=1996`，触控盘 `display:flex`，前进键 56×44，`scrollW=390` |
| 前进 | 键盘 W + `sim(0.6)`：位移 9.44m，速度 19.05 | 真实 `touchStart` 点前进键：`onCls=true`，`sim(0.8)` 位移 15.48m，速度 20.3，`touchEnd` 后 `offCls=false` |
| 三区 | `teleport` gate/sword/backhill 均到位 | 同左 |
| 技能/破坏 | 九剑：`destroyed=1`，`energy=100` | 同左 |
| 见闻 | `gate_arch` / `giant_sword` / `three_gates` 均 true，`seenCount=3` | 同左 |
| 落地 CG | `cgPhase=show`，两按钮 44px 高 | 同左 |
| 回主游戏 | 点击「带见闻回宗门」→ `scenes.html?scene=map&yujian=return`，归来面板显示 | 同左 |
| 奖励 | 新录见闻 3 条；灵石 +6、道行 +3、悟 +1；编年史新增 `deed` 行 | 同左 |
| 主存档哨兵 | 云游期间 `lingxu.save.v1` 整串不变（`sentinelDuringYujian=true`、`sentinelStillSame=true`）；归来后 `sentinel='keep-me-J01'` 仍在，仅正常奖励字段变化 | 同左 |
| 云游存档 | `lingxu.yujian.v1` 记录 `landing.id`、`claimed`、`claimedSeen`；只写该键 | 同左 |
| 秘境面板 | `#realm-yujian` 194×44；进度行「御剑云游：见闻 3/6 · 已飞 3/3 区…」 | 同左，滚动到入口可见，`scrollW=390` |
| 更多抽屉 | `#btn-yujian` 可见，点击可进云游 | 同左 |
| 控制台 | `consoleErrors=[]`、`exceptions=[]`、`httpErrors=[]`、`logErrors=[]` | 同左 |

### 4.2 额外路径（1440 实测）

- 舆图 → 云游 → 顶栏「回舆图」：回 `scenes.html?scene=map`，不弹奖励、主存档 `chronicle` 仍为 0 行（未落地不结算）。
- 秘境面板 → 云游 → 顶栏「回舆图」：回 `scenes.html?panel=realm`（原处）。
- 落地 CG 点「入后山秘境」：仍进入 `shijing.html?from=yujian`（原有链路保留）。
- 缺图兜底：clone 缺 `assets/scenes/resp/realm-v3-960.jpg`，CG 走既有 CSS/SVG 水墨山退路，无白屏；加载层自带返回链接，WebGL 失败与 `<noscript>` 均有返回链接。

### 4.3 截图（18 张，`deliver/J-01/shots/`）

| 文件 | 内容 |
|---|---|
| `00-title-1440.png` / `-390.png` | 标题页「云游 · 御剑」入口 |
| `01-map-1440.png` / `-390.png` | 舆图「御剑云游」热点 |
| `02-yujian-gate-1440.png` / `-390.png` | 云游首屏（山门·云阶；390 含触控盘） |
| `03-yujian-sword-1440.png` / `-390.png` | 剑冢·万剑 |
| `04-yujian-backhill-1440.png` / `-390.png` | 后山·三界门（落地提示） |
| `05-yujian-cg-1440.png` / `-390.png` | 落地 CG（带见闻回宗门 / 入后山秘境） |
| `06-return-reward-1440.png` / `-390.png` | 回主游戏「带见闻回山」奖励面板 |
| `07-realm-panel-1440.png` / `-390.png` | 秘境面板御剑云游入口 + 进度行 |
| `08-more-drawer-1440.png` / `-390.png` | 更多抽屉「御剑云游」入口 |

---

## 5. 实现口径 / 限制 / 待 lead 定

1. **奖励数值**：新见闻每条折 灵石 +2 / 道行 +1（道行封顶 +6），一次 ≥3 条另 悟 +1；只对 `claimedSeen` 之外的新见闻发奖，重复落地不重复发。数值为本卡接入方案，**待 lead 定**是否调平。
2. **存档边界**：云游页只写 `lingxu.yujian.v1`；主游戏只在落地归来时按正常入口记账（`addLingshi` / `gainMerit` / `l.wu` / `life.log`），不改 `lingxu.save.v1` 既有字段语义；`lingxu.yujian.v1` 在旧字段 `v/seen/cgShown/routes/best` 之外只增 `landing/claimed/claimedSeen/trips`，旧云游存档可读。
3. **落地默认行为**：点击 CG 空白/任意键默认「带见闻回宗门」；想进后山秘境可点右侧按钮。若 lead 希望默认仍进后山，可改 `yujian.html` 按钮主次与 `goMainReturn` 绑定，**待 lead 定**。
4. **构建产物**：`yujian.js` / `scenes.js` 为构建产物，未入库（与基线约定一致）；线上发布仍由 `publish.sh` / 构建链生成。本卡未跑 `release-check` / `publish.sh`。
5. **性能**：headless SwiftShader 下 `loadMs≈2.0–2.1s`，真机 GPU 首屏/60fps 未测；缓存后 ≤1.5s 未在本环境验证。
6. **触控盘显示范围**：`@media (max-width: 760px), (pointer: coarse)` 显示，桌面键鼠不显示，不占桌面画面。

---

## 6. 推送证据

- 功能提交（代码 + 截图 + 本报告初稿）：`c16c9ee5948f0b929c0446e884935c26f546128b`
- 本地 `git rev-parse HEAD`（功能提交时）：`c16c9ee5948f0b929c0446e884935c26f546128b`
- `git push origin HEAD:refs/heads/deliver/J-01` 原始输出（exit 0）：

```
remote: 
remote: Create a pull request for 'deliver/J-01' on GitHub by visiting:        
remote:      https://github.com/Hangee-AI/xiuxian-assist/pull/new/deliver/J-01        
remote: 
To https://github.com/Hangee-AI/xiuxian-assist.git
 * [new branch]      HEAD -> deliver/J-01
```

- `git ls-remote origin refs/heads/deliver/J-01` 原始输出：

```
c16c9ee5948f0b929c0446e884935c26f546128b	refs/heads/deliver/J-01
```

- 说明：随后仅追加一次 docs-only 报告回填提交（§6 证据 + `deliver/J-01/REPORT_J-01.md` 副本）并正常推送；代码内容以 `c16c9ee` 为准，分支最终 HEAD 以 `git ls-remote` 最新输出为准。
