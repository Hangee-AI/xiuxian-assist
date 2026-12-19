# REPORT_W8-B2 · 商店页与胶囊图重出（新旧混排口径）

> 结论：**PASS**（`docs/store/landing.html` 已按 W8-B2 既有结构更新为 H5 混排口径；截图换 H5 实机；三种胶囊重出；首屏循环重制；双视口渲染 18/18 自检通过）
> 分支：`deliver/W8-B-MIX`（基线 `origin/deliver/R21-H5@1868dd9fd592f0426326bf8a684eb56c15bf924e`）· 2026-12-20
> 构建来源 commit：`1868dd9fd592f0426326bf8a684eb56c15bf924e`（1.0-rc.3 候选树；版本号未改，仍 `1.0.0-rc.2`）
> 截图证据 commit：`00ead95e31b1b14849807432785a6a7fa1b86c37`（H5 真实构建走查）· 未改 `src/**`

## 1. 口径核对

| 要求 | 执行结果 |
|---|---|
| 从 `docs/store/landing.html` 与 W8-B2 既有结构更新 | 以 `origin/deliver/W8-B2` 的 `landing.html` / `privacy.html` / `terms.html` 为结构底稿（基线 main 的 landing 仍是 1.0-rc.2 旧 717 口径与 `w7f2-*` 旧图）；保留结构，替换全部视觉与来源口径 |
| 主视觉 | `docs/store/img/keyart-title-16x9.webp/.jpg` 重出为 H5 标题页实机（H2 定稿 A 马善政毛笔楷书 + `keyart-title-16x9` 背景），不重排 |
| 场景图 | 图库使用 H5 实机回旧场景（`14-map` / `15-gate` / `17-library` / `20-sword`）；文案明确回旧图口径 |
| `*-v3` 只作候选，不得当场景背景 | 本页 0 处 `*-v3`；场景全部为回旧图 |
| 禁止 P20 米白纸卡 UI、`w7f2-*` 旧图 | 删除 10 张 `w7f2-*`；全页 0 处旧图 / P20 引用；截图全部来自 H5 真实构建 |
| 云游内容暂不进物料 | 从商店页玩法清单移除「云游御剑三段路、6 处见闻」宣传句；未加 J3/J4 内容 |
| 数字只用 R-19-01 | 755 / 385,679（约 38.6 万字）/ 68 / 97.1% / 72 / 129 / 纯读 77–80 / 含决策 95–98 / 280 世 12/12 / 11.43% / 22.5% 如实披露；修正页内「纯读 75–80」为 77–80；旧数字 0 命中 |
| 胶囊尺寸 | 616×353、460×215、1920×620 三种全部重出 |
| 截图换 H5 实机 | 8 张 1920×1080 + 2 张 390×844，全部复制自 `docs/review/r21/H5/shots/**` |
| 价格/发售日/运营主体/联系方式/预告片链接 | 全部保持「待用户定」 |

## 2. 交付物与哈希

### 2.1 商店页与循环

| 文件 | 说明 | 大小 | SHA-256 |
|---|---|---:|---|
| `docs/store/landing.html` | 混排口径落地页（1440×900 / 390×844 验收） | — | 见 git |
| `docs/store/privacy.html` / `terms.html` | 从 W8-B2 结构带入，未改法律口径 | — | 见 git |
| `docs/store/media/landing-loop-1080p.mp4` | 12.0s 静音循环 / 1920×1080 / 30fps，画面全取自 H5 实机（标题页→进场→回旧场景→渡劫→结局） | 4,325,510 B | `2b621d9c5c647d02b30ee4a7ac01654280754081ab17362093dd9406623c7593` |
| `docs/store/img/keyart-title-16x9.webp` | 主视觉 16:9（H5 标题页实机） | 251,894 B | `983dea577bc85e723ccb2bf414ba043b9d926df3ee9cb6ae8b06e07acf762599` |
| `docs/store/img/keyart-title-16x9.jpg` | 同上 JPG | 381,954 B | `b461f6bf544b8df9b48d785c081e9e8f04c6659ace78a3edb245f43f419f176c` |

