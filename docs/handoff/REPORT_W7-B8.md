# REPORT W7-B8 · 视觉一致性走查 + 对外图库 30 张

> 2026-12-19 · W7-B8（P0，B 美术轨）· 基线 `lingxu/integration @ d769fbb` · 交付分支 `deliver/W7-B8`
> 已 `git fetch origin main` 读 `main @ b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` B8 卡面与 `docs/handoff/RULINGS_2026-12-18.md`（含 R-18-08）。
> 方向：沿用 W7-B1/B2 暗黑古风 / 墨色青绿 + 朱砂 + 暖灯 / 旧纸纤维 + 胶片颗粒；无文字、无水印。
> 范围：只做 B8 图库 30 张 + 视觉一致性走查；B1/B2/B3/B4 资产只读不改；未改 `src/**`、`index.html`、`scenes.html`、`src/style.css`、路由与存档 key；未改 `main`/`lingxu/integration`；未 force。

---

## 0. 结论

- **对外图库 30 张已交付**：`docs/packaging/W7-gallery/`（横向 30 张 1920×1080 JPG+WebP + 竖版 3 张 1080×1920 沿用 B1）；分类覆盖 **主视觉 3 / 场景 4 / CG 6 / 人物 5 / UI 6 / 云游 3 / 后山 3**。
- **只补不改**：主视觉 3 张与竖版 3 张原样复用 W7-B1 文件（未覆盖、未重编码）；新增 27 个 slug（54 文件，JPG 10,440,135 B / WebP 5,581,432 B）；B1/B2/B3/B4 素材零改写；未新增 `public/assets/**` 文件，L-02 台账保持 **651/651 · 100.00%**。
- **规格**：全部横图 **1920×1080**；JPG ≤400,000 B（最大 399,594 B）、WebP ≤220,000 B（最大 219,578 B）；30 横合计 JPG 11,634,402 B / WebP 6,026,888 B。竖版 3 张 1080×1920（JPG 387,374–398,075 B / WebP 147,024–149,960 B）。
- **统一裁剪/压暗**：16:9 居中裁切 + Lanczos 缩放；统一墨青暗部/去饱和（保留朱砂/暖灯）/压暗/外缘 10% 压暗/椭圆暗角/CC0 旧纸纤维/胶片颗粒/轻锐化；UI 降权保可读。逐张 before/after 指标（尺寸/体积/亮度/对比度/饱和度/边缘亮度/中心边缘比/锐度代理）在 `docs/review/w7/B8/metrics.json`。
- **授权如实**：`BLOCKED 20 / CLEAR 10`（主视觉 3 + CG 6 + 人物 5 + UI 6 含/衍生 W7 生图或保守标 BLOCKED；场景 4 基线 H-03 CLEAR；云游 3/后山 3 纯代码 CLEAR）；**未伪标 CLEAR**。
- **「还旧/不统一」清单**：58 条（P0 9 / P1 25 / P2 24），逐条带尺寸/体积/亮度/对比度/饱和度，见 `docs/review/w7/B8/consistency-audit.md` / `.json`。最大还旧项：标题页三帧仍用 H-03 旧 keyart（A3 待接 B1）。
- **before/after 截图（1440 + 390）**：`before-1440x900.png` / `after-1440x900.png` / `before-390x844.png` / `after-390x844.png`；audit 页 `audit-1440x900.png` / `audit-390x844.png`；30 图全载、无横向溢出（`preview-check.json` pass=true）。
- **自检与门禁**：`verify_w7_b8.py` PASS（见 §8）；`B1 verify` 121/121；`node --check` 774/0；`validate-content` ERROR 0 · WARN 2；`test-first-hour` PASS 88 / FAIL 0 / WARN 1；`release:check` 全部通过。

---

## 1. 基线、边界与交付物

