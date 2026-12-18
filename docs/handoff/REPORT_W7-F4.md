# REPORT W7-F4 · 结局分享卡

> 2026-12-18 · W7-F4（P0，F 传播轨）· 基线 `lingxu/integration@2d1fa4f` · 交付分支 `deliver/W7-F4`
> 已 `git fetch origin main` 读 `main@b348172` 的 F4 卡面与 `RULINGS_2026-12-18`（含 R-18-08）。
> 范围：只做 F4 分享卡（Canvas 绘制 + 结局页/标题页入口 + 下载/复制文案 + 证据）；未触碰 F1/F2、B1/B2 素材；未改路由与存档 key；未改 `main`/`lingxu/integration`；未 force；未跑 `build-*` / `vite` / `release-check` / `publish.sh`。

---

## 0. 结论

- **分享卡完成**：`src/share-card.js`（Canvas 2D 三套版式 + 弹窗）与 `src/share-card-model.js`（只读白名单字段）已接入 **结局/大限页**、**门后·出** 与 **标题页**。
- **3 套版式 × 3 个真实存档样本 × 3 档尺寸 = 27 张 PNG** 已导出：`docs/review/w7/F4/cards/`；其中按要求覆盖 **1080×1440** 与 **1080×1920** 两档，并保留卡面写的 **1080×1350** 档。逐张 sha256/字节见 §3 与 `manifest.json` / `SHA256SUMS.txt`。
- **3 个真实存档样本**（碑 / 雷 / 传）不是手写 JSON：由 `deliver/W7-F4/gen-samples.mjs` 跑真实 `life.js` / `craft.js` / `codex.js` / `spirit.js` 抽卡、结算、渡劫、大限生成，并用游戏自己的 `exportSaveText()` 封成 `lingxu.save.bundle`；含真实 `lingxu.codex.v1` 侧键（第 3 / 7 / 12 世）。
- **8 张界面截图**：3 个结局的结局页 + 分享卡弹窗各 1 张（6 张），标题页入口按钮与标题页弹窗各 1 张（2 张）；见 `docs/review/w7/F4/screenshots/`。
- **信息边界说明**：`docs/packaging/W7-F4-share-card.md` 写明分享卡出现界面、触发方式、字段白名单、**只在本机生成、不外传**；弹窗内也固定显示「只在本机生成，不上传任何存档或个人信息。」
- 自检：`python3 deliver/W7-F4/verify_f4.py` → **PASS 271 / 271**；`node scripts/test-save.mjs` → **15 PASS / 0 FAIL**；`node --check` 4 个改动 JS 通过。

---

## 1. 基线、边界与交付物

- 基线：`lingxu/integration@2d1fa4f`；`git fetch origin main` 后读 `DISPATCH_W7_BRILLIANT.md` F4 卡面与 `RULINGS_2026-12-18`（含 R-18-08）。
- 卡面 F4：Canvas 1080×1350 PNG（第 N 世/命格/结局/一句判词/山门剪影）；结局页+标题页入口；下载/复制文案；3 结局测试截图。
- 本任务追加验收：一生一图，关键数字含 **年龄、境界、结局、因果账笔数、最难忘的一张卡**；文案不堆排比与总结句；至少 3 版式 × 3 真实存档样本，导出 **1080×1440** 与 **1080×1920** 两档并逐张给 sha256/体积。
- 边界：未改 `src/save-keys.js`、路由、既有 `localStorage` key；未新增外部图片/字体（山门剪影用 Canvas 路径画，字体复用已入库 `NotoSerifSC-subset.woff2`）；未跑构建/发布脚本；未 push `integration`/`main`。

交付目录：

