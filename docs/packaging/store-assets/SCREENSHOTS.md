# 商店实机图清单（W7-SS + LX-INT27 · 1.0.0-rc.1 实机重拍）

> 2026-12-19 W7-SS：基线 `lingxu/integration @ 1933538`，本地 `package.json=1.0.0-rc.1` 构建 `dist/` 实拍。
> 2026-12-19 LX-INT27：合入 `deliver/W7-CX` 与 `deliver/W7-SS` 后，在含 B8F 的主线上重拍 S01 标题页（首帧 B1 新主视觉 `keyart-title-16x9 / 9x16` WebP），1920×1080 / 390×844。
> 共 **18 个画面 × 2 分辨率 = 36 张**：S01（LX-INT27 重拍）+ S02–S08 / S10–S14（W7-SS 重拍）+ S15–S18（W7 新增）为 `v1.0.0-rc.1` 1920×1080 / 390×844；S09 云游页无 W7 改动，保留 W6-12 线上 `v0.4.0` 1440×900 / 390×844。
> 抓拍脚本：`docs/review/w7/SS/tools/capture_w7ss.py`（S02–S18）、`docs/review/w7/INT27/tools/capture_s01_b8f.py`（S01）；合法演示存档：`docs/packaging/store-assets/tools/make-states.mjs`；机器可读清单：`capture-manifest.json`；判定表：`docs/review/w7/SS/judgment-table.md`。
> 全部 36 张 console error = 0、390 宽 `scrollWidth <= innerWidth`（无横向溢出）；截图内未添加任何数字标注。

## 构建指纹（本地 1.0.0-rc.1）

- S02–S18 构建（W7-SS）：`http://127.0.0.1:8765 (local dist built from deliver/W7-SS @ integration 1933538)`
  - 入口 JS：`index-C0j6k8cN.js`；入口 CSS：`index-BXquSC3b.css`
  - `dist/scenes.js` SHA-1：`f502cd7dcc981b5c058ed3f208ff893c35a783b4`（3071777 bytes）
  - 清单生成时间：2026-12-19T04:20:23+08:00
- S01 重拍构建（LX-INT27，合 CX + SS，含 B8F）：`http://127.0.0.1:8765 (local dist built from lingxu/integration @ INT27 merge)`
  - package.json：`1.0.0-rc.1`
  - 入口 JS：`index-D2QucCYV.js`；入口 CSS：`index-B-9Cjs8w.css`
  - `dist/scenes.js` SHA-1：`5a3f1a00bf2937f8e8185aff3bbd47f014b1bfe2`（730393 bytes）
  - 首帧实测：1920×1080 → `keyart-title-16x9.webp`；390×844 → `keyart-title-9x16.webp`（无 `keyart-v3` 残留）
  - 截拍时间：2026-12-19T04:48:37+08:00 / 04:48:44+08:00

## 逐张判定表（26 张 W6-12 旧图）

