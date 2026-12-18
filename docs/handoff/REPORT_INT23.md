# REPORT_INT23 · 灵墟集成分支并入 W7 波 1 全量合流

- 日期：2026-12-19（Asia/Shanghai）
- 集成分支：`lingxu/integration`
- 基线（起点）：`2d1fa4fec060c0daf404aae9ff39698c41dabf6d`（`2d1fa4f`，LX-INT22 远端 tip）
- 合入范围：任务列出的 W7 波 1 分支 **16 条**（任务正文写「15 条」，实际清单 16 行 / 16 个分支，全部按清单合入；见 §1）
- 代码/测试 HEAD：`fc6abfbb4e6c2bd3dcfff79dd695f2238262ff7b`（`fc6abfb`，本报告另起 docs 提交）
- `--no-ff` 合并提交：`a826d40` … `afcc227`（逐条合入，逐条 `node --check`，未用 `-s ours`）
- 版本号：仍 `0.4.0`；未推 `main`，未 force，未改写远端历史。
- 结论摘要：**16 条分支 tip 与任务记录/`ls-remote` 逐一相符；全部 `--no-ff` 合入并逐条语法检查；冲突均手工双侧保留或按新功能正确整合，无 `-s ours` 吞并；L-02 台账最终 651 条（563 CLEAR + 88 BLOCKED）且 `verify-rights-ledger` 100.00%；全部门禁通过（含 `test-title-page` 31、`test-first-hour` 88/0/1、`release:check` 38 PASS）；`metrics:gate` 如实 21/25 FAIL（E1 新增 30 事件后由 22/25 变为 21/25，未改阈值）；已重打可玩包并逐字节校验。**

---

## 1. 合入前 tip 核对

使用临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token，仅进程环境变量；repo 无 `credential.helper` 残留）执行 `git ls-remote --heads origin`，结果如下（完整输出见 `/tmp/lxint23/ls-remote.txt`）：

| 分支 | 记录 tip | 远端实测 tip | 相符 |
|---|---|---|---|
| 基线 `lingxu/integration` | `2d1fa4f` | `2d1fa4fec060c0daf404aae9ff39698c41dabf6d` | 是 |
| `assistant/W7-A1` | `8a94b02` | `8a94b02b34d27fcfaf3f30d0859830263181790f` | 是 |
| `deliver/W7-A2` | `ed3f7f1` | `ed3f7f1a7e7b238aaef661b5b243ca3ee85c162e` | 是 |
| `deliver/W7-A3` | `be53819` | `be5381930c340335570fff8a8fc37b5683cec827` | 是 |
| `deliver/W7-A4` | 取远端当前 tip | `e0c8aa1856fc4221b81e111110592dbadc67c5ad` | 是（记录为「取远端当前」） |
| `deliver/W7-B1` | `9547e87` | `9547e87f31bb73059e2fa8c538c9bd987f3f1cbd` | 是 |
| `deliver/W7-B2` | `1853a6a` | `1853a6a81a9bcb9d80d10726edca4884978695bc` | 是 |
| `deliver/W7-B3` | `c3bd8aa` | `c3bd8aa4be7ca7c7d9d9df7d4f0aa177fe26e68c` | 是 |
| `deliver/W7-B4` | `6551f14` | `6551f14ca7021c08155acd37c7597d73986855c9` | 是 |
| `deliver/W7-C1` | `4170b23` | `4170b23804125c7450c96aad21a0e6d310ca7b0c` | 是 |
| `deliver/W7-C2` | `9f2538a` | `9f2538a3b40515b606eb5522137d10e5b3cdbe59` | 是 |
| `deliver/W7-C3` | `901cae1` | `901cae1277aa1e99eee24fccc65147bdd0cb7990` | 是 |
| `deliver/W7-D1` | `195c7d0` | `195c7d0fef287dadfe97bc9e61f361d88325601a` | 是 |
| `deliver/W7-D3` | `b8b0c28` | `b8b0c28d03f79a3f7eed62064caac5fe19471486` | 是 |
| `deliver/W7-D5` | `1f9a2b5` | `1f9a2b58b1046eb8a038cd7afef155630e67f4b0` | 是 |
| `assistant/W7-E1` | `4b3da65` | `4b3da654d41f44b11e3c1bc916b230cd4233c201` | 是 |
| `deliver/W7-F4` | `475f8a6` | `475f8a6795c95ea4f4e22e9365a37ee0afbdc02b` | 是 |

