# 商店实机图清单（S01 已更新 v1.0.0-rc.1；其余 W6-12 v0.4.0 线上重拍）

> 2026-12-18 W6-12 线上版本 `v0.4.0`（https://xiuxian1-a10.pages.dev）；2026-12-19 W7-V1 将 S01 标题页按本地 `1.0.0-rc.1` 构建重拍为 1920×1080 / 390×844（页脚 `v1.0.0-rc.1`）。其余 26 张仍为 W6-12 v0.4.0。
> 抓拍脚本：`tools/capture-live-shots.py`；合法演示存档生成：`tools/make-states.mjs`；机器可读清单：`capture-manifest.json`。
> 共 **14 个画面 × 2 分辨率 = 28 张**；S01 为 `1.0.0-rc.1` 本地构建 1920×1080 / 390×844，其余 13 画面为 W6-12 线上 `v0.4.0` 1440×900 / 390×844；无旧版 v0.3.0、无美术验收页、无开发页面/调试层。

## 线上指纹

- 站点：https://xiuxian1-a10.pages.dev
- 入口 JS：`index-CKLlvKrh.js`；入口 CSS：`index-C8bpnKBU.css`
- 入口 JS 含 `0.4.0`：True
- `scenes.js` SHA-1：`2a5b840b2e0f9f3240cf648008ffe8bf1e53bf59`（2649209 bytes）
- 指纹检查时间：2026-12-18T10:53:32+08:00
- 清单生成时间：2026-12-18T10:54:00+08:00

## 画面与复现路径

| 编号 | 画面 | 卖点短句（≤20字） | 页面 / 入口 | 演示存档 | 1920×1080（S01）/ 1440×900 | 390×844 | 复现路径 |
|---|---|---|---|---|---|---|---|
| S01 | 标题页 | 十六岁上山，一世的账本 | 标题页（index.html） | `none` | `p20-s01-title-v1.0.0-rc.1-1920x1080.png`<br>1257 KB | `p20-s01-title-v1.0.0-rc.1-390x844.png`<br>274 KB | 本地 1.0.0-rc.1 构建 dist/index.html → 空存档 → 关闭目标/首小时提示 → 截图 |
| S02 | 舆图六行动 | 一年一格，六种行动花同一份寿元 | 舆图 · 六行动（scenes.html?scene=map） | `mid` | `p20-s02-map-v0.4.0-1440x900.png`<br>1235 KB | `p20-s02-map-v0.4.0-390x844.png`<br>274 KB | https://xiuxian1-a10.pages.dev/scenes.html?scene=map → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S03 | 事件卡 | 每个选择都写进命簿 | 事件卡 · lg_med_open（scenes.html?scene=alchemy） | `mid` | `p20-s03-event-v0.4.0-1440x900.png`<br>690 KB | `p20-s03-event-v0.4.0-390x844.png`<br>190 KB | https://xiuxian1-a10.pages.dev/scenes.html?scene=alchemy → 写入演示存档 mid → 关闭目标/首小时提示 → 执行复拍脚本 prepare → 截图 |
| S04 | 因果账 | 欠恩仇约都记到期年 | 因果账（scenes.html?panel=ledger） | `mid` | `p20-s04-ledger-v0.4.0-1440x900.png`<br>651 KB | `p20-s04-ledger-v0.4.0-390x844.png`<br>195 KB | https://xiuxian1-a10.pages.dev/scenes.html?panel=ledger → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S05 | 回响 | 到期的账会自己找上门 | 到期回响 · 裴七（scenes.html?scene=map → 到期账抽卡） | `echo` | `p20-s05-echo-v0.4.0-1440x900.png`<br>852 KB | `p20-s05-echo-v0.4.0-390x844.png`<br>235 KB | https://xiuxian1-a10.pages.dev/scenes.html?scene=map → 写入演示存档 echo → 关闭目标/首小时提示 → 执行复拍脚本 prepare → 截图 |
| S06 | 命格三选 | 命格三选一，一长一短 | 命格三选一（scenes.html?panel=fate） | `fatefresh` | `p20-s06-fate-v0.4.0-1440x900.png`<br>682 KB | `p20-s06-fate-v0.4.0-390x844.png`<br>184 KB | https://xiuxian1-a10.pages.dev/scenes.html?panel=fate → 写入演示存档 fatefresh → 关闭目标/首小时提示 → 截图 |
| S07 | 斗法 | 试炼斗法，招式与气血压上 | 试炼斗法（scenes.html?scene=map → 斗法 UI） | `mid` | `p20-s07-duel-v0.4.0-1440x900.png`<br>410 KB | `p20-s07-duel-v0.4.0-390x844.png`<br>84 KB | https://xiuxian1-a10.pages.dev/scenes.html?scene=map → 写入演示存档 mid → 关闭目标/首小时提示 → 执行复拍脚本 prepare → 截图 |
| S08 | 丹道 | 丹道制符，开炉前先看火候 | 丹房 · 丹道（scenes.html?panel=alchemy） | `mid` | `p20-s08-craft-v0.4.0-1440x900.png`<br>454 KB | `p20-s08-craft-v0.4.0-390x844.png`<br>107 KB | https://xiuxian1-a10.pages.dev/scenes.html?panel=alchemy → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S09 | 云游 | 御剑云游，一张山水三段路 | 云游 · 御剑（yujian.html） | `mid` | `p20-s09-yujian-v0.4.0-1440x900.png`<br>1203 KB | `p20-s09-yujian-v0.4.0-390x844.png`<br>302 KB | https://xiuxian1-a10.pages.dev/yujian.html → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S10 | 后山 | 后山五景，入山寻物 | 后山秘境（shijing.html） | `mid` | `p20-s10-backhill-v0.4.0-1440x900.png`<br>1219 KB | `p20-s10-backhill-v0.4.0-390x844.png`<br>327 KB | https://xiuxian1-a10.pages.dev/shijing.html → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S11 | 结局 CG | 大限判词，从账本里长出来 | 结局 CG / 大限（scenes.html?scene=map → 大限） | `ending` | `p20-s11-ending-v0.4.0-1440x900.png`<br>661 KB | `p20-s11-ending-v0.4.0-390x844.png`<br>176 KB | https://xiuxian1-a10.pages.dev/scenes.html?scene=map → 写入演示存档 ending → 关闭目标/首小时提示 → 执行复拍脚本 prepare → 截图 |
| S12 | 图鉴 | 跨世图鉴，见过就不再丢 | 百册 · 跨世图鉴（scenes.html?panel=codex） | `mid` | `p20-s12-codex-v0.4.0-1440x900.png`<br>542 KB | `p20-s12-codex-v0.4.0-390x844.png`<br>145 KB | https://xiuxian1-a10.pages.dev/scenes.html?panel=codex → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S13 | 人物 | 人物命簿，谁在山上记着你 | 人物 · 命簿（scenes.html?panel=bio） | `mid` | `p20-s13-people-v0.4.0-1440x900.png`<br>629 KB | `p20-s13-people-v0.4.0-390x844.png`<br>181 KB | https://xiuxian1-a10.pages.dev/scenes.html?panel=bio → 写入演示存档 mid → 关闭目标/首小时提示 → 截图 |
| S14 | 渡劫三问 | 渡劫三问，问的是你自己 | 渡劫台 · 第一问（scenes.html?panel=tribulation） | `trib` | `p20-s14-trib-v0.4.0-1440x900.png`<br>681 KB | `p20-s14-trib-v0.4.0-390x844.png`<br>207 KB | https://xiuxian1-a10.pages.dev/scenes.html?panel=tribulation → 写入演示存档 trib → 关闭目标/首小时提示 → 截图 |

