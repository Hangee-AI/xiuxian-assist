# REPORT W7-B8F · 标题页三帧接 B1 主视觉 + B8 一致性 P0 收口

> 2026-12-19 · W7-B8F · 基线 `lingxu/integration @ b00c2f2` · 交付分支 `deliver/W7-B8F`
> 依据：`origin/deliver/W7-B8:docs/review/w7/B8/consistency-audit.md` / `.json`（P0 共 9 条）、`docs/handoff/REPORT_W7-A3.md`（残留项 ①：B1 到位后换 4 处路径）、`docs/handoff/REPORT_W7-B1.md`（`public/assets/art/w7/` 12 文件）。
> 范围：只换标题页三帧主视觉引用（B1 资产只读不改图）；未改三帧切换 / 7.2s 交叉淡入 / 9.2s 慢推时序；未改路由与存档 key；未改 A1/A4/B5/B6/B7 等其他卡面。

---

## 0. 结论

1. **标题页三帧已接 B1 新主视觉**：山门 `keyart-title-16x9/9x16.{webp,jpg}`、云游 `keyart-yujian-16x9/9x16.{webp,jpg}`、后山 `keyart-backhill-16x9/9x16.{webp,jpg}`；桌面/横屏取横版 1920×1080，竖屏/移动取 B1 独立重构竖版 1080×1920；旧 H-03 `keyart-v3-a` / `keyart-v3-c` / `forest-v3` 在标题页代码中 **0 引用**。
2. **B1 资产零改动**：`public/assets/art/w7/` 12 个文件 sha256 与 W7-B1 交付一致（12/12）；只改引用，未重新生成、未重编码、未改图。
3. **A3 时序未破**：`transition: opacity 1900ms`、`titleFramePush 9.2s ease-out`、轮换 `7200ms`（低画质 `9000ms`）原样保留；`test-title-page` **31 PASS / 0 FAIL**。
4. **B8 P0 9 条逐条核实**：9/9 文件在基线仍存在；基线标题页直接引用其中 8 个（`index.html` 4 / `src/main.js` 4），已全部换引用；修复后标题页旧引用 **0**。第 9 条 `forest-v3.jpg` 基线标题页未直接引用（旧场景 P1，归 B5/B6），保留未删。9 条 P0 的 B8 owner 均为 `W7-A3 / lead`，**无 A4/B5/B7 卡面 P0**，无需标「归属他卡、未重复修」的条目。
5. **门禁全过**：`node --check` 776/0 · `validate-content` ERROR 0 · WARN 2 · `test-title-page` 31/0 · `test-first-hour` 88/0/1 · `check-chain` OK · `build:all` exit 0 · `release:check` 38 PASS 全部通过 · `verify_w7_b8f` 12/0。

---

## 1. 改了哪些文件（含行号）

> **碰热文件顶部标注**：`index.html`（L2）、`src/main.js`（L2）均已加 `W7-B8F 标注段（碰热文件）`。

| 文件 | 行号 / 位置 | 内容 |
|---|---|---|
| `index.html` | L2 | 顶部 `W7-B8F 标注段（碰热文件）` |
| `index.html` | L38 | 主视觉注释改为 B1 `keyart-title-16x9`（1920×1080 WebP/JPG） |
| `index.html` | L396–L436 | 首帧「山门」内联挂载：竖屏 `<source media="(orientation: portrait)">` 引 `keyart-title-9x16.webp/.jpg`；横屏 WebP/JPG 引 `keyart-title-16x9.webp/.jpg`；`img.width/height` 2560×1440 → 1920×1080；保留解析即挂载 / `fetchPriority=high` / `gate-lite` 底层占位 |
| `src/main.js` | L2 | 顶部 `W7-B8F 标注段（碰热文件）` |
| `src/main.js` | L918–L938 | `TITLE_EXTRA_FRAMES`：`yun` 改引 `keyart-yujian-{16x9,9x16}.{webp,jpg}`；`back` 改引 `keyart-backhill-{16x9,9x16}.{webp,jpg}` |
| `src/main.js` | L941–L975 | `buildTitleFrame()`：按 `portraitWebp/portraitJpg` 追加竖屏 `<source>`；横屏 WebP/JPG 逻辑不变；`img.width/height` 改 1920×1080 |
| `scripts/release-check.mjs` | L57–L63 | `keyartRefs` 正则纳入 `assets/art/w7/`（同时兼容旧 `assets/scenes/...keyart-v3` 路径防 404） |
| `scripts/release-check.mjs` | L84–L102 | `KEYART_SOURCES` 纳入 B1 12 文件；旧 H-03 `keyart-v3-a` 5 文件因仍被序章/破境/场景引用，保留校验（共 17 项） |
| `scripts/publish.sh` | L89、L238 | `dist-share` 与发布树目录白名单加入 `art`（B1 竖版等未被显式覆盖的文件也能随包） |
| `scripts/publish.sh` | L129–L142 | 显式覆盖同步 B1 12 个 `assets/art/w7/keyart-*` 文件到 `dist-share`（旧 `keyart-v3-a` 5 条保留） |