- 基线：`lingxu/integration@d769fbb`（创建 `deliver/W7-B8`）。
- 读入：`main@b348172` 的 `DISPATCH_W7_BRILLIANT.md` B8 卡面与 `RULINGS_2026-12-18.md`（含 R-18-08）。
- 边界核对：
  - **B1/B2/B3/B4 只读**：未改 `public/assets/art/w7/**`、`public/assets/cg/**`、`public/assets/npc/w7/**`、`public/assets/icons/w7/**`、`deliver/W7-B1..B4/**`；B1 图库 `keyart-*` 文件未覆盖/未重编码。
  - **B5/B6/B7 交集**：`git ls-remote origin --heads` 核对**无 `deliver/W7-B5` / `deliver/W7-B6` / `deliver/W7-B7` 分支**（2026-12-19）；本卡未读取/修改它们，也未重复其加载页/界面质感/移动端工作；交集风险已写入走查清单。
  - **热文件/路由/存档 key**：未碰 `src/**`、`index.html`、`scenes.html`、`src/style.css`、`src/life.js`、`src/scenes.js`、路由与 `lingxu.save.v1` 等存档 key；无热文件顶部标注段需要新增。
  - **不复用/不伪造授权**：平台生图拿不到模型/条款 → 按 B1 口径 `BLOCKED`；`public/assets/**` 未变，L-02 仍 651/651 100%。
  - 未推送 `main`/`lingxu/integration`，未 force；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token；已先清 `credential.helper`），未写入文件/报告/`.git/config`。

交付路径：

| 路径 | 内容 |
|---|---|
| `docs/packaging/W7-gallery/04..30-*.{jpg,webp}` | 新增 27 张 × 2 格式（54 文件）；与 `keyart-*`（B1 12 文件）同目录 |
| `docs/packaging/W7-gallery/manifest.json` | 保留 B1 `assets` 6 条；新增 `b8` 段（L145 起）：Summary + 30 横 + 3 竖 + 处理参数 + usage |
| `docs/packaging/W7-gallery/README.md` | L75–167 追加 B8 增补：清单/指标/处理/走查/F1-F2-F3 用法/授权 |
| `docs/review/w7/B8/` | 证据：before/after 1440+390 截图、audit 截图、contact sheets、before-after-pairs、metrics.json、consistency-audit.{md,json}、before/ 27 张、预览 HTML、gates 日志、verify-report.json |
| `deliver/W7-B8/` | 脚本 `capture_sources.py` / `process_w7_b8.py` / `build_previews.py` / `verify_w7_b8.py`，`sources/` 12 张实机源图，manifest/metrics/audit/verify-report |
| `docs/handoff/REPORT_W7-B8.md` | 本报告 |

---

## 2. 图库 30 横 + 3 竖（逐张指标）

> 指标：before=统一处理前（原图或人物合成底，统一缩放到 1920×1080 前的原生尺寸）；after=1920×1080 统一压暗后；`亮度`=mean_lum、`对比度`=contrast_std、`饱和度`=mean_sat。边缘亮度/中心边缘比/锐度代理见 `docs/review/w7/B8/metrics.json`。

### 2.1 横向 30 张