| 路径 | 内容 |
|---|---|
| `src/share-card.js` | 新增：三套版式 Canvas 绘制、分享文案、弹窗 UI、下载/复制、样式注入 |
| `src/share-card-model.js` | 新增：从存档抽取分享卡白名单字段（第 N 世/享年/境界/命格/结局/判词/因果账笔数/最难忘卡） |
| `src/scenes.js` | 改：结局/大限页与门后·出增加「生成分享卡」按钮及弹窗调用（24–25、8065/8073、8337/8345 行） |
| `src/main.js` | 改：标题页「分享卡」入口，按需动态加载模型/Canvas（347–374、976 行） |
| `index.html` | 改：次级菜单新增「分享卡」按钮（296 行） |
| `docs/packaging/W7-F4-share-card.md` | 新增：界面、触发、字段边界、本机生成/不外传说明 |
| `docs/review/w7/F4/` | 证据：3 样本 + 27 卡 + 8 截图 + `contact-sheet-1440.png` + `manifest.json` + `SHA256SUMS.txt` |
| `deliver/W7-F4/` | `gen-samples.mjs`、`export-cards.py`、`verify_f4.py`、`export-harness.html`、`result.json` |
| `docs/handoff/REPORT_W7-F4.md` | 本报告 |

---

## 2. 3 个真实存档样本

由 `node deliver/W7-F4/gen-samples.mjs` 生成；`seed` 固定可复跑；每份都用 `exportSaveText()` 封装（`format=lingxu.save.bundle`，`exportVersion=2`），`sidecars` 带 `lingxu.codex.v1`，因此「第 N 世」来自真实百册 seed 计数。样本文件在 `docs/review/w7/F4/samples/`。

| 样本 | 文件 | 第 N 世 | 享年 | 境界 | 命格 | 结局 | 因果账（总/清/挂/散） | 最难忘的一张卡 | 字节 | sha256 |
|---|---|---|---:|---|---|---|---|---|---:|---|
| sample-01 | `sample-01-stele.json` | 第 3 世 | 440 岁 | 元婴 | 剑骨 | 结局「碑」 | 36（清 31 / 挂 0 / 散 5） | 《紫绶的差事》 | 81367 | `ade214d93f351a4311f5b785ce3dcb1cb032ee5407d1bc63c08aeb8342c496dc` |
| sample-02 | `sample-02-thunder.json` | 第 7 世 | 325 岁 | 金丹 | 福缘深厚 | 结局「雷」 | 28（清 20 / 挂 2 / 散 6） | 《紫绶》 | 80116 | `73d33303ae1ff7a4020e8ecd4b81323d609a4c31593469cc704f9306cf6b7174` |
| sample-03 | `sample-03-heir.json` | 第 12 世 | 88 岁 | 练气 | 情种 | 结局「传」 | 20（清 18 / 挂 0 / 散 2） | 《名册上那行》 | 79853 | `f978a21c75c8ed9fd09d73939b987815436cf9f5b7f19d3184d757011c474055` |

---

## 3. 导出卡片（3 版式 × 3 样本 × 3 档尺寸 = 27 张 PNG）

- 版式：`stele` 碑帖（居中题字 + 结局印 + 四格数字 + 山门剪影）、`ledger` 命簿（账页行式）、`gate` 山门（大字年龄 + 山门剪影）。
- 尺寸：`1080×1440`（3:4）、`1080×1920`（9:16）、`1080×1350`（4:5，派单卡面默认档）。
- 全部由真实 `src/share-card.js` 的 `renderShareCardCanvas()` 在浏览器 Canvas 2D 导出；逐张校验 PNG 魔数、尺寸、字节、sha256。