| 编号 | 画面 | 判定 | 依据（仓库事实） | 处理 |
|---|---|---|---|---|
| S01 | 标题页 | LX-INT27 已按 B8F 重拍 | W7-V1 旧 S01 受 baseline 未合 `deliver/W7-B8F` 影响为旧主视觉（`keyart-v3-a/c/forest-v3`）；LX-INT27 合入 CX+SS 后在含 B8F 的主线构建重拍，首帧为 B1 `keyart-title-16x9 / 9x16` WebP | 重拍 1920/390（替换 V1 旧主视觉两张） |
| S02 | 舆图六行动 | 必须重拍 | HUD 主角头像已换 B3 `aheng-jing.png`；顶栏/底栏图标换 B4；底栏新增 D4「行动卡·三张」入口；旧图全部可见 | 重拍 1920/390 |
| S03 | 事件卡 | 必须重拍 | HUD 主角头像 B3 + 顶栏/底栏图标 B4；旧图可见 | 重拍 1920/390 |
| S04 | 因果账 | 必须重拍 | HUD 主角头像 B3 + 图标 B4；因果账分栏/账行新增 B4 `w7-ledger-*` 图标 | 重拍 1920/390 |
| S05 | 到期回响 | 必须重拍 | 裴七立绘换 B3 `peiqi.png`；HUD 主角头像 B3 + 图标 B4 | 重拍 1920/390 |
| S06 | 命格三选一 | 必须重拍 | 命格卡/名录换 B4 `w7FateIcon`；HUD 主角头像 B3 + 图标 B4；A4 翻牌另补 S15 | 重拍 1920/390 |
| S07 | 试炼斗法 | 必须重拍 | HUD 主角头像 B3 + 图标 B4；斗法面板本身未改，但 HUD 可见旧头像/旧图标 | 重拍 1920/390 |
| S08 | 丹道制符 | 必须重拍 | HUD 主角头像 B3 + 图标 B4；丹房技能图标由旧 H04R 位图改为 `w7-skill-dan/fu` | 重拍 1920/390 |
| S09 | 云游·御剑 | 可以保留 | `yujian.html` 独立 3D 页无 scenes HUD / B3 立绘 / B4 图标；B4 替换表明确未动 3D 页；B6 只改后山；B1 主视觉仅用于加载页未入镜；A4/D4/D5/E2 均在主游戏 | 保留 v0.4.0 1440×900/390×844 |
| S10 | 后山秘境 | 必须重拍 | B6 后山五景光照/机位/雾/水面/光柱升级；旧图为 0.4.0 光照 | 重拍 1920/390 |
| S11 | 结局大限 | 必须重拍 | E2 新增终章页（题字/判词/底图/留世/回响/分享卡）；HUD 主角头像 B3 + 图标 B4 | 重拍 1920/390 |
| S12 | 跨世图鉴 | 必须重拍 | B4 图鉴分类图标 + HUD 主角头像 B3 + 图标 B4；旧图无新图标 | 重拍 1920/390 |
| S13 | 人物命簿 | 必须重拍 | B3 立绘（青梧/陈执事/白棠/主角）+ B4 图标；旧图可见旧立绘 | 重拍 1920/390 |
| S14 | 渡劫三问 | 必须重拍 | HUD 主角头像 B3 + 图标 B4；旧图可见旧头像/图标 | 重拍 1920/390 |
| S15 | 命格翻牌（A4） | W7 新增 | A4 发牌/翻面/墨迹朱砂落定；补拍证据 | 新增 1920/390 |
| S16 | 年度行动卡（D4） | W7 新增 | D4 三张行动卡/收益风险耗时；补拍证据 | 新增 1920/390 |
| S17 | 破境演出（D5） | W7 新增 | D5 四境破境演出；补拍证据 | 新增 1920/390 |
| S18 | 结局终章页（E2） | W7 新增 | E2 终章页留世内容；补拍证据 | 新增 1920/390 |

> 结论：26 张旧图中 **24 张必须重拍**（S02–S08 / S10–S14），**2 张保留**（S09）；另 S01 已由 W7-V1 重拍并在 LX-INT27 合入 B8F 后按 B1 新主视觉再次重拍。

## 画面与复现路径（18 个画面 / 36 张）