| # | 类别 | 标题 | 文件（JPG/WebP 同名） | 尺寸 | JPG B | WebP B | 亮度 | 对比度 | 饱和度 | clearance |
|---:|---|---|---|---|---:|---:|---|---|---|---|
| gallery-01 | 主视觉 | 标题 · 山门云阶 + 剑修背影 + 云海 | `keyart-title-16x9` | 1920×1080→1920×1080 | 398,345 | 148,592 | 0.337→0.337 | 0.286→0.286 | 0.287→0.287 | BLOCKED |
| gallery-02 | 主视觉 | 云游 · 御剑穿云 + 巨构 | `keyart-yujian-16x9` | 1920×1080→1920×1080 | 397,289 | 147,982 | 0.246→0.246 | 0.171→0.171 | 0.468→0.468 | BLOCKED |
| gallery-03 | 主视觉 | 后山 · 三界门 + 心渊塔 | `keyart-backhill-16x9` | 1920×1080→1920×1080 | 398,633 | 148,882 | 0.292→0.292 | 0.249→0.249 | 0.424→0.424 | BLOCKED |
| gallery-04 | 场景 | 场景 · 山门 | `04-scene-gate-16x9` | 1920×1080→1920×1080 | 377,390 | 207,678 | 0.200→0.142 | 0.135→0.115 | 0.712→0.652 | CLEAR |
| gallery-05 | 场景 | 场景 · 宗门广场 | `05-scene-plaza-16x9` | 1920×1080→1920×1080 | 399,594 | 209,946 | 0.176→0.126 | 0.158→0.139 | 0.631→0.584 | CLEAR |
| gallery-06 | 场景 | 场景 · 藏经阁 | `06-scene-library-16x9` | 1920×1080→1920×1080 | 386,715 | 214,294 | 0.132→0.095 | 0.182→0.145 | 0.296→0.334 | CLEAR |
| gallery-07 | 场景 | 场景 · 渡劫台 | `07-scene-tribulation-16x9` | 1920×1080→1920×1080 | 394,044 | 218,982 | 0.186→0.133 | 0.157→0.135 | 0.644→0.587 | CLEAR |
| gallery-08 | CG | CG · 山门 · 叩山门 | `08-cg-e1-16x9` | 1920×1080→1920×1080 | 395,514 | 217,518 | 0.328→0.308 | 0.299→0.300 | 0.254→0.291 | BLOCKED |
| gallery-09 | CG | CG · 剑冢 · 拔古剑 | `09-cg-e7-16x9` | 1920×1080→1920×1080 | 393,676 | 218,828 | 0.215→0.199 | 0.227→0.222 | 0.319→0.390 | BLOCKED |
| gallery-10 | CG | CG · 后山 · 三界门开 | `10-cg-e13-16x9` | 1920×1080→1920×1080 | 399,124 | 219,008 | 0.112→0.105 | 0.141→0.137 | 0.379→0.478 | BLOCKED |
| gallery-11 | CG | CG · 渡劫 · 雷云聚顶 | `11-cg-e19-16x9` | 1920×1080→1920×1080 | 399,051 | 216,770 | 0.230→0.212 | 0.224→0.221 | 0.316→0.364 | BLOCKED |
| gallery-12 | CG | CG · 渡劫 · 剑开天门 | `12-cg-e24-16x9` | 1920×1080→1920×1080 | 396,712 | 218,596 | 0.278→0.257 | 0.240→0.243 | 0.301→0.336 | BLOCKED |
| gallery-13 | CG | CG · 暮年 · 传灯 | `13-cg-e30-16x9` | 1920×1080→1920×1080 | 396,633 | 219,578 | 0.168→0.156 | 0.187→0.185 | 0.428→0.488 | BLOCKED |
| gallery-14 | 人物 | 人物 · 阿蘅（静） | `14-char-aheng-16x9` | 1920×1080→1920×1080 | 386,322 | 210,896 | 0.232→0.202 | 0.162→0.169 | 0.291→0.295 | BLOCKED |
| gallery-15 | 人物 | 人物 · 沈三 | `15-char-shen-16x9` | 1920×1080→1920×1080 | 391,383 | 213,668 | 0.242→0.213 | 0.158→0.169 | 0.291→0.293 | BLOCKED |
| gallery-16 | 人物 | 人物 · 青梧 | `16-char-qingwu-16x9` | 1920×1080→1920×1080 | 390,610 | 217,216 | 0.272→0.240 | 0.212→0.216 | 0.283→0.282 | BLOCKED |
| gallery-17 | 人物 | 人物 · 白棠 | `17-char-baitang-16x9` | 1920×1080→1920×1080 | 383,744 | 211,290 | 0.269→0.237 | 0.228→0.230 | 0.277→0.282 | BLOCKED |
| gallery-18 | 人物 | 人物 · 周砚 | `18-char-zhouyan-16x9` | 1920×1080→1920×1080 | 391,321 | 213,154 | 0.203→0.174 | 0.101→0.111 | 0.335→0.332 | BLOCKED |
| gallery-19 | UI | UI · 舆图 | `19-ui-map-16x9` | 1920×1080→1920×1080 | 373,886 | 191,434 | 0.213→0.203 | 0.165→0.161 | 0.579→0.594 | BLOCKED |
| gallery-20 | UI | UI · 命格三选一 | `20-ui-fate-16x9` | 1920×1080→1920×1080 | 380,836 | 187,884 | 0.101→0.098 | 0.090→0.093 | 0.527→0.560 | BLOCKED |
| gallery-21 | UI | UI · 百册图鉴 | `21-ui-codex-16x9` | 1920×1080→1920×1080 | 363,242 | 171,368 | 0.089→0.087 | 0.065→0.064 | 0.516→0.553 | BLOCKED |
| gallery-22 | UI | UI · 因果账 | `22-ui-ledger-16x9` | 1920×1080→1920×1080 | 377,049 | 193,716 | 0.096→0.093 | 0.088→0.089 | 0.517→0.553 | BLOCKED |
| gallery-23 | UI | UI · 人物/本事 | `23-ui-bio-16x9` | 1920×1080→1920×1080 | 360,545 | 165,802 | 0.098→0.096 | 0.094→0.097 | 0.501→0.538 | BLOCKED |
| gallery-24 | UI | UI · 名场面事件卡 | `24-ui-event-card-16x9` | 1920×1080→1920×1080 | 377,390 | 198,460 | 0.106→0.103 | 0.092→0.090 | 0.546→0.569 | BLOCKED |
| gallery-25 | 云游 | 云游 · 山门 · 云阶 | `25-yujian-gate-16x9` | 1920×1080→1920×1080 | 389,410 | 205,402 | 0.316→0.222 | 0.184→0.157 | 0.252→0.248 | CLEAR |
| gallery-26 | 云游 | 云游 · 剑冢 · 万剑 | `26-yujian-sword-16x9` | 1920×1080→1920×1080 | 392,661 | 209,746 | 0.326→0.229 | 0.184→0.160 | 0.237→0.235 | CLEAR |
| gallery-27 | 云游 | 云游 · 后山 · 三界门 | `27-yujian-backhill-16x9` | 1920×1080→1920×1080 | 388,634 | 201,508 | 0.254→0.171 | 0.129→0.108 | 0.223→0.232 | CLEAR |
| gallery-28 | 后山 | 后山 · 山坳 · 三界门径 | `28-shijing-back-16x9` | 1920×1080→1920×1080 | 387,799 | 212,322 | 0.204→0.168 | 0.166→0.159 | 0.215→0.227 | CLEAR |
| gallery-29 | 后山 | 后山 · 心渊 · 守塔人 | `29-shijing-abyss-16x9` | 1920×1080→1920×1080 | 385,624 | 199,810 | 0.193→0.157 | 0.150→0.139 | 0.124→0.168 | CLEAR |
| gallery-30 | 后山 | 后山 · 雾林 · 听雾 | `30-shijing-grove-16x9` | 1920×1080→1920×1080 | 381,226 | 216,558 | 0.256→0.217 | 0.238→0.220 | 0.172→0.209 | CLEAR |