| 样本 | 版式 | 尺寸 | 文件（`docs/review/w7/F4/`） | 字节 | sha256 |
|---|---|---|---|---|---:|---|
| sample-01 | stele | 1080×1440 | `cards/sample-01-stele-1080x1440.png` | 1607773 | `4b024143307d5fc9746acf32876032cc3a5adf9ace4cb1e351949bf1044d255b` |
| sample-01 | stele | 1080×1920 | `cards/sample-01-stele-1080x1920.png` | 1892879 | `bf072f5e796d4083358c4a36188a901b8a723d513fb81a2adb0d8d0eb3a7d0dc` |
| sample-01 | stele | 1080×1350 | `cards/sample-01-stele-1080x1350.png` | 1561775 | `583b9676d3e8d0236adfd7f05e0ce4ca7b32b5cf93fc9f2dabc97fe14e1b4ab0` |
| sample-01 | ledger | 1080×1440 | `cards/sample-01-ledger-1080x1440.png` | 1502896 | `560c38a30c77290800d9dfe5ffaec95292edb0deeb7ba24a7a26138c97508fe4` |
| sample-01 | ledger | 1080×1920 | `cards/sample-01-ledger-1080x1920.png` | 1731761 | `804ec690bf0b6ae2edeb4333d8ffa1644b777b1fff44885656f59da3121131c6` |
| sample-01 | ledger | 1080×1350 | `cards/sample-01-ledger-1080x1350.png` | 1457719 | `8685da59c9729d805f9bab3188e2601f0eabc437018e547806e57fa4339f9371` |
| sample-01 | gate | 1080×1440 | `cards/sample-01-gate-1080x1440.png` | 1744889 | `afb902f92b7d09652b8b7bbfaa6ea41a508e3cd5b3c31f30c69c2a2595f18ed9` |
| sample-01 | gate | 1080×1920 | `cards/sample-01-gate-1080x1920.png` | 2046226 | `f638c12b2169db7cf2232d3935da8c4a26fc3ef7a9f5dee24a61b0f48ef4b6eb` |
| sample-01 | gate | 1080×1350 | `cards/sample-01-gate-1080x1350.png` | 1679144 | `3b91015c8afbe01ddcda28762adc4cb4755a005f4ae346487446239105a2c874` |
| sample-02 | stele | 1080×1440 | `cards/sample-02-stele-1080x1440.png` | 1610233 | `17fccb954110cd83ea954ef749747452ee8a71fb744588bd701e2dcd329e709a` |
| sample-02 | stele | 1080×1920 | `cards/sample-02-stele-1080x1920.png` | 1896222 | `789a09792e69ba9d93633ead8bb5d49f15d7155101491383dc5c995c692396b6` |
| sample-02 | stele | 1080×1350 | `cards/sample-02-stele-1080x1350.png` | 1563795 | `aec31bf63f5cd92b7bdfc19ad502e4c1872d436a2e75070bbed29750afde6de8` |
| sample-02 | ledger | 1080×1440 | `cards/sample-02-ledger-1080x1440.png` | 1505749 | `d719462833ddcb8c42de39ea7b6f9dcb8385df4b899b621e89de80db67f8e653` |
| sample-02 | ledger | 1080×1920 | `cards/sample-02-ledger-1080x1920.png` | 1734140 | `eb66e329a9697a0efa917c4eabb787698e177a2492294810122a0487a1a6e4b6` |
| sample-02 | ledger | 1080×1350 | `cards/sample-02-ledger-1080x1350.png` | 1461054 | `8d582ec5a4088792e94004b02d0c0d8a89eb01c670d45a0691234426c5026a0f` |
| sample-02 | gate | 1080×1440 | `cards/sample-02-gate-1080x1440.png` | 1750605 | `f426c73101393dc832f30db7f598fe243971f8d2bc6697d3eaf60c5d1e5e0b4c` |
| sample-02 | gate | 1080×1920 | `cards/sample-02-gate-1080x1920.png` | 2053315 | `b407c99049f8cc8cf31cebc5100e505fcd6ee6976b360ec5ffcfa04ba1891594` |
| sample-02 | gate | 1080×1350 | `cards/sample-02-gate-1080x1350.png` | 1685123 | `fc7f6dc805f53653c614338c088eeb1052ab1832aaedacd80e70b5e8e2fb142a` |
| sample-03 | stele | 1080×1440 | `cards/sample-03-stele-1080x1440.png` | 1614405 | `b3039955b0d977a05ea05f7a9590cd61f9f04beb5cd33ecb3cc55dd29712bb37` |
| sample-03 | stele | 1080×1920 | `cards/sample-03-stele-1080x1920.png` | 1901580 | `2b0c750cf40446d95128abb625a1adbb2c5a27ff59031e62ea986ef2649295dc` |
| sample-03 | stele | 1080×1350 | `cards/sample-03-stele-1080x1350.png` | 1568222 | `bb10f43b2599af3abeea89d272ac61f52580cca8438f68a8b47612c0a94cf91b` |
| sample-03 | ledger | 1080×1440 | `cards/sample-03-ledger-1080x1440.png` | 1508375 | `724cfef04a689163d894717cf49fe2f46430f647b07eb9d16b24d2ca534db4bc` |
| sample-03 | ledger | 1080×1920 | `cards/sample-03-ledger-1080x1920.png` | 1737844 | `b4055e4d9852462a4e67c10b140820a10a0deca1cba90b751a04a70fe2f8d85d` |
| sample-03 | ledger | 1080×1350 | `cards/sample-03-ledger-1080x1350.png` | 1464009 | `996af01c6281f9e0ff52dade039f9b5947899b627179c6496234ed1c4e9f9420` |
| sample-03 | gate | 1080×1440 | `cards/sample-03-gate-1080x1440.png` | 1752348 | `4793647c2ff6f12da79c8f18bba3c83f4fe9227b4a3d92ab3e15fe4ab32e2389` |
| sample-03 | gate | 1080×1920 | `cards/sample-03-gate-1080x1920.png` | 2055787 | `30109034b27bd11fac3a46eb3d906f53394bf5fb85bdf0938a7c4ad395efd063` |
| sample-03 | gate | 1080×1350 | `cards/sample-03-gate-1080x1350.png` | 1687534 | `a2e65905b99e79c75ca5af85ad4a4ad204c14f3f919ca489c981a9e4d0a1529d` |

