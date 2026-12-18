# REPORT W7-B1 · 主视觉 Key Art 3 张

> 2026-12-18 · W7-B1（P0，B 美术轨）· 基线 `lingxu/integration@2d1fa4f` · 交付分支 `deliver/W7-B1`
> 方向：**暗黑古风 / 墨色与朱砂 / 旧纸纤维 + 胶片颗粒 / 拒绝 AI 平滑渐变**；无文字、无水印、无边框。
> 范围：只做 B1 主视觉 3 张（16:9 + 9:16 竖裁）；B2 插画 / B3 立绘 / B4 图标未触碰；未改 `src/`、路由、存档 key，未改 `main`/`lingxu/integration`，未 force。

---

## 0. 结论

- **3 张主视觉 × 2 画幅 × 2 格式 = 12 个成品文件** 已交付：`public/assets/art/w7/`（运行时素材）、`docs/packaging/W7-gallery/`（对外图库副本 + 用途说明）、`docs/review/w7/B1/`（证据副本 + contact sheet + 校验 JSON）。
- 规格全部达标：横版 **1920×1080**、竖版 **1080×1920**；**JPG ≤ 400,000 B**（387,374–398,633 B）、**WebP ≤ 150,000 B**（147,024–149,960 B）；无文字、无水印。
- 构图对应卡面：标题（山门云阶 + 剑修背影 + 云海）、云游（御剑穿云 + 巨构）、后山（三界门 + 心渊塔）；竖版为**独立重构图**，不是横版中心裁切。
- 平台原始输出右下角自带「AI生成」标识，已按卡面「无水印」要求裁去底部 9%（raw 不入库）；生成 prompt/原始哈希/参数见 `deliver/W7-B1/prompts.json`，后处理可复跑。
- L-02 台账已增补 12 条（142 文件 / 39,503,381 B，一致率 100.00%）；因平台生图模型/条款未归档 + 去标识待确认，12 条暂标 `clearance=BLOCKED`（详见 §7）。

---

## 1. 基线、边界与交付物

- 基线：`lingxu/integration@2d1fa4f`；已 `git fetch origin main` 读 `main@b348172` 的 B1 卡面与 `RULINGS_2026-12-18`（含 R-18-08）。
- 边界：
  - **只做 B1**；B2 事件插画、B3 立绘、B4 图标、B5/B6 场景与机位均未触碰。
  - 未修改 `index.html`、`src/`、`scenes.html`、路由、存档 key；未跑 `build-*`/`vite`/`publish.sh`；未改 `main`/`lingxu/integration`；未 force。
  - 标题页/云游/后山/图库的实际接入归 W7-A3/B5/B6/B8/F1/F2（本卡只交素材与落位说明）。
- 交付目录：
  - `deliver/W7-B1/`：`process_w7_b1.py`、`verify_w7_b1.py`、`prompts.json`、`output-manifest.json`
  - `public/assets/art/w7/`：12 个成品（6 JPG + 6 WebP）
  - `docs/packaging/W7-gallery/`：12 个成品副本 + `README.md`（用途/落位/怎么用）+ `manifest.json`
  - `docs/review/w7/B1/`：12 个证据副本 + `contact-sheet.png`（1920×1080）+ `corners-watermark-check.png` + `verify-report.json` + `rights-ledger-verify.json`
  - `docs/handoff/REPORT_W7-B1.md`（本文件）
  - `docs/packaging/L-02-rights-ledger.json` / `.md`（增补 12 条 + 计数同步）

---

## 2. 改了哪几张、尺寸、落位与用途