> 全部 16 分支均以基线 `2d1fa4f` 为 merge-base（A4 分支虽然报告写基于 A2，但远端树基于 `2d1fa4f`，本次按 A2→A4 顺序合并，A4 的命格/开局改动已落在 A2 之后）。

## 2. 逐条合入记录（`--no-ff`）

每条合并后立即对本次改动（含自动合并）的 `*.js / *.mjs / *.cjs` 执行 `node --check`，全部通过（无输出/exit 0）。

| # | 分支 | 合入提交 | 冲突文件 | 合入后检查 |
|---:|---|---|---|---|
| 1 | `assistant/W7-A1` | `a826d40311b11d8bd7542d962cce278d1cc778c5` | 0（`src/scenes.js` 自动合并） | `src/prologue.js`、`src/scenes.js` OK |
| 2 | `deliver/W7-A2` | `f21a5c6bd8d752f5c26a5b844a2e115e5412ec94` | 0（`src/scenes.js` 自动合并） | `scripts/test-first-card.mjs`、`src/scenes.js` OK |
| 3 | `deliver/W7-A3` | `b1560538dc57e8f519c76113c61d79573c38c737` | 0 | `scripts/test-title-page.mjs`、`src/main.js` OK |
| 4 | `deliver/W7-A4` | `177c6b069eee67e392c0e1a506af6f059af67d5d` | 0（`src/scenes.js` 自动合并；`REPORT_W7-A2.md` 与 A2 相同） | `scripts/test-fate-flip.mjs`、`src/scenes.js` OK |
| 5 | `deliver/W7-B1` | `96be130962a26eb1b0a77ff86dfffd02c82488f8` | 0 | 无 JS 文件改动；台账 142 条 |
| 6 | `deliver/W7-B2` | `e46eb71c596c28385c21705a44ee7d7fa3ddee6f` | `docs/packaging/L-02-rights-ledger.json`、`.md` | 台账 202 条；`src/scenes.js` OK |
| 7 | `deliver/W7-B3` | `855c79cb956f14cd67fb36a741814bc094554a3e` | `L-02-rights-ledger.json`、`.md` | 台账 218 条；`src/scenes.js` OK |
| 8 | `deliver/W7-B4` | `412c8a9770b00729cd51eec43a201cdeb797be3d` | 0（`scenes.html`、`src/scenes.js` 自动合并） | `src/achievements.js`、`src/codex.js`、`src/icons-w7.js`、`src/realm_map.js`、`src/scenes.js` OK |
| 9 | `deliver/W7-C1` | `81a12a04764a5750c9c4cdd2277e7e4071e3e8a1` | `L-02-rights-ledger.json`、`.md`、`src/main.js` | 台账 219 条；`scripts/verify-rights-ledger.mjs`、`src/main.js`、`src/title-theme.js` OK |
| 10 | `deliver/W7-C2` | `5bf9753d05c1cae95a1df1758707c1bbd372b252` | `L-02-rights-ledger.json`、`.md` | 台账 223 条；`src/backhill/main.js`、`src/bgm.js`、`src/pano.js`、`src/scenes.js`、`src/shijing.js` OK |
| 11 | `deliver/W7-C3` | `69ae461924e77f3d7b7837fb18ea62ffb01fe329` | `L-02-rights-ledger.json`、`.md`、`src/scenes.js` | 台账 247 条；`src/audio.js`、`src/scenes.js`、`src/yujian/fx.js`、`src/yujian/main.js` OK |
| 12 | `deliver/W7-D1` | `d5d3b6e30cc1a4b1a08975c5e19b713130ceba91` | 0（`scenes.html`、`src/scenes.js`、`src/life.js` 自动合并） | `scripts/test-duel.mjs`、`src/duel_v2.js`、`src/life.js`、`src/scenes.js` OK |
| 13 | `deliver/W7-D3` | `aeb941961af558ac579e350097eb600edccd38dd` | `src/scenes.js` | `src/alchemy.js`、`src/scenes.js` 等 OK |
| 14 | `deliver/W7-D5` | `5c3f50f4e9e2642807bdde9b67c6e0c7045f98f1` | `src/scenes.js` | `scripts/test-breaking-cine.mjs`、`src/break-cine.js`、`src/main.js`、`src/scenes.js`、`src/settings.js` OK |
| 15 | `assistant/W7-E1` | `b9903530bb1bfbb7b4aa5d2724501fba83801a83` | 0（`src/life.js` 自动合并） | `scripts/validate-content.mjs`、`src/data_events_ext15.js`、`src/life.js` OK |
| 16 | `deliver/W7-F4` | `afcc227d2369376852759de780bcc1d008bfbdc6` | `index.html`、`src/main.js`、`src/scenes.js` | `src/main.js`、`src/scenes.js`、`src/share-card-model.js`、`src/share-card.js` OK |
| — | 合流后修正：L-02 补登 B4 图标 | `9bf325b9b34c5c74ccbb386fc26c6be0449408a4` | — | 台账 651 条；verify 100% |
| — | 合流后测试适配 | `fc6abfbb4e6c2bd3dcfff79dd695f2238262ff7b` | — | 3 个测试脚本 `node --check` OK |

