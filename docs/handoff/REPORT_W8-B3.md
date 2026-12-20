# REPORT_W8-B3 · Press Kit 重打包（新旧混排口径）

> 结论：**PASS**（截图与 keyart 全量换为 H5 真实构建 / H2 定稿 A；事实表、AI 声明与授权说明已更新；zip 重出并给出 sha256；包内 23 文件、尺寸与字节校验通过）
> 分支：`deliver/W8-B-MIX`（基线 `origin/deliver/R21-H5@1868dd9fd592f0426326bf8a684eb56c15bf924e`）· 2026-12-20
> 构建来源 commit：`1868dd9fd592f0426326bf8a684eb56c15bf924e`（1.0-rc.3 候选树；版本号未改，仍 `1.0.0-rc.2`）
> 截图证据 commit：`00ead95e31b1b14849807432785a6a7fa1b86c37`（H5 真实构建走查）· 未改 `src/**`

## 1. 打包结果

| 文件 | 说明 | 大小 | SHA-256 |
|---|---|---:|---|
| `press-kit/lingxu-press-kit-1.0.0.zip` | 23 个文件（不含 zip 自身）；`unzip -t` 无错误 | 19,425,540 B | `1371f1a8a86f5e1ed4e8ba6ec39459a6a2d9040906257cdcdccee96eb215eea3` |

包内文件树（23）：`README.md`、`manifest.json`、`factsheet/factsheet-zh.md`、`logo/` 3 个、`keyart/` 4 个、`screenshots/` 8 个、`trailer/README.md` + `trailer/lingxu-trailer-cover-1920x1080.jpg`、`legal/ai-disclosure-zh.txt`、`legal/ai-disclosure-en.txt`、`legal/rights-notes.md`。逐文件字节与 sha256 见 `press-kit/manifest.json`（22 条，不含 manifest 自身）。

## 2. 主视觉与截图（全量替换）

### 2.1 Key art

| 文件 | 尺寸 | 来源 | SHA-256 |
|---|---|---|---|
| `keyart/lingxu-keyart-16x9-1920x1080.jpg` | 1920×1080 | H5 标题页实机 `01-title.png`（H2 定稿 A + keyart 背景），未重排 | `b461f6bf544b8df9b48d785c081e9e8f04c6659ace78a3edb245f43f419f176c` |
| `keyart/lingxu-keyart-16x9-1920x1080.webp` | 1920×1080 | 同上 | `983dea577bc85e723ccb2bf414ba043b9d926df3ee9cb6ae8b06e07acf762599` |
| `keyart/lingxu-keyart-1x1-1080x1080.jpg` | 1080×1080 | 由 16:9 H5 标题页派生（模糊压暗底 + 完整 16:9 画框，不裁掉标题） | `d216ca58bcf20139e2945c90ecb4eb3788162290248ef86d0d0890c736a917ec` |
| `keyart/lingxu-keyart-1x1-1080x1080.webp` | 1080×1080 | 同上 | `9e2f1e3d28b6d59923503096762af98eb88e3a827833b571afb517e54668ba91` |

### 2.2 截图 8 张（H5 实机，1920×1080）

| 包内文件 | 来源 `docs/review/r21/H5/shots/1920x1080/` | SHA-256 |
|---|---|---|
| `screenshots/lingxu-screenshot-01-title-1920x1080.png` | `01-title.png`（标题页 H2 定稿 A） | `77d43ad1d80bad6e3b4e1efe1342d130c5e5edc354545336224058efb459d026` |
| `screenshots/lingxu-screenshot-02-intro-pano-1920x1080.png` | `05-pano.png`（进场 CG 山门全景） | `fc23c8f35672b9ce731b9556c0ee3c112ceae4e7541621e9341d03b8b33a671c` |
| `screenshots/lingxu-screenshot-03-first-card-1920x1080.png` | `07-first-card.png`（首卡） | `4ad4e0a7f860fe62a723b0f65604b1b4014580c782e00a56e99a2e904c5e3726` |
| `screenshots/lingxu-screenshot-04-map-1920x1080.png` | `14-map.png`（回旧对外舆图） | `27b3fe1b788392bfcfcc04e0001d30e899f1211cb0684d8c202d8dddec54904f` |
| `screenshots/lingxu-screenshot-05-gate-1920x1080.png` | `15-gate.png`（回旧 gate-v2） | `48e87efd015b9a46c0c7b7b4a764fbe1cfef198d4d0109f12dbd8c67f9c036b2` |
| `screenshots/lingxu-screenshot-06-alchemy-1920x1080.png` | `19-alchemy.png`（回旧 pano/alchemy） | `4cc6a5abcdf4b1877b50bf2fabf187e7814ff63cc8c8df9ee1b7e814c1146c91` |
| `screenshots/lingxu-screenshot-07-tribulation-1920x1080.png` | `30-trib-question.png`（渡劫三问） | `4cde1853e707af0e9ffed57d44db53e3063200bfbc82d39ad1a3f713e85bf68e` |
| `screenshots/lingxu-screenshot-08-ending-1920x1080.png` | `34-ending.png`（结局/大限页） | `47f1884b863c9822d1e57e9b44e7718e3bcbb40166db5cbf150125c9e3e5a248` |

## 3. 与上一版（W8-B3）的差异清单