| 主视觉 | 成品文件（`public/assets/art/w7/`） | 尺寸 | JPG / WebP | 放哪 / 多大 / 怎么用 |
|---|---|---|---:|---|
| **标题 · 山门云阶 + 剑修背影 + 云海** | `keyart-title-16x9.jpg/.webp` | 1920×1080 | 398,345 B / 148,592 B | 标题页 2.0（W7-A3）首屏三帧之一（山门主帧）+ 开场 30 秒（W7-A1）底图 + 商店头图备选；全屏 `cover`，左 0–46% 已压暗叠「灵墟」/副标/主菜单，可由 A3 慢推/交叉淡入 |
| 同上（竖版） | `keyart-title-9x16.jpg/.webp` | 1080×1920 | 398,075 B / 149,960 B | 标题页/开场移动端竖屏 + 竖版海报；顶部 0–26% 已压暗叠标题，底部 0–6% 留给按钮 |
| **云游 · 御剑穿云 + 巨构** | `keyart-yujian-16x9.jpg/.webp` | 1920×1080 | 397,289 B / 147,982 B | 标题页三帧之一（云游）+ 云游入口/加载页背景（配合 W7-B5）+ 商店图库/胶囊备选；左 0–42% 压暗放入口文案/返回，加载条可叠底部暗区 |
| 同上（竖版） | `keyart-yujian-9x16.jpg/.webp` | 1080×1920 | 394,622 B / 147,204 B | 云游移动端入口/加载页 + 竖版海报 + 标题页移动端三帧之一；顶部 0–16% / 底部 0–12% 已压暗 |
| **后山 · 三界门 + 心渊塔** | `keyart-backhill-16x9.jpg/.webp` | 1920×1080 | 398,633 B / 148,882 B | 标题页三帧之一（后山）+ 后山秘境入口/加载页/过场底图（配合 W7-B6）+ 商店图库备选；左 0–42% 压暗放入口/返回 |
| 同上（竖版） | `keyart-backhill-9x16.jpg/.webp` | 1080×1920 | 387,374 B / 147,024 B | 后山移动端入口/加载页 + 竖版海报 + 标题页移动端三帧之一；顶部 0–16% / 底部 0–12% 已压暗 |

- 逐文件 sha256/字节/质量参数见 `docs/packaging/W7-gallery/manifest.json`；更完整用途与 `<picture>`/CSS 示例见 `docs/packaging/W7-gallery/README.md`。
- 三张的识别点：标题=云阶尽头山门暖灯 + 剑修朱砂红绸；云游=巨型古剑、断环/悬桥/云中塔群巨构 + 朱砂飘带；后山=三拱三界门、九层心渊塔、朱砂灯与符纸、石阶提灯小人。

---

## 3. 风格与卡面验收对照

| 要求 | 落法 | 结果 |
|---|---|---|
| 标题主视觉：山门云阶+剑修背影/云海 | `title-*`：长阶、石牌坊、剑修背影、云海、暖灯、朱砂门柱/红绸 | ✅ |
| 云游主视觉：御剑穿云/巨构 | `yujian-*`：御剑背影、云海、巨型断环/悬桥/云中塔群 | ✅ |
| 后山主视觉：三界门/心渊塔 | `backhill-*`：三拱石坊、九层悬塔、黑潭/石阶/提灯小人 | ✅ |
| 16:9 + 9:16 竖裁 | 每张 1920×1080 + 1080×1920，竖版独立重构图 | ✅ 6 张 |
| 暗黑古风、墨色与朱砂、胶片颗粒、不要 AI 平滑渐变 | 墨黑/墨青阴影 + 朱砂/暖灯点色；旧纸纤维（CC0 `paper.jpg` 高通 + 低频云斑）+ 单色胶片颗粒 + 轻色噪 + 尘点/细划痕；干笔/墨线锐化；压暗安全区与暗角 | ✅ 见 contact sheet / 单图 |
| 无文字 / 无水印 | 正式图本体无文字/印章/logo/边框；platform 右下角「AI生成」标识已裁除 | ✅ 人工复核 + `corners-watermark-check.png` |
| jpg ≤400KB + webp ≤150KB | JPG 387,374–398,633 B；WebP 147,024–149,960 B（按十进制 400,000/150,000 严控） | ✅ 12/12 |
| 统一画风、薄雾、勿高饱和霓虹 | 6 张同源同风格；去饱和 0.80 后仅保护朱砂/暖灯；无紫/霓虹 | ✅ |
| 交付 `public/assets/art/w7/` + `docs/packaging/W7-gallery/` | 两处各有 12 文件副本；图库附 README/manifest | ✅ |

---

## 4. 改动文件清单与行号

