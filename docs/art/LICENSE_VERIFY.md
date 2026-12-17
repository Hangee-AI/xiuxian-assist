# LX-INT11 · 许可证逐项回源核验（LICENSE_VERIFY）

- 日期：2026-12-17
- 核验人：LX-INT11（集成 / 打包）
- 核验方式：用 `curl` 抓取来源页 HTML / 官方原文（非仅信 H-07 台账）；FMA 与 OpenGameArt / Poly Haven / ambientCG / Google Fonts raw 可直接抓取；Purple Planet 主站对 curl/WebFetch 有 AWS WAF，改用可读 WebFetch 读取其官方页面原文。抓取物只存放于临时目录，不随包分发；关键原文与 URL 记录如下。
- 结论摘要：**4 首 BGM 授权口径存疑，已从包内移除（只留台账）；字体、4 张贴图、1 条开箱音效均回源核实通过，保留在包内。**

---

## 1. 背景音乐 BGM（4 首）— 不通过，已移除出包

### 1.1 Free Music Archive 曲目页（H-07 台账声称的来源）

| 曲目 | 来源 URL | 页面抓取 | 页面原文许可字样 |
|---|---|---|---|
| Oriental Skies | https://freemusicarchive.org/music/geoff-harvey-purple-planet-music/eastern-horizons/oriental-skies/ | HTTP 200 / 44,990 B | `Geoff Harvey - Purple Planet Music ... is licensed under a Attribution 4.0 International License.`；`<a rel="license" ... href="https://creativecommons.org/licenses/by/4.0">` |
| The Rice Fields | https://freemusicarchive.org/music/geoff-harvey-purple-planet-music/eastern-horizons/the-rice-fields/ | HTTP 200 / 45,008 B | 同上：`Attribution 4.0 International License` / `creativecommons.org/licenses/by/4.0` |
| Far Eastern Scenic Ambience | https://freemusicarchive.org/music/geoff-harvey-purple-planet-music/eastern-horizons/far-eastern-scenic-ambience/ | HTTP 200 / 45,224 B | 同上：`Attribution 4.0 International License` / `creativecommons.org/licenses/by/4.0` |
| Chinese Dragon | https://freemusicarchive.org/music/geoff-harvey-purple-planet-music/eastern-horizons/chinese-dragon/ | HTTP 200 / 44,992 B | 同上：`Attribution 4.0 International License` / `creativecommons.org/licenses/by/4.0` |

- FMA 页面的 CC BY 4.0 **允许商用**（需署名、标注许可、说明改动）。

### 1.2 权利人自站 Purple Planet Music 的授权条款（关键冲突）

| 页面 | URL | 页面原文（关键句） |
|---|---|---|
| Licences | https://www.purple-planet.com/licences | `We offer two licences:` / `Standard $8` / `This is needed for the following: -To use our music to your game or app that you sell via any medium.` / `Broadcast $40` |
| Using Our Music | https://www.purple-planet.com/using-our-music | `Essentially, you are welcome to use our music without a licence for:` … `-A game whose distribution is limited to 5,000 or fewer digital copies.` / `We simply ask that you credit us somewhere in your project as follows: Music: www.purple-planet.com` |

- 自站条款含义：免费使用仅覆盖「数字分发 ≤5,000 份的游戏」等场景；**只要游戏是售卖的（"a game or app that you sell via any medium"），必须购买 Standard $8 授权**。这是「免费但商用需授权」。
- 与 FMA 曲目页的 CC BY 4.0 标注**互相冲突**（FMA 标可商用，权利人自站标售卖游戏需付费授权），授权口径说不清。

### 1.3 结论

- **是否可商用：不能确认可直接商用 / 权利人自站要求付费授权**。
- **处置：按任务要求立即把这 4 首从包内移除**——`public/assets/voice/bgm/bgm-1..4.mp3` 已删除，不进入 `dist/` 与 `lingxu-playable.zip`；`assets/CREDITS.md` 的 CC BY 4.0 署名段已删；`src/bgm.js` 恢复基线 `TRACKS = bgm-1..6`（文件均缺失，按既有逻辑回退到合成古琴，不影响功能）。
- 台账记录保留在 `docs/art/LICENSE_LEDGER_H07.md` §2（标为「LX-INT11 已移除出包，仅留记录」）。
- 被移除文件（仅台账留 sha256 记录）：
  - `bgm-1.mp3` 460,769 B `12abf0a521a3970c3389fb84470154394ae4b3a719b5e7276a7731ccf73ee82d`
  - `bgm-2.mp3` 460,770 B `f83f3f60fe2a332170695a4997e182a45b977d0574f378df4f3a0f66de33ed36`
  - `bgm-3.mp3` 460,782 B `34f14d0d08f033456c23c8520fb6c5b8a322ed007fcd240918417666bba4ef24`
  - `bgm-4.mp3` 460,769 B `97c3a1b87ade8cab5a3d1e53a9d96f1b1e80699a515a85dab9a392de58261753`

---

## 2. 字体 Noto Serif SC（子集 woff2 + OFL 文本）— 通过，保留

| 文件 | 来源 URL | 核验结果 |
|---|---|---|
| `public/assets/fonts/NotoSerifSC-subset.woff2` 1,497,964 B | 上游 Google Fonts 官方仓库 `google/fonts` 的 `ofl/notoserifsc/NotoSerifSC[wght].ttf`：`https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf`（目录 `https://github.com/google/fonts/tree/main/ofl/notoserifsc`） | 本次重新下载上游 TTF：HTTP 200 / 25,125,512 B，sha256 `050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9`，与 H-07 台账记录的上游 hash **完全一致**；包内子集 woff2 sha256 `6f4494c4f9677e8a1ce4370ab0f350be530b33071314b99d56fc1ed8ae6e8761` 与 H-07 交付清单一致 |
| `public/assets/fonts/LICENSE-NotoSerifSC.txt` 4,350 B / 94 行 | `https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/OFL.txt` | 本次抓取 OFL 原文 sha256 `5e0da210fb04058a8c0087985d2d456b931c2579811a49655721d3cf0c36b6d6`，与包内文件 **逐字节一致**（`cmp` exit 0）；第 10 行 `SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007`，OFL 1.1 全文在包内 |