## 3. 冲突清单与解法

1. **`docs/packaging/L-02-rights-ledger.json` / `.md`（B2/B3/C1/C2/C3 连续冲突）**
   - JSON：以合并侧全量 + 冲突侧新增按 `path` 取并集重建（不丢条目、不改已有条目）；`scope_note` 计数按合并后实际条目重算。B2 +60、B3 +16、C1 +1（C2 复用同一主题曲条目，去重）、C2 +4、C3 +24，逐步得到 142→202→218→219→223→247 条。
   - MD：两侧新增的 W7 说明段/表格行全部保留，标题页头注与 JSON `w7_*` 段保留；0.1 计数表与总账数字按合并后条目/字节重算；`## 16/17` 分段原文保留。合流后修正了脚本替换误伤的一行 H-03 响应式派生表行（恢复 60 / 3,688,132）。
   - 最终（含 B4 补登，见 §4）：**651 条 / 60,147,018 B**；`clearance`：**CLEAR 563 + BLOCKED 88**（B1 12 + B2 60 + B3 16，全部保留并如实统计）；4 条 Purple Planet `record_only` 仍 `REMOVED`。`verify-rights-ledger`：`pass:true`、`matched=651/651`、**100.00%**、missing/extra/hash/size/dup/incomplete 全 0，11 条禁用音频 `found=[]`。
2. **`src/main.js`（C1）**
   - 冲突在标题页启动段：HEAD 有 `setupMenuHoverSfx(); setupTitleBackdrop();`，C1 有 `startTitleTheme();`。**两侧全部保留**：先保留原两项初始化，再调用 `startTitleTheme()`。
   - F4 合并时 `src/main.js` 为新增监听（`menu-share` / `menu-saves`），保留新增两行；A3 标题页逻辑与 C1 主题曲启动均未丢。