- 3×3 联系表：`docs/review/w7/F4/contact-sheet-1440.png`（1080×1440，1040387 B，`5e2229f747a6cf309eff81457feb46d38ffdc6edaa0baaa7932c6a6827645d02`）。
- 机器可读清单：`docs/review/w7/F4/manifest.json`；逐行 sha256/字节：`docs/review/w7/F4/SHA256SUMS.txt`。

---

## 4. 改动文件与行号

| 文件 | 行号 | 改动 |
|---|---|---|
| `src/share-card.js` | 12–26 | 导出字体、尺寸（1440/1920/1350）、三版式、边界说明常量 |
| `src/share-card.js` | 67–83 | `shareCopyText()`：只列事实行，不写排比/总结句 |
| `src/share-card.js` | 228–365 | `drawGateSilhouette()`：纯 Canvas 路径画远山/云带/云阶/三间牌坊/两盏灯 |
| `src/share-card.js` | 411–735 | `drawStele` / `drawLedger` / `drawGateLayout` 三套版式（按 1080 宽、H=1350/1440/1920 自适应） |
| `src/share-card.js` | 737–767 | `drawShareCard()` / `renderShareCardCanvas()` |
| `src/share-card.js` | 769–969 | 弹窗样式、`openShareCardDialog()`：版式/尺寸切换、下载 PNG、复制文案、Esc/遮罩关闭、边界说明 |
| `src/share-card-model.js` | 21–106 | `isEndedLife()`、`pickEnding()`、`pickMemorable()`、`ledgerCounts()`、`buildShareCardModel()`；只读白名单字段 |
| `src/scenes.js` | 24–25 | 引入 `buildShareCardModel` / `openShareCardDialog` |
| `src/scenes.js` | 8065、8073–8076 | 门后·出页面增加「生成分享卡」按钮并打开弹窗 |
| `src/scenes.js` | 8337、8345–8350 | 结局/大限页增加「生成分享卡」按钮；非十二结局大限用页面既有标题/正文兜底 |
| `src/main.js` | 347–374、976 | 标题页「分享卡」入口；只在当前命簿已收场时生成，模型/Canvas 动态 import |
| `index.html` | 296 | 标题页次级菜单新增「分享卡」按钮 |
| `docs/packaging/W7-F4-share-card.md` | 全文 | 界面/触发/字段白名单/本机生成与不外传说明 |
| `deliver/W7-F4/gen-samples.mjs` | 全文 | 真实存档样本生成器（可复跑） |
| `deliver/W7-F4/export-cards.py` | 全文 | Canvas 导出 27 张卡 + 8 张 UI 截图 + manifest/SHA256SUMS/联系表 |
| `deliver/W7-F4/verify_f4.py` | 全文 | 交付自检（样本/卡片/截图/源码/边界） |
| `deliver/W7-F4/export-harness.html` | 全文 | 导出用本地页面，加载真实 `src/share-card*.js` |

未改：`src/save-keys.js`、既有路由、既有存档 key、`public/assets/art/w7/**`（B1）、B2 插画、F1/F2 产物。

---