### 2.2 截图（H5 实机）

| 文件 | 来源（`docs/review/r21/H5/shots/`） | 尺寸 |
|---|---|---|
| `img/h5mix-s01-first-card-1920x1080.png` | `1920x1080/07-first-card.png` 首卡 | 1920×1080 |
| `img/h5mix-s02-map-1920x1080.png` | `1920x1080/14-map.png` 舆图（回旧 sect-map-hi） | 1920×1080 |
| `img/h5mix-s03-gate-1920x1080.png` | `1920x1080/15-gate.png` 山门（回旧 gate-v2） | 1920×1080 |
| `img/h5mix-s04-library-1920x1080.png` | `1920x1080/17-library.png` 藏经阁（回旧 pano/library） | 1920×1080 |
| `img/h5mix-s05-sword-1920x1080.png` | `1920x1080/20-sword.png` 剑冢（回旧 pano/sword） | 1920×1080 |
| `img/h5mix-s06-trib-question-1920x1080.png` | `1920x1080/30-trib-question.png` 渡劫三问 | 1920×1080 |
| `img/h5mix-s07-trib-after-1920x1080.png` | `1920x1080/33-trib-after.png` 渡劫台·雷散 | 1920×1080 |
| `img/h5mix-s08-ending-1920x1080.png` | `1920x1080/34-ending.png` 结局/大限页 | 1920×1080 |
| `img/h5mix-m01-first-card-390x844.png` | `390x844/07-first-card.png` 移动端首卡 | 390×844 |
| `img/h5mix-m02-gate-390x844.png` | `390x844/15-gate.png` 移动端山门 | 390×844 |

清单与逐文件 sha256：`docs/store/img/h5mix-manifest.json`。

### 2.3 胶囊

| 文件 | 尺寸 | 取图 | SHA-256 |
|---|---|---|---|
| `docs/store/capsule/capsule_main_616x353.png` | 616×353 | H5 标题页整幅等比缩放 | `bafcccd3f01ffe06b070bd09a705f0d3e47b645951069e689ffe0fb734c66c43` |
| `docs/store/capsule/capsule_header_460x215.png` | 460×215 | H5 标题页整幅等比缩放 | `eefcaf9200e46439f3bbeeab007d43a51bac1c554d06dd858f7604d46733f7fa` |
| `docs/store/capsule/capsule_hero_1920x620.png` | 1920×620 | H5 标题页 y=90..710（保留标题 A + 山门） | `0dd8afcbbef896a1ee4c1c80ca839165a4ef9b53a79a557953aef3c1cb585119` |

清单：`docs/store/capsule/capsule-manifest.json`。底图 `keyart-title` 系列仍属 L-02 `BLOCKED` 待闭环，未宣称清权。

## 3. 与上一版（W8-B2 / 基线旧 landing）的差异清单