3. **`src/scenes.js`（C3 注释头 / D3 炼丹手感 / D5 破境 / F4 结局）**
   - C3 合并：顶部冲突为 B3 标注段 vs C3 标注段，**两段整段保留**；C3 其余音效接线自动合并。
   - D3 合并：`[data-alch-craft]` 点击处理冲突。D3 把旧「一键开炉」改为「投料 → 火候/一笔 → 开炉」分步流程，旧块中的结算逻辑已移入 D3 的 `alchCommit()`。解法：采用 D3 新流程（保留其整段），同时在 `alchCommit()` 中并入 C3 的「成丹/炸炉只响一条结果音 + `gain('alchemy', 22, true)` 静默」口径，避免两套音效叠加，D3 的 `test-alchemy-feel 14/0` 与既有 `test-alchemy 125/0` 均通过。
   - D5 合并：`playBreak` 冲突。D5 用 `playBreakthroughCine(opts, done)` 取代旧内联 DOM/定时器实现，采用 D5 整段（`test-breaking-cine 135/0` 断言 `playBreak` 不再含 `setTimeout`/写死时长并委托演出层）。
   - F4 合并：两处结局字卡（`showDeparture` / 大限结局）冲突。**两侧语义都保留**：保留 C3 的 `ending_bell` / `brush_write` / `e.stopPropagation()`，同时保留 F4 的 `#share-card` 点击（含 `buildShareCardModel` / `openShareCardDialog` 与 fallback 文案）与 C3 的 `save-chronicle` 落笔音。
4. **`index.html`（F4）**
   - 冲突为副菜单按钮：保留 F4 新增的 `#menu-share`（分享卡）与 `#menu-saves`（存档），与 A3 标题页主菜单/六项原副菜单并存（最终八项副菜单）。
5. **B4 图标与 L-02 的合流收口（重要口径说明）**
   - B4 分支交付了 `public/assets/icons/w7/**` **404 个文件**（40 图标 × 深色/高对比双主题 × SVG/4 档 PNG + sprite/合图），但 B4 报告/分支按交付纪律**未改 L-02 台账**。合流后 `verify-rights-ledger` 报 `files_not_in_ledger=404`、一致率 37.94%（这会让硬门禁失败）。
   - 解法：在合流后补登 `w7_b4` 共 404 条（脚本读取真实字节/sha256；`clearance=CLEAR`，项目原创程序化矢量，无第三方素材），并保留 B1/B2/B3 的 88 条 BLOCKED。最终条目 **651 = 基线 130 + B1 12 + B2 60 + B3 16 + B4 404 + C1 1 + C2 4 + C3 24**（其中 C1/C2 共用 1 首主题曲不重复计）；`verify-rights-ledger` 100.00%。
6. **合流后测试适配（不改产品行为）**
   - `scripts/test-title-page.mjs`：F4 按设计新增「分享卡 / 存档」两项副菜单，将 A3 断言从「六项副菜单」更新为「八项副菜单」并保留全部原 30 项检查；结果 **31 PASS / 0 FAIL**。
   - `scripts/test-first-card.mjs` / `scripts/test-fate-flip.mjs`：A1 序章（12.5s）在首局身份层之前播放，两脚本原等待 12s 内直进身份层；增加「检测到 `#lx-pg-skip` 先点跳过序章」步骤（只测各自 A2/A4 目标），分别 **10 PASS / 0 FAIL**、**31 PASS / 0 FAIL**。

## 4. 碰热文件顶部标注与关键项确认

**碰热文件顶部标注段（源码内标注 + 本报告记录）**

- `src/scenes.js`：顶部有 `W7-B3 触碰标注段`（L1–7）、`W7-C3` 音效接线标注（L8–10）、文件头内 `W7-D5 标注段（碰热文件）`（L14–20）；正文分点保留 `W7-B4`（L73/L428）、`W7-D1`（L2076）、`W7-D3`（L3326/L4321）、`W7-E1`/`A1/A2/A4/C2/F4` 接线改动。
- `scenes.html`：顶部 L2 `<!-- W7-D5 标注段（碰热文件）... -->`；正文保留 `W7-D5`（L809）、`W7-D1`（L2784）、`W7-D3`（L3072）、`W7-A4`（L3461）、`W7-B4`（L4355）样式段。
- `index.html`：A3 标题页 2.0 样式/首帧标注（L194/L396）；F4 副菜单 `menu-share` / `menu-saves`（L455–456）；A3 定义的主菜单与其余入口保留。
- `src/main.js`：顶部 L1 `W7-D5 标注段（碰热文件）`；A3 标题页 2.0（L13/L915）、F4 分享卡入口（L351）、C1 主题曲（L742/L1148）、D5 闪白设置（L419 一带）均在。
- `src/life.js`：E1 挂钩已生效——L93 `import { EVENTS_EXT15 } from './data_events_ext15.js';`，L5657 `EVENTS.push(..., ...EVENTS_EXT14, ...EVENTS_EXT15);`（合流后行号因其他分支插入顺延；E1 分支原 L5641，内容一致）；D1 斗法 2.0 的 `mode:'v2'` 分派亦已并入。
- 其余音效/音频热文件：`src/audio.js`、`src/yujian/fx.js`、`src/yujian/main.js` 顶部保留 `W7-C3` 标注；`src/bgm.js` 顶部保留 `W7-C2` 标注。