## 逐图校验（尺寸 / 哈希）

| 文件 | 尺寸 | 大小 | SHA-256 | console 错误 | 警告 |
|---|---|---|---|---|---|
| `p20-s01-title-v1.0.0-rc.1-1920x1080.png` | 1920×1080 | 1286902 B | `279805d7c9888c53…` | 0 | — |
| `p20-s01-title-v1.0.0-rc.1-390x844.png` | 390×844 | 280243 B | `052c47902d82a1ab…` | 0 | — |
| `p20-s02-map-v0.4.0-1440x900.png` | 1440×900 | 1265426 B | `3510a515a09ea535…` | 0 | — |
| `p20-s02-map-v0.4.0-390x844.png` | 390×844 | 281501 B | `3e98927c11315a17…` | 0 | — |
| `p20-s03-event-v0.4.0-1440x900.png` | 1440×900 | 707565 B | `5c31c6f7ddc709d1…` | 0 | prepare="lg_med_open" |
| `p20-s03-event-v0.4.0-390x844.png` | 390×844 | 195339 B | `61c6005124b4c925…` | 0 | prepare="lg_med_open" |
| `p20-s04-ledger-v0.4.0-1440x900.png` | 1440×900 | 667403 B | `9fdceca0ab230984…` | 0 | — |
| `p20-s04-ledger-v0.4.0-390x844.png` | 390×844 | 199900 B | `870fe1c6f68a82ab…` | 0 | — |
| `p20-s05-echo-v0.4.0-1440x900.png` | 1440×900 | 873321 B | `4f980c8377a42110…` | 0 | prepare={"id": "lg_night_due_1", "title": "裴七的一枚旧铜钱"} |
| `p20-s05-echo-v0.4.0-390x844.png` | 390×844 | 240803 B | `9fb21a6e45e45cbb…` | 0 | prepare={"id": "lg_night_due_1", "title": "裴七的一枚旧铜钱"} |
| `p20-s06-fate-v0.4.0-1440x900.png` | 1440×900 | 698639 B | `94cb4095b14926bf…` | 0 | — |
| `p20-s06-fate-v0.4.0-390x844.png` | 390×844 | 189292 B | `da429902a2a6288d…` | 0 | — |
| `p20-s07-duel-v0.4.0-1440x900.png` | 1440×900 | 420595 B | `dacdbac849b3acb0…` | 0 | prepare=true |
| `p20-s07-duel-v0.4.0-390x844.png` | 390×844 | 86134 B | `cb2d4d287aaee3bc…` | 0 | prepare=true |
| `p20-s08-craft-v0.4.0-1440x900.png` | 1440×900 | 464985 B | `2ab4b4864efa6dc6…` | 0 | — |
| `p20-s08-craft-v0.4.0-390x844.png` | 390×844 | 109719 B | `d846eb48ffdcb269…` | 0 | — |
| `p20-s09-yujian-v0.4.0-1440x900.png` | 1440×900 | 1232327 B | `5d840070aa9b785f…` | 0 | — |
| `p20-s09-yujian-v0.4.0-390x844.png` | 390×844 | 310203 B | `55c73d0d76bd9d35…` | 0 | — |
| `p20-s10-backhill-v0.4.0-1440x900.png` | 1440×900 | 1248711 B | `52a1c855d21cec9c…` | 0 | — |
| `p20-s10-backhill-v0.4.0-390x844.png` | 390×844 | 335508 B | `91941898a54e30da…` | 0 | — |
| `p20-s11-ending-v0.4.0-1440x900.png` | 1440×900 | 677589 B | `eb2cf346ba071d59…` | 0 | prepare=true |
| `p20-s11-ending-v0.4.0-390x844.png` | 390×844 | 181104 B | `7dd9ab2c7e96a8ce…` | 0 | prepare=true |
| `p20-s12-codex-v0.4.0-1440x900.png` | 1440×900 | 555668 B | `2339a8f253a2194c…` | 0 | — |
| `p20-s12-codex-v0.4.0-390x844.png` | 390×844 | 148512 B | `c6dfc5efd2ffcf4f…` | 0 | — |
| `p20-s13-people-v0.4.0-1440x900.png` | 1440×900 | 644396 B | `31edd1e09ca931c0…` | 0 | — |
| `p20-s13-people-v0.4.0-390x844.png` | 390×844 | 186316 B | `c5065074fa31447c…` | 0 | — |
| `p20-s14-trib-v0.4.0-1440x900.png` | 1440×900 | 697924 B | `a67fc1506a0e2e9b…` | 0 | — |
| `p20-s14-trib-v0.4.0-390x844.png` | 390×844 | 212353 B | `85937da22f1f465f…` | 0 | — |