| 项 | 上一版（W8-B3） | 本版（W8-B-MIX） | 原因 |
|---|---|---|---|
| 8 张截图 | `01-title`（W7 标题）/ `02-map`（W7-F2）/ `03-event` / `04-ledger` / `05-echo` / `06-fate` / `07-duel` / `08-trib`（均 W7 实机） | 标题页 H2 定稿 A / 进场 CG 山门全景 / 首卡 / 舆图回旧 / 山门回旧 / 丹房回旧 / 渡劫三问 / 结局 | 上一版图不作数；界面截图必须 H5 真实构建 |
| Key art 16:9 | W7-B1 `keyart-title-16x9`（旧节目/旧标题） | H5 标题页实机（H2 定稿 A + keyart 背景） | H2 标题定稿 A；不重排 |
| Key art 1:1 | 旧 keyart 201 裁剪 | 由新 16:9 标题页实机派生（保留完整 H2 标题页画框） | 同上 |
| 事实表 | 版本「1.0.0 正式版」、旧内容/口径 | 版本改为 1.0 候选版（构建 `1868dd9`、版本号未改 `1.0.0-rc.2`、正式版号待 lead 定）；数字统一 R-19-01；截图说明换为 H5 8 张；移除云游宣传；补充新旧混排来源与 BGM 待确认 | 版本号未改；口径统一；云游内容暂不进物料 |
| AI 声明 | 7 行（与 `src/legal-config.js` / P-02 / P-04 一致） | 逐句保持一致的 7 行，未改口径；事实表 / 授权说明补充本包 AI 来源说明（H5 实机呈现、场景回旧图、`*-v3` 仅候选不作场景背景） | 满足「AI 披露口径必须和 P-02 一致」；同时更新物料来源披露 |
| 授权说明 | W7-SS / W7-F2 旧说明 | 改写为 W8-B-MIX 混排口径：H5 走查证据、回旧场景、未用 P20/w7f2/云游、旧 BGM 待用户确认、不宣称清权 | 如实披露；不新增未授权素材 |
| 预告片 README | 旧链接/旧片 | 指向 W8-B-MIX 横 52s / 竖 30s 母版与哈希；公开链接待用户定 | 与 B1 对齐 |
| README | 旧文件表 / 旧来源 | 更新文件表、规格、来源、规则与待用户定字段 | 与包内一致 |
| 压缩包 | 旧 zip | 重打 `press-kit/lingxu-press-kit-1.0.0.zip`，sha256 见 §1 | 重打包交付 |
| Logo | W7-F2 字标 / 图标 | **保留不变**（品牌字标资产，非场景/截图；来源 `origin/lingxu/integration` W7-F2） | 本轮未改品牌资产 |
| 隐私 / 协议 | 不在包内 | 仍不在 press-kit 包内（商店页 `docs/store/privacy.html` / `terms.html` 已接入 B2） | 包结构沿用上一版 |

## 4. 门禁结果

- **文件齐全**：`press-kit/` 23 个文件；`manifest.json` 列 22 条（除自身）；`unzip -t` 测试正常（`validation.json` → `zip.ok=true, files=23, testzip=null`）。
- **图片尺寸**：keyart 16:9 = 1920×1080、1:1 = 1080×1080、8 张截图 = 1920×1080、预告片封面 = 1920×1080，100% 匹配（`check_images` 0 error）。
- **AI 声明一致性**：`press-kit/legal/ai-disclosure-zh.txt` 7 行与 `src/legal-config.js` `aiDisclosure` 逐句相等（程序比对 `lines == zh: True`）；英文版沿用 P-04 §2 口径。
- **文本扫描**：旧数字 / 禁用词 / 全手绘 / 零 AI 0 命中（`validation.json` text_hits 为空；哈希串已排除误报）。
- **素材规则**：包内 0 张 `*-v3` 场景背景、0 张 `w7f2-*` / `w7ss-*`、0 处 P20 纸卡、0 处云游画面；背景视频 / 预告片画面均来自 H5 真实构建。
- **基线门禁引用**：同 B1/B2（`release:check` 71 PASS / 0 FAIL、`build:all` exit 0、`validate-content` ERROR 0 / WARN 2、`node --check` exit 0、`test-*` 29 绿 / 1 红）；本轮未跑 build/vite/release-check/publish，未改 `src/**`。
- 复算命令：`sha256sum press-kit/lingxu-press-kit-1.0.0.zip` → `1371f1a8a86f5e1ed4e8ba6ec39459a6a2d9040906257cdcdccee96eb215eea3`。

## 5. 证据路径

- 交付：`press-kit/**`、`press-kit/lingxu-press-kit-1.0.0.zip`、`docs/handoff/PressKit.md`
- 清单 / 复跑：`press-kit/manifest.json`、`deliver/W8-B-MIX/build_store_assets.py`、`deliver/W8-B-MIX/finalize_materials.py`
- 自检：`docs/review/w8/B-MIX/validation.json`、`validation-run.log`、`finalize.log`、`source-manifest.json`

## 6. 待用户定 / 待 lead 定

- 价格、发售日、运营主体、发行商、联系方式、预告片公开链接：**待用户定**（事实表与 README 均保留占位，未编造）。
- 旧 8 首 BGM 授权：**待用户确认**；W7 88 条素材 AI 记录与 Steamworks 回执：**待 lead 定**；正式版号：**待 lead 定**（版本号未改，仍 `1.0.0-rc.2`）。