**逐项核验**

- **CSS 括号与静态 id 重复**：`index.html`、`scenes.html` 各 1 个 `<style>` 块；**去掉注释后花括号配平均为 0**（`scenes.html` 有一处基线既有注释内含 `}`，注释剥离后正常）；静态 `id` 总数 `index 35` / `scenes 96`，**重复 id 均为 0**。
- **C3 音频 vs C1/C2 BGM/主题曲共存**：`src/audio.js` 保持 24 条 `FILE_SFX` + 回退配方；`src/bgm.js` 映射 4 首场景 BGM（gate/main/backhill/tribulation）并保留 `startSynth()` 回退；`src/title-theme.js` 独立加载 `theme-title-01.ogg`；`src/main.js` 同时启动 `startTitleTheme()`。dist 实测：`assets/voice/bgm/` 5 个 Ogg（1 主题曲 + 4 BGM）、`assets/voice/sfx/` 25 个（24 新音效 + `chest_open.mp3`），无互相覆盖，禁用 11 音频 0 命中。
- **B4 图标替换 + A3 标题页菜单**：dist `assets/icons/w7` 404 文件齐全；`src/scenes.js` 的 `iconHtml`、`src/codex.js`、`src/achievements.js`、`src/realm_map.js` 均引用 `src/icons-w7.js`；标题页八项副菜单（云游/后山秘境/命簿/分享卡/存档/设置/说明/制作名单）由 `test-title-page` 31/0 验证。
- **D5 `scenes.html` 标注段**：顶部标注、`.bc-*`/闪白样式段与 `src/break-cine.js` 均在；`test-breaking-cine` 135/0 通过。
- **E1 `src/life.js` L93/L5641**：见上，import 与 `EVENTS.push` 两处均生效；`validate-content` 事件数 717（基线 687 + E1 30），`test-first-hour 88/0/1` 通过。

## 5. 全量门禁（合流后最终树 `fc6abfb`，日志 `/tmp/lxint23/gates/`）

| 门禁 | 结果 | 摘要 |
|---|---|---|
| `node --check`（全量 774 个 JS/MJS/CJS） | 0 | `checked=774 fail=0` |
| `validate-content` | 0 | **ERROR 0 · WARN 2**（内容校验通过；事件 717） |
| `test-ledger` | 0 | **222 PASS / 0 FAIL** |
| `test-first-hour` | 0 | **88 PASS / 0 FAIL / 1 WARN**（既有 Ⅲ-7） |
| `test-endings` | 0 | **99 PASS / 0 FAIL** |
| `test-fates` | 0 | **87 PASS / 0 FAIL** |
| `test-breaking` | 0 | **108 PASS / 0 FAIL** |
| `test-breaking-cine` | 0 | **135 PASS / 0 FAIL** |
| `test-duel` | 0 | **199 PASS / 0 FAIL** |
| `test-alchemy` | 0 | **125 PASS / 0 FAIL** |
| `test-alchemy-feel` | 0 | **14 PASS / 0 FAIL** |
| `test-save` | 0 | **15 PASS / 0 FAIL** |
| `test-goals` | 0 | **41 PASS / 0 FAIL** |
| `test-yujian` | 0 | **39 PASS / 0 FAIL** |
| `test-risk` | 0 | **97 PASS / 0 FAIL** |
| `test-sw-nav` | 0 | **10 PASS / 0 FAIL**（308 重定向 23 次 · 1440×900） |
| `test-probe-html` | 0 | **6 PASS / 0 FAIL** |
| `test-title-page` | 0 | **31 PASS / 0 FAIL** |
| `check-chain` | 0 | **OK 剑狱账只多一行、runs 只 +1** |
| `verify-rights-ledger` | 0 | **`pass:true` · 651/651 · 100.00%**；BLOCKED 88 保留；`prohibited.files_found=[]`；`record_only.all_absent=true` |
| 额外：`test-first-card` | 0 | **10 PASS / 0 FAIL**（跳过序章后首卡 19.5s，目标 ≤20s） |
| 额外：`test-fate-flip` | 0 | **31 PASS / 0 FAIL** |