| 编号 | 画面 | 卖点短句（≤20字） | 页面 / 入口 | 演示存档 | 1920×1080（S09 为 1440×900） | 390×844 | console errors | 390 溢出 | 复现路径 |
|---|---|---|---|---|---|---|---|---|---|
| S01 | title | 十六岁上山，一世的账本 | 标题页（index.html） | `none` | `p20-s01-title-v1.0.0-rc.1-1920x1080.png`<br>2326546 B | `p20-s01-title-v1.0.0-rc.1-390x844.png`<br>371737 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建（已合 B8F）dist/index.html → 空存档 → 关闭目标/首小时提示 → 截图 |
| S02 | map | 一年一格，六种行动花同一份寿元 | 舆图 · 六行动（scenes.html?scene=map） | `mid` | `p20-s02-map-v1.0.0-rc.1-1920x1080.png`<br>2071591 B | `p20-s02-map-v1.0.0-rc.1-390x844.png`<br>302507 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?scene=map → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S03 | event | 每个选择都写进命簿 | 事件卡 · lg_med_open（scenes.html?scene=alchemy） | `mid` | `p20-s03-event-v1.0.0-rc.1-1920x1080.png`<br>1255390 B | `p20-s03-event-v1.0.0-rc.1-390x844.png`<br>195998 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?scene=alchemy → 写入演示存档 mid → 关闭目标/首小时提示 → 执行复拍脚本 prepare → 截图 |
| S04 | ledger | 欠恩仇约都记到期年 | 因果账（scenes.html?panel=ledger） | `mid` | `p20-s04-ledger-v1.0.0-rc.1-1920x1080.png`<br>1145826 B | `p20-s04-ledger-v1.0.0-rc.1-390x844.png`<br>201602 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?panel=ledger → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S05 | echo | 到期的账会自己找上门 | 到期回响 · 裴七（scenes.html?scene=map → 到期账抽卡） | `echo` | `p20-s05-echo-v1.0.0-rc.1-1920x1080.png`<br>1414759 B | `p20-s05-echo-v1.0.0-rc.1-390x844.png`<br>244772 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?scene=map → 写入演示存档 echo → 关闭目标/首小时提示 → 执行复拍脚本 prepare → 截图 |
| S06 | fate | 命格三选一，一长一短 | 命格三选一（scenes.html?panel=fate） | `fatefresh` | `p20-s06-fate-v1.0.0-rc.1-1920x1080.png`<br>1241878 B | `p20-s06-fate-v1.0.0-rc.1-390x844.png`<br>198299 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?panel=fate → 写入演示存档 fatefresh → 关闭目标/首小时提示 → 截图 |
| S07 | duel | 试炼斗法，招式与气血压上 | 试炼斗法（scenes.html?scene=map → 斗法 UI） | `mid` | `p20-s07-duel-v1.0.0-rc.1-1920x1080.png`<br>757145 B | `p20-s07-duel-v1.0.0-rc.1-390x844.png`<br>91666 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?scene=map → 写入演示存档 mid → 关闭目标/首小时提示 → 执行复拍脚本 prepare → 截图 |
| S08 | craft | 丹道制符，开炉前先看火候 | 丹房 · 丹道（scenes.html?panel=alchemy） | `mid` | `p20-s08-craft-v1.0.0-rc.1-1920x1080.png`<br>921216 B | `p20-s08-craft-v1.0.0-rc.1-390x844.png`<br>114038 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?panel=alchemy → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S09 | yujian | 御剑云游，一张山水三段路 | 云游 · 御剑（yujian.html） | `mid` | `p20-s09-yujian-v0.4.0-1440x900.png`<br>1232327 B | `p20-s09-yujian-v0.4.0-390x844.png`<br>310203 B | 0 / 0 | False / False | https://xiuxian1-a10.pages.dev/yujian.html → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S10 | backhill | 后山五景，入山寻物 | 后山秘境（shijing.html） | `mid` | `p20-s10-backhill-v1.0.0-rc.1-1920x1080.png`<br>1941532 B | `p20-s10-backhill-v1.0.0-rc.1-390x844.png`<br>335666 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/shijing.html → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S11 | ending | 大限判词，从账本里长出来 | 结局 CG / 大限（scenes.html?scene=map → 大限） | `ending` | `p20-s11-ending-v1.0.0-rc.1-1920x1080.png`<br>1356319 B | `p20-s11-ending-v1.0.0-rc.1-390x844.png`<br>277428 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?scene=map → 写入演示存档 ending → 关闭目标/首小时提示 → 执行复拍脚本 prepare → 截图 |
| S12 | codex | 跨世图鉴，见过就不再丢 | 百册 · 跨世图鉴（scenes.html?panel=codex） | `mid` | `p20-s12-codex-v1.0.0-rc.1-1920x1080.png`<br>1034971 B | `p20-s12-codex-v1.0.0-rc.1-390x844.png`<br>157145 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?panel=codex → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S13 | people | 人物命簿，谁在山上记着你 | 人物 · 命簿（scenes.html?panel=bio） | `mid` | `p20-s13-people-v1.0.0-rc.1-1920x1080.png`<br>1167260 B | `p20-s13-people-v1.0.0-rc.1-390x844.png`<br>219984 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?panel=bio → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S14 | trib | 渡劫三问，问的是你自己 | 渡劫台 · 第一问（scenes.html?panel=tribulation） | `trib` | `p20-s14-trib-v1.0.0-rc.1-1920x1080.png`<br>1102981 B | `p20-s14-trib-v1.0.0-rc.1-390x844.png`<br>153743 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?panel=tribulation → 写入演示存档 trib → 关闭目标/首小时提示 → 截图 |
| S15 | fateflip | 命格翻牌，三张各一长一短 | 命格翻牌（A4，index.html → 首卡 → 命格） | `firstrun` | `p20-s15-fateflip-v1.0.0-rc.1-1920x1080.png`<br>976165 B | `p20-s15-fateflip-v1.0.0-rc.1-390x844.png`<br>157059 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/index.html → 写入演示存档 firstrun → 关闭目标/首小时提示 → 截图 |
| S16 | annualcards | 年度行动卡，先看失去什么 | 年度行动卡（D4，scenes.html?scene=map → 底栏行动卡） | `mid` | `p20-s16-annualcards-v1.0.0-rc.1-1920x1080.png`<br>1253614 B | `p20-s16-annualcards-v1.0.0-rc.1-390x844.png`<br>174868 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?scene=map → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S17 | breakcine | 破境一屏三选一，云开见山 | 破境演出（D5，scenes.html?scene=map → 破境） | `mid` | `p20-s17-breakcine-v1.0.0-rc.1-1920x1080.png`<br>1372228 B | `p20-s17-breakcine-v1.0.0-rc.1-390x844.png`<br>267071 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?scene=map → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S18 | endingchapter | 终章页：这一世留下了什么 | 结局终章页（E2，scenes.html?scene=map → 大限） | `ending` | `p20-s18-endingchapter-v1.0.0-rc.1-1920x1080.png`<br>1197530 B | `p20-s18-endingchapter-v1.0.0-rc.1-390x844.png`<br>202560 B | 0 / 0 | False / False | 本地 1.0.0-rc.1 构建 dist/scenes.html?scene=map → 写入演示存档 ending → 关闭目标/首小时提示 → 截图 |