**未触碰**：`public/assets/art/w7/**`（只读）、`src/scenes.js`、`src/life.js`、`scenes.html`、`src/style.css`、`src/prologue.js`、`src/break-cine.js`、`sw.js`、路由与 `lingxu.save.v1` 等存档 key；`main` / `lingxu/integration` 未推，未 force。

---

## 2. B8 一致性 P0 逐条核实（9 条）

完整逐条记录见 `docs/review/w7/B8F/p0-verification.md` / `.json`（`deliver/W7-B8F/` 同副本）。

| # | P0 路径 | 基线标题页引用 | 修复后 | 其他现存引用（非标题页） | 处置 / 归属 |
|---:|---|---|---|---|---|
| 1 | `public/assets/scenes/resp/keyart-v3-a-960.webp` | `index.html:411` | — | `src/prologue.js:271`、`sw.js:48` | 标题页已换 B1；旧文件保留；W7-A3 / lead |
| 2 | `public/assets/scenes/resp/keyart-v3-a-1600.webp` | `index.html:411` | — | `src/prologue.js:271`、`sw.js:49` | 同上 |
| 3 | `public/assets/scenes/resp/keyart-v3-a-1600.jpg` | `index.html:419,420` | — | `src/prologue.js:272`、`sw.js:51` | 同上 |
| 4 | `public/assets/scenes/keyart-v3-a.jpg` | `index.html:419` | — | `src/break-cine.js:53,109`、`src/scenes.js:536`、`sw.js:52` | 同上 |
| 5 | `public/assets/scenes/resp/keyart-v3-c-960.webp` | `src/main.js:922` | — | — | 标题页已换 B1；旧文件保留 |
| 6 | `public/assets/scenes/resp/keyart-v3-c-960.jpg` | `src/main.js:923` | — | — | 同上 |
| 7 | `public/assets/scenes/keyart-v3-c.jpg` | `src/main.js:923` | — | `src/break-cine.js:72,91,110`、`src/scenes.js:535,3208` | 同上 |
| 8 | `public/assets/scenes/resp/forest-v3-1440.jpg` | `src/main.js:928,929` | — | — | 同上 |
| 9 | `public/assets/scenes/forest-v3.jpg` | —（标题页未直接引用） | — | `src/scenes.js:191,534` | 旧场景 P1（B5/B6），保留未删；非标题页 |

- **核实结论**：9/9 文件在基线仍存在，未被波 2 合入的分支顺手改掉；标题页 8 条直接引用均已在本卡替换，修复后为 0。
- **归属检查**：B8 审计 9 条 P0 的 owner 均为 `W7-A3 / lead`，无 A4/B5/B7 卡面 P0；已核对并行分支 `origin/deliver/W7-A4` / `W7-B5` / `W7-B7` 均未接 B1 主视觉（仍为旧 keyart），本卡未改其卡面。
- 旧 `keyart-v3-a/c` 仍被 A1 序章、D5 破境演出、scenes 等引用，故**只换标题页引用，不删旧文件**；`forest-v3.jpg` 属旧场景 P1，不在本卡范围。

---

## 3. 改前 → 改后（标题页三帧）

| 帧 | 改前（基线 b00c2f2） | 改后（W7-B8F） |
|---|---|---|
| 山门 `gate` | `assets/scenes/resp/keyart-v3-a-960/1600.{webp,jpg}` + `keyart-v3-a.jpg` | `assets/art/w7/keyart-title-16x9.{webp,jpg}`（横）+ `keyart-title-9x16.{webp,jpg}`（竖） |
| 云游 `yun` | `assets/scenes/resp/keyart-v3-c-960/1600.{webp,jpg}` + `keyart-v3-c.jpg` | `assets/art/w7/keyart-yujian-16x9.{webp,jpg}` + `keyart-yujian-9x16.{webp,jpg}` |
| 后山 `back` | `assets/scenes/resp/forest-v3-640/960/1280/1440.jpg` | `assets/art/w7/keyart-backhill-16x9.{webp,jpg}` + `keyart-backhill-9x16.{webp,jpg}` |
| 时序 | 1900ms 交叉淡入 / 9.2s 慢推 / 7200ms 轮换（低画质 9000ms） | **未改** |