## 6. 构建 / 发布检查 / 性能 / 节奏 / 指标

- **`npm run build:all`**：exit 0；`dist` **674 个文件 / 60,537,079 B**；`dist/assets/icons/w7` 404 文件。
- **`npm run release:check`**：exit 0，**38 PASS / 0 FAIL「全部通过」**。
- **`perf-k14 --runs 7`**：exit 0。

| 目标 | 中位可交互(ms) | FCP(ms) | DCL(ms) | Load(ms) | 请求数 | 传输量(KB) | 失败 |
|---|---:|---:|---:|---:|---:|---:|---:|
| title | 301 | 76 | 272 | 340 | 10 | 2,966.4 | 7 |
| scenes | 158 | 124 | 138 | 158 | 8 | 3,399.3 | 0 |
| yujian | 1,513 | 84 | 12,210 | 12,210 | 3 | 718.8 | 0 |
| shijing | 1,382 | 104 | 5,741 | 5,741 | 4 | 3,903.1 | 0 |

> `title` 的「失败 7」为 7 轮各 1 次轻量镜像缺素材 404（`assets/video/intro-a-poster.jpg`、`assets/hero/hero_face.png`），与 INT18–INT22 同口径；`title` 中位从 59ms 升至 301ms，与标题页新增三帧/分享卡/主题曲初始化及 10 个请求（原 6）有关，仍为冷启低延迟量级。

- **`sim-pace --runs=40`**：exit 0。
  - 每世事件卡：中位 **119** · p10 108 · p90 124 · min 103 · max 125 · mean 117.5（主拍中位 60 / 余拍 59）
  - 去重：每世唯一中位 119 · 40 世共抽 4,700 张，重复 10 张（0.21% / 去重率 99.79%）· 余拍重复 0
  - 空档年合计 0；决策点（卡+行动）中位 177
  - 字数（density 口径）中位 29,836；450 字/分：纯阅读中位 **66 分**（p10 60.2 / p90 77.6）· 含决策 **82 分**（p10 74.9 / p90 93.9）；实读口径中位 32,473 字 → 72 / 88 分
- **`metrics:gate`**：exit 1，**如实 FAIL 21/25**（阈值未改；运行生成的 `docs/handoff/metrics-0.4.0.{json,md}` 已还原不提交）。
  - 基线 `lingxu/integration @ 9bf325b` · package 0.4.0
  - 内容量：事件 **717** · 心事 265 · 人物 44 · 开篇 42 · 回响链 46 · 主线 4 章 54 节点 · 图鉴 10 类 244/190 · data 中文 **346,716**
  - 节奏 40 世：中位 119 卡 · 纯读 66 分 · 含决策 82 分（实读 72/88）· 重复 0.21% · 空档年 0
  - 结局 R-18-02：默认 40 世 10/12 · 280 世 11/12（单 seed 最高单类 27.5%）
  - 硬门槛 FAIL 4 项：`content.events 717（目标 ==687）`、`content.data_cjk_chars 346716（目标 ==324488）`、`r1801.rare.mean_300_pct 24.6（目标 >=30）`、`r1802.multi_seed_280.kinds 11（目标 ==12）`
  - 其余为「披露未达」项（不改变硬门槛计数）：R-18-06 中位卡 119 vs 118、纯读 66 vs 65、含决策 82 vs 81、实读 72 vs 71 / 88 vs 87、重复 0.21% vs 0.13%、reach 事件覆盖 20.5% vs 100%。