## 5. 分享卡在哪、怎么触发、是否含个人信息

详见 `docs/packaging/W7-F4-share-card.md`，摘要：

- **结局/大限页**（`showDeath`）与 **门后·出**（`showDeparture`）：底部「生成分享卡」按钮 → 弹窗。
- **标题页**（`index.html` 次级菜单「分享卡」）：当前本机命簿已收场时打开弹窗；未收场时提示到结局页生成。
- 弹窗：3 版式 / 3 尺寸切换；「下载 PNG」本地 `Blob` 下载；「复制文案」本机剪贴板；`Esc`/遮罩/× 关闭。
- **含什么**：第 N 世、享年、境界、命格、结局、一句判词、因果账笔数、最难忘的一张卡（卡名/当时选项/年份）、山门剪影。
- **不含什么**：玩家姓名、性别、灵根明细、人物关系、存档原文、seed、时间戳、账号、设备、IP、联系方式；无任何网络请求。
- **只在本机生成、不外传**：Canvas 本地绘制，不写 localStorage/sessionStorage/Cookie；弹窗固定显示「只在本机生成，不上传任何存档或个人信息。」

---

## 6. 复跑命令与结果

```bash
node deliver/W7-F4/gen-samples.mjs
python3 deliver/W7-F4/export-cards.py
python3 deliver/W7-F4/verify_f4.py
node --check src/share-card.js && node --check src/share-card-model.js && node --check src/scenes.js && node --check src/main.js
node scripts/test-save.mjs
```

实测输出（摘要）：

```text
OK sample-01-stele.json: 第3世 440岁 元婴 命格=剑骨 结局=碑 账=36 卡=紫绶的差事 bytes=81367
OK sample-02-thunder.json: 第7世 325岁 金丹 命格=福缘深厚 结局=雷 账=28 卡=紫绶 bytes=80116
OK sample-03-heir.json: 第12世 88岁 练气 命格=情种 结局=传 账=20 卡=名册上那行 bytes=79853
cards sample-01: 9 png
cards sample-02: 9 png
cards sample-03: 9 png
screenshots sample-01: ending-sample-01-stele.png, ending-sample-01-stele-share-modal.png
screenshots sample-02: ending-sample-02-thunder.png, ending-sample-02-thunder-share-modal.png
screenshots sample-03: ending-sample-03-heir.png, ending-sample-03-heir-share-modal.png
screenshot title-share-entry.png
manifest written: 27 cards, 8 screenshots
PASS 271 / 271 checks
===== 15 PASS / 0 FAIL =====
```

UI 实测（`manifest.json` `uiChecks`）：三份样本弹窗初始尺寸 `1080×1440`，切到 `1080×1920` 后 canvas 尺寸同步；下载文件名如 `灵墟-分享卡-第3世-碑-1080x1920.png`；复制文案状态「分享文案已复制。」；`pageErrors` 均为 `[]`。

---

## 7. 证据清单（`docs/review/w7/F4/`）

- `samples/`：3 个真实存档 bundle + `index.json`。
- `cards/`：27 张 PNG（见 §3）。
- `screenshots/`：8 张 1440×900 截图：

| 文件 | 尺寸 | 字节 | sha256 |
|---|---|---:|---|
| `screenshots/ending-sample-01-stele.png` | 1440×900 | 648561 | `fe6a3683aed74cda92ab130a22829d52a59b5e2e6b67e202960ee099c20e75f5` |
| `screenshots/ending-sample-01-stele-share-modal.png` | 1440×900 | 385167 | `19d6ce7658c5469e586810aac2a11b366e0cd731ce808132c5a8233d44e4827b` |
| `screenshots/ending-sample-02-thunder.png` | 1440×900 | 677778 | `24a18bc128c7888fd009b48892e4b806507e90d7eb1a761dffecd19820d8de34` |
| `screenshots/ending-sample-02-thunder-share-modal.png` | 1440×900 | 384720 | `3d91c17f5a503d8f64cf302afebd836f16cf4a79f5bf5de651529486b2ffba4d` |
| `screenshots/ending-sample-03-heir.png` | 1440×900 | 646215 | `7c891353da34598a0356b2e239cdf5bdc54cd102a8e872101d46a42b0c1b210f` |
| `screenshots/ending-sample-03-heir-share-modal.png` | 1440×900 | 387214 | `e0d402bc58837c6bdabc416afd69218d32acf333edae0f069faf13ae8748ddd7` |
| `screenshots/title-share-entry-button.png` | 1440×900 | 1009585 | `996c1964646f10c61774f1aa4f2b444c8e832616855fe3b6aaa84d0f5a523db2` |
| `screenshots/title-share-entry.png` | 1440×900 | 400356 | `390c8fd9ba9ffbcb134e029b67003a8bc178024987d7afc1684b2a2ff8264a09` |

