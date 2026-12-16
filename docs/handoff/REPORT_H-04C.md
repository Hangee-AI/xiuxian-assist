# REPORT_H-04C — 立绘定稿：扩散底图 + 矢量补道具 / 图标矢量重画

> 任务：H-04R 结论是 80 张候选里 0 张可直接卖，但 5 张头像底子（扁平矢量脸 / 白底 / 发型）是对的，坏在关键道具。H-04C 停止抽卡：保留 H-04R 底图的脸与衣纹，只清旧道具 + 矢量补道具；3 个图标不再扩散，直接矢量重画；出分离示意、总览与 40px 缩略图。
> 分支：`deliver/H-04C`（基线 `deliver/H-04R` @ `dd66ff6`，来自共享盘 `H-04R/H-04R.bundle`）。未碰 `src/`；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署、未 push main。
> 日期：2026-12-17。

## 0. 结论摘要（先说实话）

1. **5 张头像已补齐关键道具并合成 1024×1024 RGB 白底成图**：陈执事（折扇 + 眉疤）、守剑人（裹布断剑）、青梧（展开经卷 + 两列竖排真字）、白棠（背剑）、宗主（青玉坠 + 绳结）。**人物脸部与主体衣纹沿用 H-04R 底图原像素**（逐张校验见 §6），只清掉了画错的旧道具并加矢量道具层。
2. **3 个图标已全部矢量重画**（1024×1024 RGBA 透明）：丹药、符箓、剑意。圆形底/黑圆环、3D 球感、底座与徽章感全部去掉，改成扁平平涂 + 粗墨线，和头像的扁平绘本风咬合。
3. **苏持戒尺：道具层已按矢量画好，但人物成图 BLOCKED**。H-04R 未产出可用苏持底图（两轮 8 种子均无戒尺、多为圆框/年龄偏年轻），本任务不硬凑立绘：交付 `prop_su_law_ruler.png`（1024² RGBA 独立道具层，木色/裂纹/刻度/红绳）并进分离示意，**待 lead 定**是否补底图后再叠加。
4. **全程本地，不接任何外部生成服务**；没有用 SDXL-turbo 或任何不可商用权重；底图仍是 H-04R 的 DreamShaper-8 + LCM LoRA（OpenRAIL 可商用）。本轮没有重新扩散任何一张底图。
5. **色值来源**：仓库与共享盘都未找到 `design-tokens-v2.json`；本任务色板取 `docs/ART_DIRECTION.md §3` + `src/style.css` 既有色值 + H-04R 底图取样，**待 lead 定**是否需要补 tokens 文件。
6. **交付可复跑**：`scripts/art/build-h04c.py` 一条命令重出全部 SVG / PNG / 拼版 / manifest；`scripts/art/verify-h04c.mjs` 零依赖自检。

## 1. 基线与运行环境

| 项 | 值 |
|---|---|
| 仓库 | `https://github.com/Hangee-AI/xiuxian-assist.git` |
| 基线 | `deliver/H-04R` @ `dd66ff6`（共享盘 `H-04R/H-04R.bundle`） |
| 交付分支 | `deliver/H-04C` |
| 机器 | Linux，CPU-only，无外部生图服务调用 |
| 生成脚本 | `scripts/art/build-h04c.py`（Python 3 + Pillow + numpy + 本机 Chrome headless 光栅化 SVG） |
| 自检脚本 | `scripts/art/verify-h04c.mjs`（Node，零依赖） |
| 输出目录 | `docs/art/gen/h04c/` |
| 底图目录 | `docs/art/gen/h04r/`（5 张 `portrait_*.png`，未改动） |

复跑命令：

```bash
python3 scripts/art/build-h04c.py
node --check scripts/art/verify-h04c.mjs
node scripts/art/verify-h04c.mjs
```

## 2. 做法、图层与许可

### 2.1 本地矢量管线（无外部服务）

- 道具层 / 图标 / 戒尺全部为**手写 SVG 矢量**（代码生成于 `scripts/art/build-h04c.py`，源文件落盘在 `docs/art/gen/h04c/layers/svg/`），由本机 Chrome headless 以透明底光栅化为 1024×1024 RGBA。
- 底图清理由 Python/Pillow 完成：只擦除画错的旧道具（陈执事旧竹骨扇、守剑人旧剑柄/米色布条、青梧旧纸页、宗主旧金扣），不重绘脸与衣纹；手部/肩部遮挡用原底图皮肤/肩线像素贴回，避免道具盖住人物。
- 合成顺序固定：`净底图 → 道具层(alpha over) → 原图人物遮挡蒙版`，分离示意可见每一层。

### 2.2 许可与来源