## 7. 旧口径与新口径的差异

1. **指标口径（R-18-06 / R-18-08）**
   - 旧口径（LEAD_NOTES 0.4.0 / R-18-06）：事件 **687**、`data_*.js` 中文 **324,488**、40 世中位 **118 卡 / 纯读 65 分 / 含决策 81 分**、实读 31,978 字 → 71/87、重复 0.13%。更早 0.3.1 的 `637 / 261,185 / 113 / 66 / 81` 已作废。
   - 新口径（本次 E1 +30 高光事件卡 + W7 内容合流后实测）：事件 **717**、中文 **346,716**、40 世中位 **119 卡 / 纯读 66 分 / 含决策 82 分**（实读 32,473 字 → 72/88）、重复 0.21%、空档年 0；R-18-01 稀有层 300 世均值 24.6%（<30），R-18-02 默认 40 世 10/12、280 世 11/12。
   - 因此 `metrics:gate` 由 INT22 的 22/25 变为 **21/25**：旧的 `pace.pure_minutes`（59→66）已不再 FAIL，但新增了 `content.events`（717≠687）与 `r1801.rare.mean_300_pct`（24.6<30）两项 FAIL；`content.data_cjk_chars`（346,716≠324,488）与 `r1802.multi_seed_280.kinds`（11<12）继续 FAIL。按 E1 报告，阈值常量按 R-18-08 待 lead 统一复算，本卡未改 `metrics-content.mjs`。
   - 事件卡出现率（E1）：批次覆盖 40/300 世 100%，但单卡 40 世 7.5%–45%（均值 26.9%）、300 世均值 24.1%→本次复算 24.6%；是否沿用 R-18-01 分层口径待 lead 定。

2. **首卡口径（A2 19.5s vs A1 序章合流后）**
   - 旧口径（W7-A2 单独分支）：W6-06 模型下「标题页 → 身份层 → 第一张事件卡」= **19.5s**（含标题页 5s，不含序章；从点「启航」起算 14.5s）。
   - 新口径（A1+A2+A4 合流）：点「新开一世」先播 **12.5s 序章**（可跳过，`?nointro=1`/`skipIntro`/`reduceMotion` 缩短为 1.8s），再进身份层和首卡。若把序章计入 W6-06 模型，总时长将超过 30s；A1 报告以「首个可点选择 13.7s / 实际点击交接首卡 17.8–18.1s」作交接参考。本次保留 A2 的 19.5s 首卡口径（测试中先跳过序章），**是否需要把序章计入「首卡 ≤30s」对外口径、或对首局默认跳过序章，待 lead 拍板**。

3. **台账口径**
   - 旧口径（INT22）：`public/assets/**` 130 条 / 36,239,399 B，全部 CLEAR。
   - 新口径（INT23）：加入 B1 12（BLOCKED）+ B2 60（BLOCKED）+ B3 16（BLOCKED）+ B4 404（CLEAR）+ C1 1 + C2 4 + C3 24（CLEAR）= **651 条 / 60,147,018 B**；**CLEAR 563 + BLOCKED 88**；BGM 不再要求「包内 0 首」，改为包内 5 首原创 BGM 全部 CLEAR 入账、11 条未授权遗留音频仍禁用。

## 8. 可玩包 `lingxu-1.0.0-rc-playable.zip`

- 路径：`/workspace/lingxu-1.0.0-rc-playable.zip`
- 字节数：**45,275,253 B**（43.18 MiB）
- 文件数：**675 个文件**（674 个 `dist/` 运行文件 + `START.md`；`unzip -Z1` 条目 702，含目录条目）
- SHA256：`64bc890f8756cc924f620bb671ed9f163e9d7087ca7881ef04d1d44b32117bdc`
- 结构：顶层 `lingxu-1.0.0-rc-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`、source map、token/keystore。
- 校验：
  - `unzip -t` → `No errors detected in compressed data`.
  - 解压后 `dist/` 与工作区 `dist/` `diff -rq` → **0 差异**；674 个 `dist/` 文件逐项 `sha256sum` 清单 `cmp` → **逐字节一致**。
  - dist 中 11 个禁止音频命中 0；`assets/voice/bgm/` 5 首原创 Ogg、`assets/voice/sfx/` 25 条、`assets/icons/w7` 404 文件齐全。