- `contact-sheet-1440.png`：三版式 × 三样本联系表。
- `manifest.json`：卡片/截图/样本模型/UI 检查/联系表机器可读清单。
- `SHA256SUMS.txt`：逐张 sha256 + 字节 + 尺寸 + 路径。

---

## 8. 已知限制 / 待 lead 定

1. **字数口径冲突（待 lead 定）**：本卡任务要求数字口径只用 **R-18-06**（事件 687 / 心事 265 / 人物 44 / 开篇 42+46 / 图鉴 244 去重 190 / 324,488 字），报告与说明按此记录；但 `RULINGS_2026-12-18` 的 **R-18-08** 已将字数更新为 **322,508 字**（对外约 32 万字）。分享卡画面本身不展示任何内容量数字，故不产生对外错数；若后续 F2/商店页引用字数，请 lead 定统一口径。
2. **「最难忘的一张卡」是确定性规则**：取这一世 `choices` 里带 `key` 的关键卡（主线/章节/一次性）最后一张；没有则取最后一张有标题的卡。不是玩家手动挑的；若产品希望玩家自选，可后续加交互，但不改存档 key。
3. **标题页入口只在当前命簿已收场时生成**：重入轮回后主档被清空，标题页「分享卡」会提示「此簿尚白」；如需跨世回看，得从百册/遗泽另做入口（不在本卡范围）。
4. **非十二结局大限的兜底**：`未竟` / `身死` 等没有十二结局 key 时，结局页用页面已有标题/正文兜底生成，不冒充十二结局；分享卡文案不虚构判词。
5. **截图注入说明**：3 个样本在模拟里已结算大限；因页面启动时本世目标奖励会补寿元，截图脚本只对注入副本标记五幕目标已结算并把 `life.span` 压到当前年龄（卡片不展示寿元上限，展示的第 N 世/享年/境界/命格/结局/判词/因果账/最难忘卡与样本一致）。卡片导出（27 张）直接用未改动的样本模型。
6. **未跑构建/发布**：按边界未跑 `build-*` / `vite` / `release-check` / `publish.sh`；截图使用本地静态服务器直跑源码模块（`scenes.html` 入口指向 `/src/scenes.js`、`index.html` 临时挂 `src/style.css`），未改仓库路由。
7. **未新增素材**：山门剪影为 Canvas 矢量路径，字体复用已入库 NotoSerifSC；不涉及新授权登记。

---

## 9. 门禁/回归影响

- 未改路由与存档 key；`node scripts/test-save.mjs` 15/15 PASS。
- 未改 `src/life.js` 判定/数值；分享卡模型只读既有字段。
- 新增按钮在结局页/门后·出底部，沿用既有 `.btn` 样式；标题页按钮沿用 `.title-secondary` 按钮样式。
- 弹窗样式由 `share-card.js` 运行时注入 `<style id="lx-share-card-style">`，不影响既有页面首屏样式；标题页动态 import 不增加首屏数据包。
- 未改 F1/F2/B1/B2 产物；未 push `integration`/`main`；未 force。


---

## 10. 推送回执

- 交付分支：`deliver/W7-F4`（基于 `lingxu/integration@2d1fa4f`）
- 提交：`cca8e6539047c3f736ba7caf7c647a87bcd8066d`（`feat(W7-F4): 结局分享卡 — 3 版式 × 3 真实存档 × 3 尺寸 + 结局/标题页入口`）
- 远端核对：`git ls-remote origin refs/heads/deliver/W7-F4` → `cca8e6539047c3f736ba7caf7c647a87bcd8066d`（一致；未 push `integration`/`main`，未 force）