| 来源 | 许可 / 处理 | 本轮用途 |
|---|---|---|
| H-04R 5 张头像底图 | DreamShaper-8 (`creativeml-openrail-m`) + LCM LoRA (`openrail++`)，**可商用**（遵守 OpenRAIL 使用限制，上架仍需 Steamworks AI 披露） | 仅作底图，脸与衣纹保留原像素 |
| 道具 / 图标 / 戒尺矢量 | 本任务手写 SVG，无第三方素材 | 交付 |
| 经卷竖排字与朱印「梧」 | 系统 `Noto Serif CJK SC`（SIL Open Font License），仅光栅化字形进图 | 交付 |
| SDXL-turbo / 在线生图 / 不可商用权重 | **未使用** | — |

> 本报告不构成法律意见；OpenRAIL 义务与 Steam AI 披露口径仍按 H-04R §9 由 lead/法务确认。

### 2.3 色板（design-tokens-v2.json 缺失，取现有规范）

仓库与共享盘均搜索不到 `design-tokens-v2.json`，因此取 `docs/ART_DIRECTION.md §3`、`src/style.css` 变量与底图取样：

`ink #0e1015` / `paper #efe2c4` / `paper_light #f5ecd6` / `gold #d9a94a` / `jade #187073` / `jade_light #8fbfa8` / `vermilion #b84436` / `steel #a9b5b9` / `bamboo #d8b26a`。

## 3. 交付清单

### 3.1 成图（1024×1024）

| 文件 | 类别 | 尺寸 / 模式 / 底 | 内容 |
|---|---|---|---|
| `portrait_chen_danfeng.png` | 头像 | 1024² / RGB / 白底 | 陈执事：旧竹骨扇 → **折扇**（竹骨、扇面水墨竹枝、朱印、扇轴钉）+ **右眉外段眉疤** |
| `portrait_sword_keeper.png` | 头像 | 1024² / RGB / 白底 | 守剑人：旧直剑柄 → **裹布断剑**（5 段裹布、断口锯齿钢面、飘布尾、旧红绳束口），剑收进肩后 |
| `portrait_qingwu.png` | 头像 | 1024² / RGB / 白底 | 青梧：旧白纸页 → **展开经卷**（青漆木轴 + 金帽、纸面两列竖排真字「清静无为」「抱元守一」、朱印「梧」），双手捧卷 |
| `portrait_baitang.png` | 头像 | 1024² / RGB / 白底 | 白棠：**长剑**（青玉格、缠绳柄、钢刃、红穗），斜背没入肩后，不遮脸 |
| `portrait_zongzhu.png` | 头像 | 1024² / RGB / 白底 | 宗主：旧金扣 → **青玉坠**（双股金绳、朱红绳结、青玉璧、流苏） |
| `icon_pill.png` | 图标 | 1024² / RGBA / 透明 | 丹药：青玉/暗金平涂丹丸 + 丹纹 + 药星；无底座、无圆环、无 3D |
| `icon_talisman.png` | 图标 | 1024² / RGBA / 透明 | 符箓：黄纸长条（燕尾缺口）+ 朱砂符纹 + 底部朱印；无框、无投影 |
| `icon_sword_intent.png` | 图标 | 1024² / RGBA / 透明 | 剑意：青玉直剑（金格/金首）+ 主剑气弧带 + 细弧；无黑圆环、无徽章底 |
| `prop_su_law_ruler.png` | 道具层 | 1024² / RGBA / 透明 | 苏持**戒尺**独立层（深木色、裂纹、刻度、红绳）；无底图未合成人物 |

### 3.2 分层与拼版

- `layers/svg/*.svg`（9 个矢量源）+ `layers/png/prop_*.png`（9 个透明道具层）+ `layers/base_clean/base_clean_*.png`（5 张清完旧道具的净底图）。
- `separation-sheet.png`（1400×2736）：5 头像 + 苏持戒尺逐行展示「净底图 / 道具层(棋盘格) / 合成成图」。
- `overview-sheet.png`（1992×1000）：5 头像并排 + 3 图标并排（图标放深色 UI 底检验透明与描边）。
- `thumbs-40px.png`（1180×486）+ `thumbs40/*_40.png`（8 张真实 40×40）：原尺寸 40px 与 ×3 最近邻放大对照。
- `manifest.json`：每张底图/道具/成图的路径、sha256、模式、道具说明、许可与待定项。

## 4. 逐张对照 H-04R 道具清单打勾

> 任务卡称「H-04R 报告 §5 的道具清单」；H-04R 实际道具核对表在 §6（§5 为与 SDXL-turbo 对比），下表按 H-04R §6 逐项打勾。