## 9. 推送状态

- 使用临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token；仅进程环境变量，未写入 remote URL / `.git/config` / 报告 / 日志；`credential.helper` 实测为空）执行：
  - `git push origin HEAD:refs/heads/lingxu/integration` → `push_rc=0`，`2d1fa4f..fc6abfb HEAD -> lingxu/integration`。
  - 随后本报告/回填文档另起 docs 提交并再次快进推送到 `lingxu/integration`（最终 tip 以 `git ls-remote` 为准）。
- 未推 `main`，未 force；未触发 403，无需 bundle。

## 10. 残留待拍板

1. **W7-B1/B2/B3 平台生图条款与「AI生成」标识（P0 / BLOCKED 88 条）**：模型/权重/条款未归档，Steam 预生成 AI 披露回执待补；raw 输出右下角标识按卡面裁除，若平台条款要求保留需 lead 拍板替换或换本地扩散通道。补齐前 88 条不得宣称「已清权」。
2. **B4 图标合规收口**：本次已按项目原创（脚本矢量）补登 404 条 CLEAR 入 L-02；如需法务/lead 复核，可按 `w7_b4` 段核对脚本与证据。旧 `public/assets/npc/h04r/h04r-icon-{pill,talisman,sword}.png` 保留未删（B4 报告建议后续清理）；炼丹火候「文/武/猛/煨」四字未图标化。
3. **`metrics:gate` 21/25 FAIL**：E1 +30 事件后事件/中文数/稀有层均值/280 世结局四硬项与 R-18-06 披露项需 lead 按 R-18-08 统一复算常量或定新口径；未改阈值、未回改内容凑数。
4. **序章与首卡口径**：A1 12.5s 序章是否计入「首卡 ≤30s」对外口径、是否允许同一会话刷新只播一次（需新增纯会话键）；A2 旧口径 19.5s（不含序章）已保留在测试（跳过序章），待 lead 统一。
5. **A2 极小刷新窗口**：首卡结算后、命格未选时刷新不重开首局漏斗；是否补首局兜底待定。
6. **A1 离线纸纹**：`assets/textures/paper.jpg` 未加入 `sw.js` 的 `KEY_IMAGES`，离线序章可能缺纸纹；是否加入待定。
7. **C1/C2/C3 Ogg-only**：旧 Safari 可能不支持 Ogg（回退合成古琴/静默跳过）；是否补 AAC/M4A 副本（约 +6–9 MB 与 5 条台账）待 lead 定。P-28/P-06 音频规划文档仍写旧口径，待同步。
8. **D1 旧斗法引擎去留**：旧 5 回合六式保留兼容（`mode:'v2'` 才走 2.0）；是否 1.0 后清理旧引擎/其它调用方切 v2、2.0 是否支持用符服丹，待定。
9. **D3 手感层边界**：目前纯手感（命中只影响评语/推进，不改变 `alchemy.craft` 成算）；是否需要「跳过手感直接结算」开关、是否让命中影响数值待定。
10. **D5 闪白设置**：`lingxu.settings.v1` 新增 `flash` 字段（只增不改）；旧档默认开，待确认。
11. **E1 单卡出现率**：单卡 40 世 ≥60% 未达（批次覆盖 100%），是否沿用 R-18-01 分层口径待定。
12. **A3 标题页文案/存档入口**：A3 卡面八项菜单未含存档；本次合流后 F4 已提供 `#menu-saves` 与 `#menu-share`，若对外口径应保持 A3「六项」需 lead 决定是否砍掉 F4 两入口（当前按两侧保留）。
13. **已知轻量镜像 404**：`assets/video/intro-a-poster.jpg`、`assets/hero/hero_face.png` 等既有缺素材 404 仍存在（不影响游玩与门禁通过）。
