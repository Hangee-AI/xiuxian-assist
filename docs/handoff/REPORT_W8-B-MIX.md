# REPORT_W8-B-MIX · W8 B 组物料新旧混排重剪总汇总

> 日期：2026-12-20 · 分支：`deliver/W8-B-MIX`（从 `origin/deliver/R21-H5@1868dd9fd592f0426326bf8a684eb56c15bf924e` 切出，未 force）
> 基线：`1868dd9fd592f0426326bf8a684eb56c15bf924e`（1.0-rc.3 候选树；版本号未改，仍 `1.0.0-rc.2`）
> 截图证据提交：`00ead95e31b1b14849807432785a6a7fa1b86c37`（H5 真实构建走查）
> 范围：仅文档 / 物料 / 脚本 / 证据；**未改 `src/**`、未跑 build-* / vite / release-check / publish.sh、未部署、未 force、未碰 `main` / `lingxu/integration`**；J3/J4 云游内容未纳入、未等待。
> 结论：**B1 / B2 / B3 全部 PASS，物料自检 18 / 18 PASS**。

## 1. 本轮统一口径

- **主视觉**：H5 真实构建标题页实机（H2 定稿 A 马善政毛笔楷书 + `keyart-title-16x9` 背景），不重排标题与背景；片尾 / 1:1 仅压暗 / 虚化派生。
- **场景**：H1 回旧 12 图（`gate-v2` / `sect-map-hi` / `plaza` / `pano/*` / `tribulation`）+ 结局尾景；`*-v3` 只作事件 CG / 画廊 / 商店图候选，**不作场景背景**。
- **禁用**：P20 米白纸卡 UI、`w7f2-*` 旧图、W7 `.ogg` 音频、云游（J3/J4）画面。界面截图全部来自 H5 真实构建（`docs/review/r21/H5/shots/**`）。
- **数字**：只用 `docs/handoff/RULINGS_2026-12-19.md` R-19-01：事件 **755** / 约 **38.6 万字**（385,679）/ 开篇 **68** 覆盖 **97.1%** / 回响链 **72** / 单世 **129** 卡（纯读 **77–80**、含决策 **95–98**）/ **280 世 12/12**、合并最高 **11.43%** / 单 seed 最坏 **22.5%** 如实披露。旧数字 0 命中。
- **AI 披露**：与 `src/legal-config.js` / P-02 / P-04 §2 逐句一致（7 行），不夸大成纯人工，不宣称全部素材已清权；旧 8 首 BGM 授权待用户确认。
- **占位**：价格、发售日、运营主体、联系方式、预告片公开链接一律「待用户定」。

## 2. 交付索引

| 交付 | 报告 | 主要产物 | 关键哈希 / 结果 |
|---|---|---|---|
| B1 预告片重剪 | `docs/handoff/REPORT_W8-B1.md` | `docs/store/trailer/lingxu-1.0-trailer-16x9-1080p.mp4`（52.0s，13,835,466 B）、`lingxu-1.0-trailer-9x16-30s.mp4`（30.0s，4,805,424 B）、封面、逐镜表、README | 16:9 `95a4f276…11405`；9:16 `31d90830…525f`；NO_BLACK；I=-16.1 / -15.8 LUFS；DECODE_OK |
| B2 商店页 + 胶囊 | `docs/handoff/REPORT_W8-B2.md` | `docs/store/landing.html`、`privacy.html`、`terms.html`、`img/h5mix-*`（8+2）、`keyart-title-16x9.*`、3 胶囊、`media/landing-loop-1080p.mp4`（12s） | 胶囊 616×353 / 460×215 / 1920×620；双视口 18/18 PASS；31 本地引用 0 404 |
| B3 Press Kit | `docs/handoff/REPORT_W8-B3.md` | `press-kit/**`（23 文件）、`press-kit/lingxu-press-kit-1.0.0.zip`、`docs/handoff/PressKit.md` | zip 19,425,540 B，sha256 `1371f1a8a86f5e1ed4e8ba6ec39459a6a2d9040906257cdcdccee96eb215eea3`；unzip -t 通过 |
| 总证据 | `docs/review/w8/B-MIX/` | `validation.json`、`trailer-av-check.txt`、`build-trailer.log`、`finalize.log`、`landing-1440.png`、`landing-390.png`、`frames/*.jpg`、`source-manifest.json` | 18 / 18 PASS |

## 3. 与上一版的总差异（哪张图换了、为什么）