- 合计：JPG **11,634,402 B**（新增 27：10,440,135 B；最大 399,594 B）；WebP **6,026,888 B**（新增 27：5,581,432 B；最大 219,578 B）。
- 分类型亮度变化（新增 27 张均值）：场景 **−28.8%**、CG −7.2%、人物 −12.4%、UI −3.1%（保可读）、云游 **−30.6%**、后山 −16.9%；全部输出 1920×1080。

### 2.2 竖版 3 张（沿用 W7-B1，不改不重做）

| # | 标题 | 文件 | 尺寸 | JPG B | WebP B | clearance | 说明 |
|---|---|---|---:|---:|---:|---|---|
| gallery-v01 | 主视觉竖版 · 标题 | `keyart-title-9x16.jpg` / `.webp` | 1080×1920 | 398,075 | 149,960 | BLOCKED | 沿用 W7-B1（不改不重做） |
| gallery-v02 | 主视觉竖版 · 云游 | `keyart-yujian-9x16.jpg` / `.webp` | 1080×1920 | 394,622 | 147,204 | BLOCKED | 沿用 W7-B1（不改不重做） |
| gallery-v03 | 主视觉竖版 · 后山 | `keyart-backhill-9x16.jpg` / `.webp` | 1080×1920 | 387,374 | 147,024 | BLOCKED | 沿用 W7-B1（不改不重做） |

---

## 3. before / after 截图与可量化证据（1440 + 390）

