# REPORT_R21-H1 · 1.0-rc.3 热修 H1：场景图回旧 + 被否资产黑名单

结论：PASS（H1 范围全部验收项通过；跨卡残留见 §6，均不在本卡允许改动文件内）

## 1. 基线与分支

- 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git`
- 基线：`main = d5fd84da311b3df31b4328a355749d93b1c3b1bc`（`git fetch origin --tags && git reset --hard origin/main`）
- 分支：`deliver/R21-H1`（从 `origin/main` 拉，未 force、未推 `main`、未推 `lingxu/integration`）
- 本卡代码/证据提交：`27d1bae481718e68a74eb0b66c540d94c56141ab`（分支 `deliver/R21-H1`）；随后仅追加本行 SHA 回填的报告提交，最终 HEAD 以 `git rev-parse HEAD` 为准
- 改动文件（严格遵守文件边界）：
  - 修改：`src/scenes.js`、`scripts/release-check.mjs`
  - 新增文档：`docs/packaging/ASSET-PURPOSE-v3.md`、`docs/handoff/ASSET-VETO.md`、`docs/handoff/REPORT_R21-H1.md`
  - 新增证据：`docs/review/r21/H1/`
  - 未动：`index.html`、`src/main.js`、`src/bgm.js`、`src/audio.js`、`scripts/publish.sh`、`package.json` 版本号（仍 `1.0.0-rc.2`）、`package-lock.json`（已还原）

## 2. 改了什么

### 2.1 `src/scenes.js`：12 场景 `img` 回旧图

| 场景 key | 场景 | 新 `img`（旧图） |
|---|---|---|
| `gate` | 山门 | `./assets/scenes/gate-v2.jpg`（兜底 `gate-v2.webp`，见 §2.4） |
| `map` | 舆图（水墨宗门） | `./assets/scenes/sect-map-hi.jpg`（兜底 `sect-map-hi.webp`） |
| `plaza` | 宗门广场 | `./assets/scenes/plaza.jpg`（兜底 `plaza.webp`） |
| `library` | 藏经阁 | `./assets/pano/library.jpg` |
| `forest` | 迷雾森林 | `./assets/pano/forest.jpg` |
| `alchemy` | 丹房 | `./assets/pano/alchemy.jpg` |
| `sword` | 剑冢 | `./assets/pano/sword.jpg` |
| `realm` | 秘境 | `./assets/pano/realm.jpg` |
| `tribulation` | 渡劫台 | `./assets/scenes/tribulation.jpg`（兜底 `tribulation.webp`） |
| `fu` | 符山 | `./assets/pano/fu.jpg` |
| `zhen` | 阵眼 | `./assets/pano/zhen.jpg` |
| `shop` | 百宝阁 | `./assets/pano/shop.jpg` |

同步收口（同一文件内，避免残留被否场景图作图）：
- `ENDING_SCENE_ART`（结局尾景 7 处场景 + 3 个 keyart 项）全部改为旧图路径；
- `PANEL_ART`（洞府 / 因果账面 / 渡劫台面板）改为旧图（`pano/cave.jpg`、`pano/library.jpg`、`scenes/tribulation.jpg`）；
- 删除 `sceneArtMeta()` 里按 `*-v3`/`keyart-v3-*` 拼响应式 WebP 的分支（旧图直出，`srcset:''`），删除 `SCENE_RESP`/`sceneRespSet`；
- `src/scenes.js` 内 `-v3.` 字面量清零（`grep` 0 命中）；
- 新增图鉴「新景画稿 · H-03 候选（不进场景背景）」区块：`V3_GALLERY` 12 项（`gate/sect-map/plaza/library/forest/alchemy/realm/tribulation/fu/zhen/shop/cave`），把 12 张 `*-v3.jpg` 作为画廊/事件 CG/加载页/商店图候选保留引用，不浪费；点击进灯箱。

### 2.2 24 张 `*-v3` 保留、不删、去向清单

- 实测基线仓库里没有 `*-v3.webp`：H-03 24 个文件实际为 **12 张 `*-v3.jpg`（随包展示）+ 12 张 `*-v3.png`（源图母版）**；另有 `resp/` 下 48 个 v3 场景派生（保留未引用）。
- 新增 `docs/packaging/ASSET-PURPOSE-v3.md`：逐个文件列出「文件 → 新用途 → 是否已被引用」，并覆盖 30 张 `w7-e*` CG（`w7-e1..30.webp` 仍由 `src/data_events_ext15.js` 事件卡与 `CG_SHIPPED` 引用，只做事件 CG/画廊，不进场景背景）。
- 12 张 `*-v3.jpg`：是（`src/scenes.js` 图鉴候选区块 `V3_GALLERY`，`V3_SUFFIX` 拼接，不写死 `-v3.` 字面量）；12 张 `*-v3.png`：否（`publish.sh` 明确排除 `*-v3.png` 不进发布包）。

### 2.3 `docs/handoff/ASSET-VETO.md`：被否资产黑名单

登记并写明「不得再进主流程，复用需用户重新确认」：
- H-03 `*-v3` 场景图全家（12 键 × jpg/png + resp 派生，逐项列表）；
- W7 24 条 `sfx-*.ogg` 合成音效（逐文件名，共 24 条）；
- W7 5 首 `.ogg`（`theme-title-01` / `bgm-gate-01` / `bgm-main-01` / `bgm-backhill-01` / `bgm-tribulation-01`）；
- `keyart-title` 系列（`16x9`/`9x16` 的 webp/jpg）：**仅限标题页/标题加载视觉**，不得改作场景背景/事件 CG/结局图等；附解除记录表（暂无）。

### 2.4 `scripts/release-check.mjs`：新增断言（3 条）

1. `scenes.js 场景 img 不再引用 -v3 场景图`：扫描 `src/scenes.js` 所有 `img: '...'` 字符串，命中 `-v3.(webp|jpg|jpeg|png)` 即 FAIL；
2. `scenes.js 12 场景 img 一一指向旧图`：逐个核对 12 场景块 `img` 等于上表旧图路径；
3. `被否 W7 音频未被主流程引用`：扫描 `src/scenes.js`、`scenes.html`、`dist/scenes.html`，命中 `sfx-*.ogg` 或 5 首 W7 `.ogg` 即 FAIL。

另在 `scenes.js` 做了构建兼容：`build:all` 的 `slim-dist` 会把 `dist/assets/scenes/*.jpg` 转 WebP 并删除 jpg，因此 `gate/map/plaza/tribulation` 4 个 scenes 目录旧图加了 `oldImg` 指向同图 WebP 派生；图鉴候选 v3 jpg 也带 `onerror` 回落同名 WebP。实测 `slim-dist` 后 4 场景 `currentSrc` 正确落到 `gate-v2.webp` / `sect-map-hi.webp` / `plaza.webp` / `tribulation.webp`（naturalWidth 正常）。

## 3. 命令结果

（完整输出见 `docs/review/r21/H1/release-check.txt`、`docs/review/r21/H1/commands.txt`）

### 3.1 grep / 语法

```
$ grep -n -- "-v3\." src/scenes.js
(0 命中，exit 1)

$ node --check src/scenes.js && node --check scripts/release-check.mjs
OK

$ ls public/assets/scenes/*-v3.{jpg,png} | wc -l
24
```

`src/scenes.js` 全部 `img:`（25 处：12 场景 + 10 尾景 + 3 面板）均为旧图/非场景图，无 v3。

### 3.2 `npm run release:check`

环境：`npm install --ignore-scripts`（electron 下载超时，忽略 postinstall），本地正交构建 `npm run build` → `node scripts/build-split.mjs` → `npm run build:viewer` → `npm run build:yujian` → `node scripts/slim-dist.mjs`；clone 基线缺的 `dist/assets/endings/*.webp` 由 `slim-dist` 补齐。

```
> lingxu-xianxia@1.0.0-rc.2 release:check
> node scripts/release-check.mjs

PASS scenes.js 场景 img 不再引用 -v3 场景图 · 25 处 img 均为旧图/非场景图
PASS scenes.js 12 场景 img 一一指向旧图 · 12/12 旧图
PASS 被否 W7 音频未被主流程引用 · 3 个主流程文件均无 sfx-* / W7 ogg 引用
PASS yujian.html 存在
PASS yujian.js 存在 · 1246 KB
...（中间 58 项全 PASS，完整输出见 release-check.txt）
PASS metrics:gate 按 R-18-08（322,508 字 / 实读门槛 / R-18-08 标注） · scripts/metrics-content.mjs 含 R-18-08 / 322508 / 实读门槛

全部通过
```

结果：**63 PASS / 0 FAIL，exit 0**（`slim-dist` 后的 dist 上复跑同样 63 PASS）。

## 4. 验收证据（`docs/review/r21/H1/`）

- 截图：`docs/review/r21/H1/screenshots/1920/01-map-1920x1080.png` … `12-shop-1920x1080.png`（12 张）
- 截图：`docs/review/r21/H1/screenshots/390/01-map-390x844.png` … `12-shop-390x844.png`（12 张）
- 校验记录：`docs/review/r21/H1/screenshots/verify.json`：24/24 `ok=true`，每张记录 `src`、`currentSrc`、`naturalWidth`、无 `fate-pick`/开门浮层；12 场景实际加载源逐一等于上表旧图（`gate-v2.jpg` 2730px、`sect-map-hi.jpg` 2848px、`plaza.jpg` 2048px、`pano/library.jpg` 2880px …）。
- 目视核对：舆图=`sect-map-hi.jpg` 水墨宗门（非旧 v3 黑山天梯）；山门=`gate-v2.jpg` 雾中石门（石阶 + 牌楼 + 石狮）；其余 10 场景与旧图一致（1920 与 390 均取景可见）。
- 录屏：`docs/review/r21/H1/walkthrough-12-scenes.mp4`（50.68s，1280×720，H.264），顺序 `舆图→山门→广场→藏经阁→森林→丹房→剑冢→秘境→渡劫→符山→阵眼→百宝阁`；每场景停留约 3s，逐场景 `src` 见 `docs/review/r21/H1/walkthrough-log.json`。
- 说明：走查使用 `scenes.html?scene=<key>` 深链实测 12 个 2D 场景（现有 `scenes.js` 在舆图点热点时，多数地点会优先跳 `panorama.html` 3D 全景，2D 场景是 `?scene=`/全景缺失兜底路径；本卡只改场景图引用，未动该路由）。截图/录屏里的额外 HUD/事件卡是现网玩法界面，未做删改。
- 命令/门禁输出：`docs/review/r21/H1/commands.txt`、`docs/review/r21/H1/release-check.txt`。

## 5. 文档/清单产出

- `docs/packaging/ASSET-PURPOSE-v3.md`
- `docs/handoff/ASSET-VETO.md`

## 6. 已知残留 / 未做项（如实登记）

1. **v3 仍有旧引用（非本卡文件）**：`src/break-cine.js` 破境演出 `bg` 仍引用 `./assets/scenes/cave-v3.webp`、`realm-v3.webp`、`tribulation-v3.webp`（且基线里这些 `.webp` 实际不存在，为 H-03W 遗留）；该文件不在本卡允许改动清单，建议后续卡改为旧图（`pano/cave.jpg`、`pano/realm.jpg`、`scenes/tribulation.jpg`）并补 `release-check` 全源扫描。
2. **W7 音频旧引用仍在（H3/H4 范围）**：`src/audio.js`、`src/bgm.js`、`src/title-theme.js`、`src/yujian/fx.js` 仍引用 24 条 `sfx-*.ogg` / 5 首 `.ogg`；本卡按文件边界未动，音频门禁先卡主流程页面与 `src/scenes.js`，H3/H4 合入后建议把断言扩到全 `src/` 与构建产物（`dist/scenes.js` 目前打包了 `audio.js`，全量扫描会 FAIL）。
3. **`keyart-title` 仍在标题链路被引用**：`index.html` 与 `scenes.html` 的 `#lx-boot` 加载页仍用 `keyart-title-*`（仅标题/标题加载视觉，符合黑名单“仅限标题”口径；标题改造归 H2，本卡未动）。
4. **命名差异**：任务写 24 张 `*-v3.webp`，基线仓库实际是 12 张 `*-v3.jpg` + 12 张 `*-v3.png`（无 `*-v3.webp`）；本卡未额外生成/提交 WebP 文件，避免重复占用包体与越界加文件；`slim-dist` 构建后 `dist` 中会生成对应 WebP 副本。
5. **`slim-dist` 兼容已做兜底**：4 个 scenes 目录旧图（gate/map/plaza/tribulation）依赖 `oldImg` 回落 WebP；若后续改 `slim-dist` 跳过旧图或调整转换规则，兜底链不受影响。
6. **未做**：H2（标题文字）、H3（开场 CG）、H4（BGM/音效回滚）、构建发布到线上、改版本号、push `main`/`lingxu/integration`、修改任何被列为 H2/H3/H4 的文件。`publish.sh` 未跑（按卡要求不发布）。