1. **B1 预告片**：上一版用 W7 keyart / `w7f2-*` / W7 事件 CG / W7 CLEAR `.ogg` 音轨；本版全部换为 H5 真实构建（`01-title` 标题页 H2 定稿 A、`03-intro-a/04-intro-b/05-pano` 进场与山门全景、12 场景回旧图、`07-first-card` 首卡、`30/31/33-trib` 渡劫、`34-ending` 结局），音轨换 H4 回旧 BGM + `intro-amb`。原因：视觉回退 + H2/H3/H4 改版，上一版图与音频口径失效。
2. **B2 商店页**：以 `origin/deliver/W8-B2` 结构为底（基线 landing 仍是旧 717 / `w7f2-*`）；删除 10 张 `w7f2-*`；`w7ss-*` 8+2 图换为 `h5mix-*` 8+2（首卡/舆图/山门/藏经阁/剑冢/渡劫/结局，全 H5 实机）；`keyart-title-16x9` 换 H5 标题页实机；3 张胶囊换底图重出；首屏循环换 12s H5 实机；文案去掉云游宣传句、修正纯读 77–80、更新来源与授权披露。原因：上一版视觉不作数、统一混排口径、R-19-01。
3. **B3 Press Kit**：8 张截图换 H5 实机（标题/进场全景/首卡/舆图/山门/丹房/渡劫/结局）；keyart 16:9 换 H5 标题页实机、1:1 同图派生；事实表改 1.0 候选版（版本号未改 `1.0.0-rc.2`）与 R-19-01；AI 声明保持与 P-02/P-04 逐句一致并补物料来源说明；授权说明补混排来源与 BGM 待确认；重出 zip。Logo 保留 W7-F2 品牌字标不动。原因：与 B1/B2 同口径，替换旧视觉素材。

## 4. 门禁结果

### 4.1 本轮物料自检（18 / 18 PASS，`docs/review/w8/B-MIX/validation.json`）

- 1440×900 / 390×844 双视口：无横向溢出；15 张图全部加载；console error 0 / pageerror 0 / requestfailed 0；失效锚点 0；首屏视频 `readyState=4`；privacy/terms 无溢出。
- 本地引用 31 处 0 404；旧数字 / 禁用词 0 命中；图片与胶囊尺寸全对；press-kit zip 23 文件且 `unzip -t` 通过。
- 预告片：16:9 1920×1080 52.0s + 9:16 1080×1920 30.0s；`blackdetect` → **NO_BLACK**；响度 I = -16.1 / -15.8 LUFS（上一版 -15.4 / -14.8，同量级），Peak -4.6 / -2.7 dBFS；解码 `DECODE_OK`。
- AI 声明：`press-kit/legal/ai-disclosure-zh.txt` == `src/legal-config.js` 7 行（程序比对 True）。

### 4.2 仓库基线门禁（按纪律不重跑，引用 `docs/handoff/REPORT_R21-H5.md`）

- `release:check`：**71 PASS / 0 FAIL**（H5 收敛后）。
- `build:all`：exit 0。
- `validate-content`：ERROR 0 · WARN 2；`node --check src/*.js`：exit 0。
- `test-*`：29 绿 / 1 红（仅 `test-w7-j00` 基线注释顺序；`test-proving` 不存在）。
- 版本号：未改，`package.json` 仍 `1.0.0-rc.2`。

## 5. 证据路径

- 自检与渲染：`docs/review/w8/B-MIX/`（`validation.json`、`validation-run.log`、`trailer-av-check.txt`、`build-trailer.log`、`finalize.log`、`landing-1440.png`、`landing-390.png`、`frames/*.jpg`、`source-manifest.json`）
- 脚本：`deliver/W8-B-MIX/build_trailer.py`、`build_store_assets.py`、`finalize_materials.py`、`validate_materials.py`
- 素材来源：`docs/review/r21/H5/shots/1920x1080/**`、`docs/review/r21/H5/shots/390x844/**`（提交 `00ead95`）
- 资产清单：`docs/store/img/h5mix-manifest.json`、`docs/store/capsule/capsule-manifest.json`、`press-kit/manifest.json`、`docs/store/trailer/sha256sums.txt`

## 6. 待用户定 / 待 lead 定

- **待用户定**：价格、发售日、运营主体、发行商、联系方式、预告片公开播放链接、Steam 商店页链接、官方社媒。
- **待用户确认**：H4 回旧 8 首 BGM 的授权凭证（不宣称清权）。
- **待 lead 定**：正式版号（rc.3 候选树，仓库版本号未改）；W7 88 条 BLOCKED 素材闭环与 Steamworks AI 披露回执；J3/J4 云游内容是否进入后续物料。