| 项 | before（基线/处理前） | after（B8 后） | 指标（可复核） |
|---|---|---|---|
| 对外图库 | `docs/review/w7/B8/before-1440x900.png`、`before-390x844.png`；`contact-sheet-before.jpg`；`before/` 27 张处理前图 | `docs/review/w7/B8/after-1440x900.png`、`after-390x844.png`；`contact-sheet-after.jpg`；`before-after-pairs.jpg` | 30 横：30/30 图加载，`overflowX=0`（1440/390）；图库 6 B1 主视觉 → 30 横 + 3 竖；after 实测 JPG 11,634,402 B / WebP 6,026,888 B；逐张 before/after 见 §2 与 `metrics.json` |
| 视觉一致性走查 | `docs/review/w7/B8/audit.html`（清单渲染）；`consistency-audit.json` 58 条逐条指标 | `docs/review/w7/B8/audit-1440x900.png`、`audit-390x844.png`；`before-after-pairs.jpg` | 58 条 / P0 9 · P1 25 · P2 24；每条含 dims/bytes/mean_lum/contrast/sat（或范围/分布）；`preview-check.json` 全 PASS |

- `preview-check.json` 实测：before 1440/390 与 after 1440/390 图片全载（30/30、33/33）、`scrollWidth==innerWidth`、无溢出；audit 页 0 图无溢出。
- 逐张 before/after 对照图：`docs/review/w7/B8/before-after-pairs.jpg`（7 个代表类别：场景 / CG / 人物 / UI 舆图 / UI 事件卡 / 云游 / 后山）；完整 27 对指标在 `metrics.json`。
- 备注：before/after 页面均为证据专用本地 HTML（`gallery-before.html` / `gallery-after.html` / `audit.html`），不是游戏路由，未改 `/`。

---

## 4. 「还旧 / 不统一」清单（摘要）

完整 58 条在 `docs/review/w7/B8/consistency-audit.md` / `.json`（逐条带指标）。关键项：

| 优先级 | 项 | 实测指标（摘要） | B8 处置 / 归属 |
|---|---|---|---|
| **P0** | 标题页三帧仍用旧 H-03 `keyart-v3-a/c`、`forest-v3`（9 个响应式文件） | 例：`keyart-v3-a-960.webp` 960×540 22,266 B · lum 0.202 / contrast 0.143 / sat 0.621；`forest-v3.jpg` 1920×1080 286,077 B · lum 0.287 / sat 0.453 | B8 不改 A3/index；登记，待 A3/lead 接 B1（A3 残留项 ①） |
| P1 | 旧场景 `public/assets/scenes/*-v3.jpg` 15 张 | 例：`gate-v3.jpg` 1920×1080 275,399 B · lum 0.200 / sat 0.652；B8 选 4 张压暗后 lum 0.142/0.126/0.095/0.133 | B8 图库选 4 张；其余游戏内未替换（B5/B6） |
| P1 | W7-B2 CG 源 1280×720（30 张） | 156,317–159,631 B；lum 0.112–0.328；B8 放大 1.5× 到 1920×1080 | B8 选 6 张记录锐度代理；根治需 B2 raw 重出 |
| P1 | W7-B3 立绘源 768×1024 透明底（16 张） | 129,142–192,196 B；lum 0.169–0.272 | B8 选 5 张合成暗墨青旧纸底；源只读 |
| P1 | 历史截图尺寸混杂 | `docs/review/w6/W6-09` + `docs/review/yujian` 共 96 张，混用 1440×900 / 1280×720 / 390×844 等 | B8 按 1920×1080 重拍 12 张（UI 6/云游 3/后山 3）；旧图留历史 |
| P1 | 云游 3D / 后山五景画风差 | before lum 0.204–0.326 / sat 0.124–0.252 → after 压暗 −30.6%/−16.9% | B8 统一暗调/颗粒；未改 3D（B5/B6） |
| P2 | 旧 `npc/h04r` 24 文件、`endings/*-v1` 8 张残留 | 逐文件指标见 JSON（例 h04r 1024×1024 75–105 KB） | 未删未改（B4/lead） |

---

## 5. 统一裁剪 / 压暗处理与复跑

- 输入源：
  - 主视觉 3：`public/assets/art/w7/keyart-*-16x9.jpg`（B1 只读复用）；
  - 场景 4：`public/assets/scenes/{gate,plaza,library,tribulation}-v3.jpg`；
  - CG 6：`public/assets/cg/w7-e{1,7,13,19,24,30}.jpg`（1280×720 Lanczos 放大 1.5×）；
  - 人物 5：`public/assets/npc/w7/{aheng-jing,shen,qingwu,baitang,zhouyan}.png` 合成到 1920×1080 暗墨青旧纸底；
  - UI 6 / 云游 3 / 后山 3：`deliver/W7-B8/sources/*.jpg`（`capture_sources.py` 从 `dist/` 实拍 1920×1080；`overflowX=0`，`capture.json`）。