| 项 | 上一版 | 本版 | 原因 |
|---|---|---|---|
| `landing.html` 底稿 | 基线 main 版（rc.2 旧数字 717 / 322,508 / 32 万；`w7f2-*` 图；无隐私/协议链接结构） / W8-B2 版（W7-SS 实机 + W7-B1 keyart） | 以 W8-B2 结构为底，全部视觉换 H5 混排；数字统一 R-19-01 | 基线旧版口径已废；W8-B2 图来自视觉回退前 |
| 主视觉 `keyart-title-16x9.webp/.jpg` | W7-B1 keyart（改版节目/旧标题） | H5 标题页实机（H2 定稿 A 马善政毛笔楷书 + keyart 背景） | H2 标题定稿 A；不再重排 |
| 图库 8 张（1920×1080） | `w7ss-s02-map` / `s03-event` / `s05-echo` / `s04-ledger` / `s14-trib` / `s06-fate` / `s07-duel` / `s08-craft` | `h5mix-s01` 首卡 / `s02` 舆图 / `s03` 山门 / `s04` 藏经阁 / `s05` 剑冢 / `s06` 渡劫三问 / `s07` 渡劫雷散 / `s08` 结局 | 上一版图不作数；界面截图必须 H5 真实构建；覆盖首卡/场景/渡劫/结局 |
| 移动端 2 张（390×844） | `w7ss-s03-event-390x844` / `w7ss-s14-trib-390x844` | `h5mix-m01` 首卡 / `m02` 山门 | 同上 |
| `w7f2-*` 10 张 | 基线遗留 | **删除** | 口径禁用 |
| 首屏循环 `media/landing-loop-1080p.mp4` | W7-F3 15–20s 静帧剪辑（W7 旧视觉） | 12.0s H5 实机循环（标题页/进场/回旧场景/渡劫/结局） | 旧视觉不作数 |
| 胶囊 3 张 | 底图 W7-B1 | 底图 H5 标题页（含 H2 标题 A） | 同上 |
| 文案 | 含「云游御剑三段路、6 处见闻」「纯读 75–80」「W7-SS / W7-F3 / W7-B1 底图」 | 移除云游宣传句；「纯读 77–80」；来源改为 H5 构建 + 证据提交；新增 BGM 授权待用户确认、混排来源说明 | 云游内容暂不进物料；R-19-01 统一；如实披露 |
| 隐私 / 协议 | 基线无 | 从 W8-B2 结构带入 `privacy.html` / `terms.html` 并接入页脚 | 补全结构 |

## 4. 门禁结果（本轮自检）

自检脚本：`deliver/W8-B-MIX/validate_materials.py`；结果 `docs/review/w8/B-MIX/validation.json` + `validation-run.log`：**18 / 18 PASS**。

- 1440×900：`scrollWidth=1440`、`clientWidth=1440`（无横向溢出，页面高 8302px）；15 张 `<img>` 全部加载（0 broken）；console error 0 / pageerror 0 / requestfailed 0；失效锚点 0；首屏视频 `readyState=4`；privacy/terms 无溢出。
- 390×844：`scrollWidth=390`、`clientWidth=390`（无横向溢出，页面高 11799px）；15 张图全部加载；console/pageerror/requestfailed 均 0；首屏视频 `readyState=4`；privacy/terms 无溢出。
- 本地引用 31 处 0 404；旧数字 / 禁用词（含 `w7f2-` / `w7ss-` / P20 / 云游 / `-v3` 作背景）0 命中；图片尺寸与胶囊尺寸 100% 匹配；press-kit zip 23 文件校验通过。
- 渲染证据：`docs/review/w8/B-MIX/landing-1440.png`、`landing-390.png`。
- 基线门禁引用同 B1：`release:check` 71 PASS / 0 FAIL、`build:all` exit 0、`validate-content` ERROR 0 / WARN 2、`node --check` exit 0、`test-*` 29 绿 / 1 红（`test-w7-j00` 基线）；本轮未跑 build/vite/release-check/publish，未改 `src/**`。

## 5. 证据路径

- 交付：`docs/store/landing.html`、`privacy.html`、`terms.html`、`img/**`、`capsule/**`、`media/landing-loop-1080p.mp4`
- 清单：`docs/store/img/h5mix-manifest.json`、`docs/store/capsule/capsule-manifest.json`
- 自检：`docs/review/w8/B-MIX/validation.json`、`validation-run.log`、`landing-1440.png`、`landing-390.png`
- 脚本：`deliver/W8-B-MIX/build_store_assets.py`、`validate_materials.py`

## 6. 待用户定 / 待 lead 定

- 价格、发售日、运营主体、发行商、联系方式、Steam 商店页链接、预告片公开链接：**待用户定**（页面均保留占位，未编造）。
- 旧 8 首 BGM 授权：**待用户确认**；W7 88 条素材 AI 记录：**待 lead 定**（L-02 `BLOCKED` 未宣称清权）。
- 正式版号：**待 lead 定**（`package.json` 仍 `1.0.0-rc.2`）。