## 复现方法（三步）

```bash
# 1) 生成合法演示存档（只读调用当前仓库 src/life.js / src/codex.js）
node docs/packaging/store-assets/tools/make-states.mjs /tmp/w612-states
# 2) 打开线上 v0.4.0 对应路径，写入对应演示存档，关闭目标/首小时提示
#    事件/回响/斗法/大限按 capture-live-shots.py 中 prepare 的生产页面 API 执行
# 3) 一键重拍或校验
python3 docs/packaging/store-assets/tools/capture-live-shots.py
node docs/packaging/store-assets/tools/check-store-assets.mjs
```

## 本次重拍说明与已知问题

- **S05 回响**：选择「裴七的一枚旧铜钱」第二幕回响。线上 0.4.0 事件卡 flex 布局会把只有立绘没有正文的陈执事账卡（`lg_lg_med_due_0`）的 `.ev-body` 压到 11px，立绘区不可见；裴七卡有正文 + 两选项，可完整展示。
- **S11 结局 CG**：线上 0.4.0 未部署 `assets/endings/*`，请求返回 HTML 回落；当前截图是真实线上大限页的落款占位图，**不是 CG 图**。补发 `assets/endings` 后需按同名重拍。
- **S12 图鉴**：滚到「旧册 · 十类 244 项 · 去重 190」段落，避开线上面板同时显示的「新玩法 73 项 / 317 / 263」，保证对外只露出 R-18-06 的 244 / 190 口径。
- **S01 标题**：2026-12-19 W7-V1 按本地 `1.0.0-rc.1` 构建重拍（1920×1080 / 390×844），空存档、页脚 `v1.0.0-rc.1 · 存档只留本机`，说明/设置均显示 `v1.0.0-rc.1`；原 W6-12 v0.4.0 S01 已替换。
- **390 无横向滚动**：抓拍脚本逐张检查 `document.documentElement.scrollWidth <= innerWidth`；28 张均为 0 console error。
- 画面仍保留 0.4.0 线上真实 UI（如舆图本世目标条、事件卡折叠渐隐）；未用 CSS/合成修改界面或数字。