- 处理：`process_w7_b8.py` 统一 16:9 裁切/缩放 → 调色（profiles 见 `manifest.json` `b8.processing.profiles`）→ `encode_bounded` 二分 quality 压到 JPG≤400KB / WebP≤220KB → 指标/哈希写入 manifest/metrics/audit。
- 复跑：
```bash
npm run build:all
python3 deliver/W7-B8/capture_sources.py
python3 deliver/W7-B8/process_w7_b8.py
python3 deliver/W7-B8/build_previews.py
python3 deliver/W7-B8/verify_w7_b8.py
```
- 说明：`capture_sources.py` 产生的 `capture.json` 记录 12 张源图 1920×1080、`overflowX=0`；控制台仅 1 条 404（基线缺 `favicon.ico` 类资源，非 B8 资产，不影响图库）。`deliver/W7-B8/sources/*.jpg` 为可复跑输入（q92），最终图库来自这些源图统一处理。

---

## 6. 供 F1 / F2 / F3 使用

- **F1 预告片**：优先 `gallery-01..03`（主视觉）、`08..13`（CG 名场面）、`25..30`（云游/后山）；全部 1920×1080，可裁 16:9。
- **F2 商店页**：10 张 1920 主图建议 `19..24`（UI 6）+ `25..30`（云游/后山 6）取 10；竖版 3 张用 `gallery-v01..v03`（1080×1920）或 F2 既有 390×844 竖图。
- **F3 落地页**：8 张画廊建议 `04..07`（场景 4）+ `08/11/13`（CG 3）+ `19/22/24`（UI 3）+ `25/28`（云游/后山 2）按需选 8；WebP 优先 + JPG 兜底。
- 逐张 `f1/f2/f3` 标记与 `usage` 在 `docs/packaging/W7-gallery/manifest.json` → `b8` 段。

---

## 7. 授权与合规

- 新增图库文件在 `docs/packaging/W7-gallery/`（不在 `public/assets/**` 包内），未改 L-02 JSON/MD；`node scripts/verify-rights-ledger.mjs` 仍 **651/651 · 100.00%**（`package_bytes=60,147,018`）。
- 图库 manifest 逐条 `clearance`：**BLOCKED 20 / CLEAR 10**：
  - BLOCKED：主视觉 3（沿用 B1）、CG 6（沿用 B2）、人物 5（沿用 B3）、UI 6（实机截图，画面含 W7 素材/B2/B3/B4，保守 BLOCKED）；
  - CLEAR：场景 4（基线 H-03 已登记 CLEAR：本地 DreamShaper-8 OpenRAIL-M + LCM LoRA；B8 加 CC0 paper 纹理/压暗）、云游 3 / 后山 3（项目代码程序化 three.js，无外部模型/贴图；音频为项目原创 CLEAR）；
  - 未将任何平台生图衍生图伪标 CLEAR；平台条款/Steam AI 披露仍按 B1/B2/B3/G-04/G-08 待 lead 闭环。

---

## 8. 门禁与自检（实测）

| 命令 | 结果 | 证据 |
|---|---|---|
| `python3 deliver/W7-B8/verify_w7_b8.py` | **PASS 19/19**（见 `verify-report.json`） | `docs/review/w7/B8/verify-report.json`、`deliver/W7-B8/verify-report.json` |
| `python3 deliver/W7-B1/verify_w7_b1.py` | **PASS 121/121**（B1 assets 6 未破） | 本次实测（未改写 B1 文件） |
| `node --check`（全部 tracked js/mjs/cjs） | **checked=774 fail=0** | `docs/review/w7/B8/gates/node-check.log` |
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2** | `docs/review/w7/B8/gates/validate-content.log` |
| `node scripts/test-first-hour.mjs` | **PASS 88 · FAIL 0 · WARN 1** | `docs/review/w7/B8/gates/test-first-hour.log` |
| `npm run build:all` + `node scripts/release-check.mjs` | **全部通过**（exit 0） | `docs/review/w7/B8/gates/release-check.log` |
| `node scripts/verify-rights-ledger.mjs` | **pass=true · 651/651 · 100.00%** | `docs/review/w7/B8/verify-report.json` |
| `python3 deliver/W7-B8/...` 语法 | py_compile OK | 本次实测 |
| `preview-check.json` | 6 个截图全 PASS（无溢出、图片全载） | `docs/review/w7/B8/preview-check.json` |