## 逐图校验（尺寸 / 哈希 / console / 溢出）

| 文件 | 尺寸 | 大小 | SHA-256 | console 错误 | 390 横向溢出 | 备注 |
|---|---|---|---|---|---|---|
| `p20-s01-title-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 2326546 B | `6b1539dcd464c7b9…` | 0 | False | reshoot-b8f（B1 keyart-title-16x9） |
| `p20-s01-title-v1.0.0-rc.1-390x844.png` | 390×844 | 371737 B | `07d24dcb460f147a…` | 0 | False | reshoot-b8f（B1 keyart-title-9x16） |
| `p20-s02-map-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 2071591 B | `84c729127039620e…` | 0 | False | reshoot |
| `p20-s02-map-v1.0.0-rc.1-390x844.png` | 390×844 | 302507 B | `637bfa00eb5c2cec…` | 0 | False | reshoot |
| `p20-s03-event-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1255390 B | `b7661a5812682f00…` | 0 | False | reshoot |
| `p20-s03-event-v1.0.0-rc.1-390x844.png` | 390×844 | 195998 B | `4ee4edbb8c6c2a70…` | 0 | False | reshoot |
| `p20-s04-ledger-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1145826 B | `5af30f3e8c28b0ff…` | 0 | False | reshoot |
| `p20-s04-ledger-v1.0.0-rc.1-390x844.png` | 390×844 | 201602 B | `8f3acff4998f9b98…` | 0 | False | reshoot |
| `p20-s05-echo-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1414759 B | `3446aba780821437…` | 0 | False | reshoot |
| `p20-s05-echo-v1.0.0-rc.1-390x844.png` | 390×844 | 244772 B | `7126050715f633e9…` | 0 | False | reshoot |
| `p20-s06-fate-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1241878 B | `de8fa8bda71e8674…` | 0 | False | reshoot |
| `p20-s06-fate-v1.0.0-rc.1-390x844.png` | 390×844 | 198299 B | `f7b1ca5e290b7ce3…` | 0 | False | reshoot |
| `p20-s07-duel-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 757145 B | `2653f9e6700a48db…` | 0 | False | reshoot |
| `p20-s07-duel-v1.0.0-rc.1-390x844.png` | 390×844 | 91666 B | `1c67432839ce593b…` | 0 | False | reshoot |
| `p20-s08-craft-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 921216 B | `2290e610200d9313…` | 0 | False | reshoot |
| `p20-s08-craft-v1.0.0-rc.1-390x844.png` | 390×844 | 114038 B | `f07773c9e1a2140e…` | 0 | False | reshoot |
| `p20-s09-yujian-v0.4.0-1440x900.png` | 1440×900 | 1232327 B | `5d840070aa9b785f…` | 0 | False | keep-legacy |
| `p20-s09-yujian-v0.4.0-390x844.png` | 390×844 | 310203 B | `55c73d0d76bd9d35…` | 0 | False | keep-legacy |
| `p20-s10-backhill-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1941532 B | `8ffb8d22679e126e…` | 0 | False | reshoot |
| `p20-s10-backhill-v1.0.0-rc.1-390x844.png` | 390×844 | 335666 B | `e18e6cccf0e5b9b1…` | 0 | False | reshoot |
| `p20-s11-ending-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1356319 B | `cee2714f039c719f…` | 0 | False | reshoot |
| `p20-s11-ending-v1.0.0-rc.1-390x844.png` | 390×844 | 277428 B | `49b0923b6ef72eb8…` | 0 | False | reshoot |
| `p20-s12-codex-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1034971 B | `cdecb6ff349b096c…` | 0 | False | reshoot |
| `p20-s12-codex-v1.0.0-rc.1-390x844.png` | 390×844 | 157145 B | `bd3eea7c7bb50fc7…` | 0 | False | reshoot |
| `p20-s13-people-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1167260 B | `11f0bf140bce4c46…` | 0 | False | reshoot |
| `p20-s13-people-v1.0.0-rc.1-390x844.png` | 390×844 | 219984 B | `158aaca2536de0b1…` | 0 | False | reshoot |
| `p20-s14-trib-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1102981 B | `a2446bbb299b5cbd…` | 0 | False | reshoot |
| `p20-s14-trib-v1.0.0-rc.1-390x844.png` | 390×844 | 153743 B | `eb9a17a6959f6574…` | 0 | False | reshoot |
| `p20-s15-fateflip-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 976165 B | `ddc3e0809b4d1639…` | 0 | False | new |
| `p20-s15-fateflip-v1.0.0-rc.1-390x844.png` | 390×844 | 157059 B | `89165cd8abe4ad2d…` | 0 | False | new |
| `p20-s16-annualcards-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1253614 B | `5d3f48ca6c5b4393…` | 0 | False | new |
| `p20-s16-annualcards-v1.0.0-rc.1-390x844.png` | 390×844 | 174868 B | `cd85054f6178a002…` | 0 | False | new |
| `p20-s17-breakcine-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1372228 B | `1cc5ed2d2f84cfa0…` | 0 | False | new |
| `p20-s17-breakcine-v1.0.0-rc.1-390x844.png` | 390×844 | 267071 B | `0f4e495a65cfb82d…` | 0 | False | new |
| `p20-s18-endingchapter-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1197530 B | `43871a4e964759bc…` | 0 | False | new |
| `p20-s18-endingchapter-v1.0.0-rc.1-390x844.png` | 390×844 | 202560 B | `f2e762508200a3f4…` | 0 | False | new |

## 复现方法

```bash
# 0) 版本口径：package.json = 1.0.0-rc.1；构建本地 dist（本卡未改 src / 路由 / 存档 key）
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
npm run build:all
# 1) 生成合法演示存档（只读调用当前仓库 src/life.js / src/codex.js）
node docs/packaging/store-assets/tools/make-states.mjs /tmp/w7ss-states
# 2) 一键重拍（1920×1080 / 390×844）
python3 docs/review/w7/SS/tools/capture_w7ss.py
# 2b) LX-INT27：含 B8F 的构建重拍 S01（1920×1080 / 390×844）
python3 docs/review/w7/INT27/tools/capture_s01_b8f.py
# 3) 校验
python3 docs/review/w7/SS/tools/capture_w7ss.py --verify
node docs/packaging/store-assets/tools/check-store-assets.mjs
```

## 本次重拍说明与已知问题

- **B1 标题主视觉 / B8F**：W7-SS 执行时 baseline `1933538` 未包含 `deliver/W7-B8F`，当时 S01 沿用 W7-V1 旧主视觉图；LX-INT27 已在合入 CX+SS 的主线（B8F 已在基线）按 B1 新主视觉重拍 S01，1920×1080 首帧 `keyart-title-16x9.webp`、390×844 首帧 `keyart-title-9x16.webp`，无 `keyart-v3` 残留。
- **S09 保留**：`yujian.html` 独立 3D 页没有 W7-B3/B4/B6/D4/D5/E2/A4 改动，故保留 W6-12 v0.4.0 1440×900 / 390×844；其余 26 张中的 24 张重拍。
- **S05 回响**：W7 新事件（如 `w75_zhouyan`）会抢在到期回响前抽到；复拍脚本在内存里把非 `lg_` 事件标为已见，让 `draw('map', true)` 走回 `lg_night_due_1`（裴七旧铜钱），不改存档 key / 判定。
- **S17 破境演出**：`#break-cine` 4.0s 自动关闭，脚本在点击「稳破」后约 2.85s 截当前帧（未快进、未合成）。
- **本地 dist 临时素材**：clone 缺 `assets/video/intro-a-poster.jpg` 与 `assets/cg/trib_q.webp|jpg`（线上发布树存在）；仅在 gitignored 的 `dist/` 内从线上同名文件补齐，消除 404 / console error，未改 `public/**`、未入库。
- **数字口径**：截图未加任何数字标注；画面内数字为当前 UI 原样（未改数字、未合成界面）。
- **390 检查**：全部 36 张均记录 `scroll_width <= inner_width`，无横向溢出。