| 道具 | 对应资产 | H-04R 状态 | H-04C 结果 | 证据 |
|---|---|---|---|---|
| **经卷** | 青梧 | ❌ 白纸页，有伪字风险 | ✅ 已补齐 | 展开手卷 + 木轴金帽 + 竖排真字「清静无为」「抱元守一」+ 朱印「梧」；真字形非伪字，废除旧纸页 |
| **玉坠** | 宗主 | ❌ 无挂坠 | ✅ 已补齐 | 金扣擦除 → 青玉璧 + 双股金绳 + 朱红绳结 + 青玉流苏 |
| **戒尺** | 苏持 | ❌ 两轮 8 种子未出，已弃 | ⚠️ 道具层完成 / 成图 BLOCKED | `prop_su_law_ruler.png` 已画（木色/裂纹/刻度/红绳）；H-04R 无可用底图，不硬凑立绘，**待 lead 定** |
| **折扇 + 眉疤** | 陈执事 | ⚠️ 竹骨扇、无眉疤 | ✅ 已补齐 | 旧竹骨扇清掉 → 折扇（纸面+竹骨+扇轴）；右眉外段加疤痕（含断眉缺口与 2 针脚） |
| **裹布断剑** | 守剑人 | ⚠️ 普通剑柄、非裹布/断 | ✅ 已补齐 | 旧剑柄/米色布条清掉 → 5 段裹布 + 锯齿断口钢面 + 布尾 + 旧红绳；肩线描边收口 |
| **长剑** | 白棠 | ❌ 完全没有剑 | ✅ 已补齐 | 斜背长剑（青玉格 + 缠绳柄 + 钢刃 + 红穗），刃没入肩后，人物遮罩保衣纹 |
| **图标 3 件** | 丹药/符箓/剑意 | ❌ 圆环/3D/底座/错误形 | ✅ 矢量重画 | 见 §3.1；无圆环、无 3D、无底座/框；44px 以下仍可辨（§6） |
| CG / 场景 | — | ❌ 风格漂移 | 不在 H-04C 范围 | 未动 H-04R 的 CG/场景 |

## 5. 图标与 40px 缩略图自查

- **丹药**：单颗圆丹 + 斜切青玉/暗金平涂 + 丹纹 + 药星；无底座/圆环/渐变；透明四角 `alpha=0`。40px 下可辨为圆形丹丸，但和"圆徽/代币"的边界仍有一点近，**待 lead 定**是否再加一笔药气或中缝强化"丹"属性。
- **符箓**：黄纸长条 + 燕尾缺口 + 朱砂符纹 + 一枚朱印；无伪文字、无框、无投影；40px 下黄条+红纹最容易认。
- **剑意**：青玉剑 + 金格/金首 + 青绿主剑气弧带 + 细弧；不再套黑圆环；40px 下剑形与青色弧带仍清楚。
- **40px 人类识别自查**（`thumbs-40px.png` 上排实际 40px）：五位角色靠发型/胡须/衣色/道具可区分——陈执事（白须+金袍+扇）、守剑人（黑披风+裹布断剑）、青梧（青袍+黑髻+卷轴）、白棠（白袍高马尾+背剑）、宗主（黑金袍+短须+青玉坠）；三图标中符箓、剑意辨识最好。

## 6. 验收证据（真实自检输出）

### 6.1 脸与衣纹未重绘（与 H-04R 底图逐像素比对，阈值 >6/255）

| 头像 | 全图改动像素占比 | 面部/主体校验区 | 校验区改动像素 |
|---|---|---|---|
| 陈执事 | 5.81% | `(330,60)-(730,560)`，扣除眉疤框 `(635,218)-(672,315)` | 6 px（扇叶边缘擦到肩部框角） |
| 守剑人 | 2.99% | `(400,60)-(760,520)` | **0 px** |
| 青梧 | 8.70% | `(360,40)-(720,410)` | **0 px** |
| 白棠 | 4.02% | `(310,90)-(760,470)` | **0 px** |
| 宗主 | 1.88% | `(380,40)-(820,515)` | **0 px** |

> 改动全部落在旧道具清理区 / 新道具层（含合理的衣袍前景遮挡）。

### 6.2 尺寸 / 模式 / 透明 / 白底

```text
portrait_chen_danfeng (1024, 1024) RGB  corners 白/白/人物袍角(与底图一致)/白
portrait_sword_keeper (1024, 1024) RGB  corners 全白
portrait_qingwu        (1024, 1024) RGB  corners 全白
portrait_baitang       (1024, 1024) RGB  corners 全白
portrait_zongzhu       (1024, 1024) RGB  corners 全白
icon_pill        (1024, 1024) RGBA  alpha0_corners [0,0,0,0]  opaque_pct 27.7
icon_talisman    (1024, 1024) RGBA  alpha0_corners [0,0,0,0]  opaque_pct 28.3
icon_sword_intent(1024, 1024) RGBA  alpha0_corners [0,0,0,0]  opaque_pct 17.3
prop_su_law_ruler(1024, 1024) RGBA  alpha0_corners [0,0,0,0]  opaque_pct 9.7
separation-sheet.png (1400, 2736) RGB
overview-sheet.png   (1992, 1000) RGB
thumbs-40px.png      (1180, 486) RGB
```