---

## 9. 改动文件（含行号/范围）

| 文件 | 改动 |
|---|---|
| `docs/packaging/W7-gallery/04..30-*-16x9.{jpg,webp}` | 新增 54 文件（27 张 × JPG/WebP）；未覆盖 `keyart-*` |
| `docs/packaging/W7-gallery/manifest.json` | L145 起新增 `b8` 段（保留 assets 6 条；30 横 + 3 竖 + 指标/授权/usage） |
| `docs/packaging/W7-gallery/README.md` | L75–167 追加 B8 增补（清单/指标/处理/走查/F1-F2-F3/授权） |
| `docs/review/w7/B8/*` | 新增证据（before/after/audit 截图、contact sheets、before/after-pairs、before/、metrics、audit、预览 HTML、gates 日志、verify-report） |
| `deliver/W7-B8/*` | 新增脚本 4 个、sources 12 张、manifest/metrics/audit/preview-check/verify-report |
| `docs/handoff/REPORT_W7-B8.md` | 本报告 |

未改：`src/**`、`index.html`、`scenes.html`、`src/style.css`、`src/life.js`、`src/scenes.js`、`public/assets/**`、B1-B4 交付文件/报告、路由与存档 key、`main`/`lingxu/integration`。

---

## 10. 已知限制 / 待拍板

1. **B5/B6/B7 分支未在远程**：`git ls-remote origin --heads` 无 `deliver/W7-B5/B6/B7`；本卡只做图库/走查，未改加载页/界面质感/移动端；若它们后续合入，需用其新 1920 机位/加载页/移动端截图复核对图库替换（尤其云游/后山/UI 类别）。
2. **标题页仍用旧 H-03 主视觉**：A3 兜底未接 B1（`index.html`/`src/main.js`）；B8 按边界不改，只在走查清单列 P0；lead 合入后需 A3 替换并重拍 UI 标题图（当前图库未收标题 UI 以避旧图）。
3. **B2 CG 源 1280×720 / B3 立绘 768×1024**：B8 图库按 1920 放大/合成，锐度/细节受源限制；逐张锐度代理见 metrics；根治需 B2 raw 重出/更高分辨率源。
4. **3D 画风差**：云游低模与后山程序化五景仍与水墨插画不同源；B8 只做统一压暗/颗粒，未改 3D 光照/机位（B5/B6 范围）。
5. **UI 截图保守标 BLOCKED**：`ui-*` 实机画面可能含 B1/B2/B3 素材，按用户口径保守 `BLOCKED`，不伪标 CLEAR；实际元素授权清单见各 B 卡。
6. **素材未提交**：`deliver/W7-B8/sources/*.jpg` 为复跑输入（约 3.4MB），已提交在 deliver；`dist/`、`node_modules/`、根目录构建生成的 JS 不入库。

---

## 11. 推送记录

- 基线 `deliver/W7-B8` 自 `origin/lingxu/integration @ d769fbb` 切出；不推 `integration`/`main`，不 force；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token；先清 `credential.helper`；未写入任何文件/报告/`.git/config`/日志；推送后已删除临时脚本）。
- 已推 `deliver/W7-B8` 到 `https://github.com/Hangee-AI/xiuxian-assist.git`：
  - 交付提交：`65c32342d986f51ed00d92efb683efcb13981cd5`（`feat(W7-B8): 对外图库 30 张 + 视觉一致性走查 + before/after 证据`）
  - `git ls-remote origin refs/heads/deliver/W7-B8` → `65c32342d986f51ed00d92efb683efcb13981cd5	refs/heads/deliver/W7-B8`
  - 未出现 403；本报告回填作为后续非 force 文档提交推送。
