# 被否资产黑名单（ASSET-VETO）

> 2026-12-19 · 基线 `main = d5fd84d` · 维护：lead / 工程卡（R-21 H1 建档）
> **铁律：列在本页的资产不得再进主流程；如需复用，必须由用户重新确认（书面点头）并在此页登记解除记录，否则任何构建/发布不得启用。**
> 背景：1.0-rc.2 翻车根因之一是 H-03 被否资产没有黑名单（见 `docs/handoff/FIXPLAN_2026-12-19_VISUAL_AUDIO_ROLLBACK.md`）。本页为 R-21 防复发门禁的事实源。

## 1. 禁止进入主流程的资产

### 1.1 H-03 场景图家族（`*-v3` 场景图全家）

范围：`public/assets/scenes/` 下 12 个键 × 3 类落盘

| 键 | 随包展示图（不得作场景背景） | 源图母版（不进发布包） | 响应式派生（不得再被场景引用） |
|---|---|---|---|
| `gate` | `gate-v3.jpg` | `gate-v3.png` | `resp/gate-v3-{640,960,1280,1440}.jpg` |
| `sect-map` | `sect-map-v3.jpg` | `sect-map-v3.png` | `resp/sect-map-v3-{640,960,1280,1440}.jpg` |
| `plaza` | `plaza-v3.jpg` | `plaza-v3.png` | `resp/plaza-v3-{640,960,1280,1440}.jpg` |
| `library` | `library-v3.jpg` | `library-v3.png` | `resp/library-v3-{640,960,1280,1440}.jpg` |
| `forest` | `forest-v3.jpg` | `forest-v3.png` | `resp/forest-v3-{640,960,1280,1440}.jpg` |
| `alchemy` | `alchemy-v3.jpg` | `alchemy-v3.png` | `resp/alchemy-v3-{640,960,1280,1440}.jpg` |
| `realm` | `realm-v3.jpg` | `realm-v3.png` | `resp/realm-v3-{640,960,1280,1440}.jpg` |
| `tribulation` | `tribulation-v3.jpg` | `tribulation-v3.png` | `resp/tribulation-v3-{640,960,1280,1440}.jpg` |
| `fu` | `fu-v3.jpg` | `fu-v3.png` | `resp/fu-v3-{640,960,1280,1440}.jpg` |
| `zhen` | `zhen-v3.jpg` | `zhen-v3.png` | `resp/zhen-v3-{640,960,1280,1440}.jpg` |
| `shop` | `shop-v3.jpg` | `shop-v3.png` | `resp/shop-v3-{640,960,1280,1440}.jpg` |
| `cave` | `cave-v3.jpg` | `cave-v3.png` | `resp/cave-v3-{640,960,1280,1440}.jpg` |

处置：
- **不得再作场景背景**（12 主场景、结局尾景、面板头图、加载页背景、转场换景底图）。
- **用户裁决（R-21 H5 收敛轮，2026-12-19）**：`*-v3` 图**可以作事件 CG / 画廊 / 商店图**，仅「场景背景」不能用。`src/break-cine.js` 的破境演出属事件 CG 用途，引用 `cave-v3.webp` / `realm-v3.webp` / `tribulation-v3.webp` 为**允许用途**（不再是残留）。
- 文件**不删**，保留在包内；事件 CG / 图鉴画廊 / 商店图可直接启用（见 `docs/packaging/ASSET-PURPOSE-v3.md`）；加载页背景仍不在允许范围。
- 现状（R-21 H1）：`src/scenes.js` 的 12 场景/尾景/面板头图全回旧图，场景 `img:` 0 处 `-v3.`；12 张 v3 jpg 在图鉴画廊区块（`V3_GALLERY`）被引用（允许用途）。

### 1.2 W7 合成音效（24 条 `sfx-*.ogg`）

`public/assets/voice/sfx/` 下以下 24 条（W7-C3 合成，用户判「太难听」）：

```
sfx-alchemy-done.ogg  sfx-break-fail.ogg   sfx-break-ok.ogg      sfx-brush-write.ogg
sfx-btn-click.ogg     sfx-card-flip.ogg    sfx-codex-open.ogg    sfx-echo.ogg
sfx-ending-bell.ogg   sfx-fail.ogg         sfx-ledger-settle.ogg sfx-paper-page.ogg
sfx-seal-stamp.ogg    sfx-sword-ring.ogg   sfx-talk-tick.ogg     sfx-thunder.ogg
sfx-yj-allsword.ogg   sfx-yj-break.ogg     sfx-yj-insight.ogg    sfx-yj-nine.ogg
sfx-yj-pickup.ogg     sfx-yj-rain.ogg      sfx-yj-seal.ogg       sfx-yj-slash.ogg
```

处置：不得被主流程（scenes / index / pano / shijing / yujian 等）引用；rc.3 期间用旧 WebAudio 合成音效兜底；重做音效需先过试听页（`docs/review/audio-audition/`）并由用户逐条挑选。

### 1.3 W7 合成 BGM（5 首 `.ogg`）

`public/assets/voice/bgm/` 下：

```
theme-title-01.ogg
bgm-gate-01.ogg
bgm-main-01.ogg
bgm-backhill-01.ogg
bgm-tribulation-01.ogg
```

处置：不得被主流程引用（BGM 回旧 8 首 mp3 / 旧合成兜底，由 H3 卡处理 `src/bgm.js` / `src/title-theme.js` / `src/main.js`）；文件保留待用户确认后另作处置。

### 1.4 `keyart-title` 系列（**仅限标题**）

范围：`public/assets/art/w7/keyart-title-16x9.{webp,jpg}`、`keyart-title-9x16.{webp,jpg}`，以及 `docs/store/`、`docs/packaging/W7-gallery/` 等处的同名分发件。

处置：**只允许用于标题页（含标题首屏/加载页标题视觉）**；不得改作场景背景、事件 CG、过场/结局图或非标题用途。标题页文字系统改造（H2）保留此图口径；若要把该系列移作他用或替换，须用户重新确认。

## 2. 门禁与复核

- `scripts/release-check.mjs`（R-21 H1 新增）：
  - `src/scenes.js` 的 `img:` 出现 `-v3.` 场景图 → **FAIL**；
  - `src/scenes.js` 12 场景 `img` 必须逐一等于旧图路径 → 否则 **FAIL**；
  - 主流程文件（`src/scenes.js`、`scenes.html`、`dist/scenes.html`）引用 `sfx-*.ogg` 或 5 首 W7 `.ogg` → **FAIL**。
- 合入前复核：`git log -S '<被否资产名>'` 检查是否被改回主流程；截图/录屏证据按 `docs/review/r21/H1/` 留档。
- 解除流程：用户在任务/对话中明确同意 → 在「解除记录」表登记日期、资产、范围、确认原文摘要 → 再改代码。

## 3. 解除记录

| 日期 | 资产 | 解除范围 | 用户确认依据 | 经办 |
|---|---|---|---|---|
| —（暂无） | — | — | — | — |