> 陈执事左下角为底图自带袍角（H-04R 原图就是 `(66,61,64)`，非背景污染）；人物外区域为纯白。

### 6.3 门禁命令输出

```text
$ node --check scripts/art/verify-h04c.mjs
node --check OK
$ node scripts/art/verify-h04c.mjs
PASS  portrait_chen_danfeng.png exists
PASS  portrait_chen_danfeng.png 1024x1024 (got 1024x1024)
PASS  portrait_chen_danfeng.png RGB white-bg (got RGB)
...（5 头像 + 3 图标 + 戒尺 + 3 拼版 + 8 张 40px + 9 个 SVG + manifest sha256 全 PASS）
PASS  manifest sha256 prop_su_law_ruler
summary: svgs=9 failures=0
```

- `git diff -- src/` 为空；本轮只新增 `docs/art/gen/h04c/`、`scripts/art/build-h04c.py`、`scripts/art/verify-h04c.mjs`、`docs/handoff/REPORT_H-04C.md`。
- 未接入游戏（未改任何配置）；若后续接入只需换一处资源路径指向 `docs/art/gen/h04c/`（**待 lead 定**）。

## 7. Pass-2：5 张并排看「像同一部作品吗」

把 `overview-sheet.png` 5 张并排后如实判断：

- **统一的**：都是白底半身、扁平矢量脸 + 粗黑轮廓、同套配色（墨黑 / 纸白 / 金 / 青玉 / 朱砂）；道具层全部按同一套 10–14px（1024 画布）墨线 + 平涂色块画，奶油纸色、竹骨金、青玉绿互相呼应；5 个人并排没有出戏的写实/厚涂混入。
- **仍有差异（底图自带，未重绘脸）**：守剑人、宗主脸更写实厚重，青梧、白棠更偏动画，陈执事线更轻。这是 H-04R 底图的既有差异，本轮按"不乱改脸和衣纹"保留。
- **道具咬合**：折扇/裹布断剑/经卷/长剑/玉坠的墨线粗细与色温接近底图，没有贴图感；经卷文字是真字库字形，不抢脸。
- **最弱项**：丹药图标在极小尺寸略像圆章/代币；经卷相对人物略小、近看才看得清字。均已记录，本轮不靠扩大改动范围掩盖。

## 8. 提交、push 与共享盘交付

- Commit：`deliver/H-04C`，新增 `docs/art/gen/h04c/`（5 头像 + 3 图标 + 戒尺层 + 9 SVG + 5 净底图 + 3 拼版 + 8 张 40px + `manifest.json`）、`scripts/art/build-h04c.py`、`scripts/art/verify-h04c.mjs`、`docs/handoff/REPORT_H-04C.md`。
- 共享盘 `/trae/shared/agv2_e15135d0fa62c74c826e680ef039b5451927c42d/H-04C/` 交付：
  - `H-04C.bundle`（含 `deliver/H-04C` 完整历史）
  - `images.zip`（成图 + 分层 + 拼版 + manifest）
  - `REPORT_H-04C.md`
  - `sha256.txt`
- push 记录：见下方「push 记录」（token 只用于本次 push 调用，未写入任何文件/报告/`.git/config`/日志）。

**push 记录（如实记录，未自动重试）**：尝试 `git push <token-url> deliver/H-04C:refs/heads/deliver/H-04C` 失败，返回：
`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` / `The requested URL returned error: 403`（exit 128）。按任务要求 **403 即停，不重试**；token 仅用于本次 push 调用，未写入任何文件、报告、`.git/config` 或磁盘日志，已从输出中脱敏。请 lead 核对 token 的 `Contents: write` 权限或改用有写权限的凭据后，从共享盘 `H-04C/H-04C.bundle` 推送：
`git fetch /trae/shared/agv2_e15135d0fa62c74c826e680ef039b5451927c42d/H-04C/H-04C.bundle deliver/H-04C:deliver/H-04C && git push origin deliver/H-04C`

## 9. 待 lead 定

1. **`design-tokens-v2.json` 缺失**：仓库与共享盘均未找到；本轮取 `ART_DIRECTION.md §3` + `style.css` 色值，是否补一份 tokens 由 lead 定。
2. **苏持底图**：戒尺矢量层已交付，但无可用底图；是另开卡补苏持底图，还是接受"图标/道具先行"，待 lead 定。
3. **接入游戏**：本轮未改 `src/`、未接入；如需替换现有立绘/图标，请 lead 指定唯一配置点后再改。
4. **丹药图标小尺寸辨识**：无圆环/3D/底座已达标，但 40px 下略像圆章；是否加药气/中缝做 pass-3，待 lead 定。