- 页面原文许可字样（OFL.txt）：`Copyright 2012 Google Inc. All Rights Reserved.` / `This Font Software is licensed under the SIL Open Font License, Version 1.1.` / `SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007`。
- 子集文件自检：fontTools 4.69.1 解析通过（23 张表），`fvar` 保留 `wght` 200–900 可变轴，name 表保留 OFL 声明。
- **是否可商用：是**（SIL OFL 1.1 允许商用、修改、再分发；保留版权与许可全文即可；OFL 文本无 Reserved Font Name 条款）。
- **结论：通过。** 来源为 Google Fonts 官方仓库，OFL 1.1 全文随包，许可与版权声明保留。

---

## 3. 贴图（4 张 CC0）— 通过，保留

| 文件 | 来源 URL | 页面原文许可字样 | 是否可商用 | 结论 |
|---|---|---|---|---|
| `public/assets/textures/stone.jpg`（Poly Haven `monastery_stone_floor`） | https://polyhaven.com/a/monastery_stone_floor | 页面 JSON-LD：`"license":"https://creativecommons.org/publicdomain/zero/1.0/"`、`"copyrightNotice":"CC0 1.0 Universal - public domain dedication, no attribution required"`、`"creditText":"Amal Kumar"`；许可页 https://polyhaven.com/license：`You can use our assets for any purpose, including commercial work.` / `You do not need to give credit or attribution when using them (although it is appreciated).` | 是 | 通过 |
| `public/assets/textures/wood.jpg`（Poly Haven `dark_wood`） | https://polyhaven.com/a/dark_wood | 同上：`license` 指向 `creativecommons.org/publicdomain/zero/1.0/`；`CC0 1.0 Universal - public domain dedication, no attribution required`；`"creditText":"Dario Barresi, Dimitrios Savva, Rico Cilliers"` | 是 | 通过 |
| `public/assets/textures/cloud.jpg`（Poly Haven `kloofendal_48d_partly_cloudy_puresky` 云区裁切） | https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky | 同上：`license` = CC0 1.0；`CC0 1.0 Universal - public domain dedication, no attribution required`；`"creditText":"Greg Zaal, Jarod Guest"` | 是 | 通过 |
| `public/assets/textures/paper.jpg`（ambientCG `Paper001`） | https://ambientcg.com/view?id=Paper001 | 页面原文：`Yes. All assets are released under the Creative Commons CC0 license, making them free to use without attribution - even in commercial circumstances.`；许可页 https://docs.ambientcg.com/license：`Creative Commons CC0 1.0 Universal License` / `You can copy, modify, distribute and perform the assets, even for commercial purposes, all without asking permission.` | 是 | 通过 |

- 包内 4 张贴图 sha256（`c7b816c8…` / `149af004…` / `513903a8…` / `2d408f87…`）与 H-07 交付清单一致。
- **结论：4 张全部 CC0 1.0，来源页原文可核实允许商用，保留。**

---

## 4. 音效 `chest_open.mp3`（OpenGameArt CC0）— 通过，保留

| 项 | 值 |
|---|---|
| 交付文件 | `public/assets/voice/sfx/chest_open.mp3` 31,077 B，sha256 `baa1d592417834d8c986ffd85cda7d694ffb11bab8c133c5ca123fc93ddc705a` |
| 来源 URL | https://opengameart.org/content/open-chest-sfx |
| 页面原文许可字样 | `Author: Oiboo`；`License(s):` 字段为 `CC0` 图标，链接 `http://creativecommons.org/publicdomain/zero/1.0/`（`<a href='http://creativecommons.org/publicdomain/zero/1.0/' ...><div class='license-name'>CC0</div></a>`） |
| 原文件复核 | `https://opengameart.org/sites/default/files/open%20chest_0.wav` 本次重新下载：HTTP 200 / 445,688 B，sha256 `8dd9b56a66ee38fdf4be52ce1491032430ac3b7c4ea6bc170b0937df45827dba`，与 H-07 台账一致 |
| 是否可商用 | 是（CC0 1.0 公共领域贡献，允许商用、修改、再分发，无署名要求） |
| 结论 | **通过**，保留在包内（接入后山宝匣开箱 `sfx('chest', true)`，缺文件时退回合成兜底） |

---

## 5. 最终随包素材处置清单

| 素材 | 数量 / 体积 | 核验结论 | 是否随包 |
|---|---|---|---|
| BGM `bgm-1..4.mp3` | 4 / 1,843,090 B | **授权口径冲突（FMA CC BY 4.0 vs Purple Planet 自站售卖游戏需 $8 授权）** | **否，已移除**（仅留台账） |
| Noto Serif SC 子集 woff2 + OFL 文本 | 2 / 1,502,314 B | OFL 1.1，Google Fonts 官方源可核实 | 是 |
| 开箱音效 `chest_open.mp3` | 1 / 31,077 B | CC0 1.0，OGA 页面可核实 | 是 |
| 贴图 `stone/wood/paper/cloud.jpg` | 4 / 378,334 B | CC0 1.0，Poly Haven / ambientCG 页面可核实 | 是 |
| **有效进包新增素材合计** | **7 个文件 / 1,911,725 B（1.82 MiB）** | — | — |