- 1920×1080 实拍：`before-1920x1080.png`（旧 keyart）→ `after-1920x1080.png`（B1 山门）；另补 `after-1920x1080-frame-yun.png` / `after-1920x1080-frame-back.png` 证明云游/后山两帧已换；`after-390x844.png` 证明竖屏加载 B1 9x16 竖版（`currentSrc` 为 `keyart-*-9x16.webp`，`scrollWidth=390` 无溢出）。
- 截图元数据：1920×1080 四张 + 390×844 一张；`after` 三帧图片 `naturalWidth>0`、`complete=true`、请求路径均为 `assets/art/w7/keyart-*`。

---

## 4. 门禁（复跑命令 + 实测）

| 命令 | 结果 | 证据 |
|---|---|---|
| `node --check`（全部已跟踪 js/mjs/cjs + 新脚本） | `checked=776 fail=0` | `docs/review/w7/B8F/gates/node-check.log` |
| `node scripts/validate-content.mjs` | ERROR 0 · WARN 2（既有） | `docs/review/w7/B8F/gates/validate-content.log` |
| `node scripts/test-title-page.mjs` | **PASS 31 · FAIL 0** | `docs/review/w7/B8F/gates/test-title-page.log`、`test-title-page.json` |
| `node scripts/test-first-hour.mjs` | **PASS 88 · FAIL 0 · WARN 1** | `docs/review/w7/B8F/gates/test-first-hour.log` |
| `node scripts/check-chain.mjs` | exit 0 · 全部 OK | `docs/review/w7/B8F/gates/check-chain.log` |
| `npm run build:all` | exit 0（dist 产出 `keyart-title/yujian/backhill` 新引用） | `docs/review/w7/B8F/gates/build-all.log` |
| `node scripts/release-check.mjs` | **38 PASS · 全部通过**（主视觉 17 项源文件/同步校验含 B1 12 + 旧 5） | `docs/review/w7/B8F/gates/release-check.log` |
| `node deliver/W7-B8F/verify_w7_b8f.mjs` | **PASS 12 · FAIL 0** | `docs/review/w7/B8F/gates/verify-w7-b8f.log` |

`verify_w7_b8f.mjs` 覆盖：B1 12 文件 sha256 未变、横竖尺寸 1920×1080 / 1080×1920、标题页旧路径 0 引用、B1 12 条引用齐全、时序常量未改、热文件顶部标注、release-check/publish.sh 口径、P0 9 条核实、5 张截图尺寸、test-title-page 31/0、旧 P0 文件 9/9 保留未删。

---

## 5. 证据与交付路径

- 交付：`deliver/W7-B8F/`（`README.txt`、`result.json`、`p0-verification.{md,json}`、`verify_w7_b8f.mjs`、`capture-title.mjs`、`SHA256SUMS.txt`）
- 证据：`docs/review/w7/B8F/`
  - `before-1920x1080.png`、`after-1920x1080.png`、`after-1920x1080-frame-yun.png`、`after-1920x1080-frame-back.png`、`after-390x844.png`
  - `p0-verification.md` / `.json`
  - `test-title-page.json`（31 PASS / 0 FAIL）
  - `gates/*.log`、`SHA256SUMS.txt`
- 报告：`docs/handoff/REPORT_W7-B8F.md`（本文件）

---

## 6. 边界与残留

- **未改路由 / 存档 key**：`scenes.html?first=1`、`yujian.html?from=index`、`shijing.html?from=index`、`panorama.html` 与 `lingxu.save.v1` 等均未动（`test-title-page` 路由/旧链接断言 31/31 通过）。
- **未改 B1 图**：`public/assets/art/w7/` 12 文件 sha256 与 W7-B1 一致；未新增/删除/重编码。
- **旧文件保留**：B8 审计 9 个 P0 旧文件未删；`keyart-v3-a/c` 仍供 A1 序章 / D5 破境 / scenes 使用；`forest-v3.jpg` 旧场景替换属 P1（B5/B6），本卡不重复修。
- **未改 `sw.js`**：其 `KEY_IMAGES` 仍预缓存旧 `keyart-v3-a`（文件仍存在，不 404）；B1 新图首次在线访问会走运行时缓存；若后续要离线首访即预缓存 B1 12 图，可另卡在 `sw.js` 增补并升 `CACHE_VERSION`（本卡未触碰，避免扩大范围）。
- **构建产物**：`dist/` 与 `build:all` 生成到根目录的未跟踪 JS（`abyss.js` / `petal2d.js` / `shijing.js` / `yujian.js` 等）未提交；提交前已清理。
- **推送**：仅推 `deliver/W7-B8F`，不推 `integration` / `main`，未 force；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token；先清 `credential.helper`），未写入文件/报告/`.git/config`。