| 文件 | 说明 / 关键位置 |
|---|---|
| `deliver/W7-B1/process_w7_b1.py` | 新增；后处理主脚本。`SPECS` 34–42（画幅/输出名）、`SEEDS` 44–51、`JPG_MAX/WEBP_MAX` 53–54、`USAGE` 56–88（落位/用途）、`crop_watermark_and_aspect()` 99–113（裁底 9% 去标识 + 画幅裁边）、`grade()` 116–225（暗黑古风调色 / 安全区 / 旧纸纤维 / 胶片颗粒 / 尘点）、`encode_bounded()` 228–252（体积上限二分压缩）、`main()` 255–375（输出 3 处副本 + contact sheet + manifest） |
| `deliver/W7-B1/verify_w7_b1.py` | 新增；`EXPECTED` 27–35、`main()` 43–119：校验 12 文件、尺寸、体积、magic、三处副本逐字节、manifest、L-02 台账、contact sheet/report |
| `deliver/W7-B1/prompts.json` | 新增；6 条生成 prompt + 用途 + 原始尺寸/字节/sha256 + 生成说明（raw 不入库） |
| `deliver/W7-B1/output-manifest.json` | 新增；脚本输出统计（与 gallery manifest 同源） |
| `public/assets/art/w7/keyart-*.{jpg,webp}` | 新增 12 个运行时成品（见 §2） |
| `docs/packaging/W7-gallery/keyart-*.{jpg,webp}` | 新增 12 个图库副本 |
| `docs/packaging/W7-gallery/README.md` | 新增；三张用途/落位/尺寸/用法/复跑/授权状态 |
| `docs/packaging/W7-gallery/manifest.json` | 新增；逐文件字节/sha256/质量/尺寸/用途/落位 |
| `docs/review/w7/B1/` | 新增证据：12 个副本、`contact-sheet.png`、`corners-watermark-check.png`、`verify-report.json`、`rights-ledger-verify.json` |
| `docs/packaging/L-02-rights-ledger.json` | 追加 12 条 `group=w7_b1`（`assets` 130→142）与 `w7_b1` 汇总；未改既有 130 条 |
| `docs/packaging/L-02-rights-ledger.md` | 顶部 W7-B1 增补说明 + §0 计数/一致率 + §0.1 表新增 `public/assets/art/w7/**` 行（130→142 / 36,239,399→39,503,381 B） |
| `docs/handoff/REPORT_W7-B1.md` | 本报告 |

未改：`src/**`、`index.html`、`scenes.html`、路由、存档 key、`public/assets/scenes/**`、`public/assets/npc/**`、`public/assets/endings/**`、B2/B3/B4 相关文件。

---

## 5. 复跑命令与实测结果

### 5.1 后处理（需平台原始 6 张图，raw 不入库）

```bash
python3 deliver/W7-B1/process_w7_b1.py --src /tmp/w7b1/raw
```

实测输出：

```text
OK title-16x9: 1920x1080 jpg=398345B(q60) webp=148592B(q26)
OK title-9x16: 1080x1920 jpg=398075B(q68) webp=149960B(q38)
OK yujian-16x9: 1920x1080 jpg=397289B(q70) webp=147982B(q46)
OK yujian-9x16: 1080x1920 jpg=394622B(q69) webp=147204B(q42)
OK backhill-16x9: 1920x1080 jpg=398633B(q61) webp=148882B(q28)
OK backhill-9x16: 1080x1920 jpg=387374B(q76) webp=147024B(q62)
manifest written
```

### 5.2 交付校验（无需 raw）

```bash
python3 deliver/W7-B1/verify_w7_b1.py
```

结果：`PASS 121/121 checks`（完整逐项见 `docs/review/w7/B1/verify-report.json`）。

### 5.3 授权台账一致性

```bash
node scripts/verify-rights-ledger.mjs > docs/review/w7/B1/rights-ledger-verify.json
```

实测摘要：`pass: true`，`package_files=142`、`ledger_in_package_entries=142`、`matched=142`、`missing/files_not_in_ledger/hash_mismatches/size_mismatches/duplicates/incomplete=0`、`consistency_percent=100.00%`、`package_bytes=39,503,381`、`clearance.ok=true`（`baseline_assets_clear=130`，新增 12 条 `BLOCKED` 合法）。
注：`compliance_pass=false` 为既有 G-04/G-06/G-08 未闭环（W6-15 已列），本次未改变。

### 5.4 其他检查

- `node --check` 不适用于 Python 脚本；已用 `python3 -m py_compile deliver/W7-B1/process_w7_b1.py deliver/W7-B1/verify_w7_b1.py` + 实跑验证。
- 单图人工复核：6 张均无文字/印章/logo/水印；`corners-watermark-check.png` 复核六张右下角无平台标识。
- 未改 JS/路由/存档 key，故未跑 `release-check`（clone 无 dist/node_modules，且非本卡范围）。

---

## 6. 证据路径

- `docs/review/w7/B1/contact-sheet.png`（1920×1080，3 横 + 3 竖 + 用途/落位说明）
- `docs/review/w7/B1/corners-watermark-check.png`（6 张右下角裁切复核）
- `docs/review/w7/B1/keyart-*.jpg` / `.webp`（12 个成品证据副本）
- `docs/review/w7/B1/verify-report.json`（逐项 PASS 清单）
- `docs/review/w7/B1/rights-ledger-verify.json`（L-02 台账校验完整输出）
- `docs/packaging/W7-gallery/README.md`、`manifest.json`
- `deliver/W7-B1/prompts.json`、`output-manifest.json`、`process_w7_b1.py`、`verify_w7_b1.py`

---

## 7. 残留待拍板 / 已知限制

1. **平台生图模型/许可条款未归档（BLOCKED）**：本次用平台 `GenerateImage` 文生图（工具未返回模型名/seed）。`L-02-rights-ledger.json` 新增 12 条与 `w7_b1` 段均标 `clearance=BLOCKED`，未宣称已获商用授权；需 W7-G5/lead 补平台条款、模型/权重/账号记录，并纳入 Steam 预生成 AI 披露回执（G-04/G-08）。
2. **原始输出自带「AI生成」标识，已裁除**：平台 raw 右下角均有「AI生成」方框标识；按 B1 卡面「无水印」要求，`process_w7_b1.py` 裁掉底部 9%（watermark 位于底部约 6.5% 内）后重构图。raw 不随包。**待 lead 拍板**：若平台条款要求保留生成标识，需改为重新生成可无水印导出的版本/或接受带标识原图/或换已归档许可的本地扩散通道（如 H-03 的 DreamShaper-8+LCM），本卡不擅自决定。
3. **WebP 体积取舍**：为同时满足 1920×1080 同尺寸与 ≤150,000 B，WebP 用较轻颗粒渲染 + q26–q62（JPG q60–q76 保留完整颗粒）。人工对比 q25/q60 视觉差异可接受；若 lead 要求 WebP 与 JPG 颗粒完全一致，则需下调 WebP 分辨率（如 1600×900/1440×810）或放宽到约 180KB，待拍板。
4. **实际接入未做（按卡界）**：标题页 2.0 / 开场 / 云游加载 / 后山入口 / 图库 30 张的接线与实机叠字对比分别归 W7-A3/A1/B5/B6/B8/F1/F2；本卡只预留左/顶/底暗区并给出用法。标题叠字后的可读性仍需 A3 在 1920/1440/390 实机验收。
5. **竖版为独立构图**：9:16 不是 16:9 裁切；若某些渠道必须同画面竖裁，可再按需求补裁，但当前竖版主体更完整（推荐直接用）。
6. **B8 图库**：当前 `docs/packaging/W7-gallery/` 仅含 B1 的 6 组 keyart；B8 后续 30 张对外图可直接追加到同目录并更新 README/manifest，避免覆盖 `keyart-*` 文件。

---

## 8. 推送与 git 记录

- 分支：`deliver/W7-B1`（基于 `lingxu/integration@2d1fa4f`）；未推 `main`/`lingxu/integration`，未 force。
- token 仅通过临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→提供的 PAT；每次 `git -c credential.helper=`）使用；未写入仓库/脚本/git config；推送完成后已删除临时文件。
- **推送成功（非 403，未用 bundle）**：首次交付提交 `cdf96d952778aa978265405bf229d7dbda24821a` 推送到 `origin/deliver/W7-B1`（exit 0）。`git ls-remote` 实测输出：

```text
cdf96d952778aa978265405bf229d7dbda24821a	refs/heads/deliver/W7-B1
2d1fa4fec060c0daf404aae9ff39698c41dabf6d	refs/heads/lingxu/integration
b3481726310f27e6ca13061634a942356891c92e	refs/heads/main
```

- 本报告 §8 回填后会有一次仅改报告的快进追加提交；`main` / `lingxu/integration` 保持 `b348172` / `2d1fa4f` 不变。
