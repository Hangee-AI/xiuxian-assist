# REPORT W8-A2 · 游戏内制作名单 + AI 声明

结论：PASS
分支：`deliver/W8-A2`（从 `deliver/W8-B5@803e77c` 拉出）
日期：2026-12-19

## 1. 交付内容

- 游戏内「制作名单」面板（`src/main.js` `openCredits`）更新：
  - 制作分工：内容 / 程序 / 美术 / 音频 / 测试（内容数字按 R-19-01：755 事件 / 约 38.6 万字 / 开篇 68 / 回响链 72 / 人物 44 / 单世 129 卡）；
  - AI 辅助美术声明：「AI 辅助美术（AI 生成 + 人工筛选修整）」，并写明游戏运行时不调用任何 AI 模型；
  - 程序化音效：主题曲《入墟》与场景配乐、程序化音效（WebAudio 合成）、无真人配音 / 无声音克隆；
  - 字体与第三方许可：Noto Serif SC（SIL OFL 1.1）、three.js（MIT）、pixelfx（MIT）、Vite / esbuild（MIT，仅构建期）；
  - 致谢：「每一个入墟的人」+ 宣传语；保留「第三方素材与字体授权 / 用户协议 / 隐私政策」站内按钮（无外链、无 404）。
- 「说明」面板（`openAbout`）新增「制作名单」行与直达按钮，文字同步 AI 声明与分工说明。
- `index.html` 新增无脚本时可见的 `<noscript>` 制作名单 / AI 声明摘要（并加 W8-A2 标注段）。
- 新增 `docs/packaging/CREDITS.md`，与游戏内文案同步，含 R-19-01 口径、AI 声明、程序化音频、第三方许可与致谢。
- 未出现「全手绘」「零 AI」表述。

## 2. 改动文件 / 热文件标注

| 文件 | 是否热文件 | 说明 |
|---|---|---|
| `index.html` | 是（碰了） | 顶部 W8-A2 标注段；新增 `<noscript>` 制作名单/AI 声明摘要（L414–425 起） |
| `src/main.js` | 否 | 顶部 W8-A2 标注段；`openAbout` 增制作名单行+入口（约 L711–721）；`openCredits` 重写（约 L733–781） |
| `src/style.css` | 否 | 新增 `.cr-sec` 分组标题；`.cr-rows` 标签不挤压 + 480px 以下纵排 |
| `docs/packaging/CREDITS.md` | 否 | 新增，CREDITS 文档同步 |
| `docs/review/w8/A2/probe.mjs` | 否 | 无头 Chrome CDP 验收探针 |
| `docs/review/w8/A2/credits-1440.png` / `credits-1440-bottom.png` | 否 | 1440×900 截图（顶 / 底） |
| `docs/review/w8/A2/credits-390.png` / `credits-390-bottom.png` | 否 | 390×844 截图（顶 / 底） |
| `docs/review/w8/A2/probe.json` / `links.txt` | 否 | 探针原始结果与 CREDITS 链接检查 |
| `docs/handoff/REPORT_W8-A2.md` | 否 | 本报告 |

说明：卡片写「`index.html` 制作名单/说明面板更新」，实际面板正文由 `src/main.js` 的 `openCredits/openAbout` 注入，故正文改在 `src/main.js`，`index.html` 同步补 `<noscript>` 摘要；未改路由、存档 key。

## 3. 验收逐条

| 验收项 | 结果 | 证据 |
|---|---|---|
| 1440×900 截图 | PASS | `credits-1440.png`（397,634 B）、`credits-1440-bottom.png`（425,106 B） |
| 390×844 截图 | PASS | `credits-390.png`（95,956 B）、`credits-390-bottom.png`（106,106 B） |
| 制作分工（内容/程序/美术/音频/测试） | PASS | 探针 `hasSections=true roles=true`，三个小节「制作分工 / AI 与素材声明 / 致谢」齐全 |
| AI 辅助美术声明 =「AI 生成 + 人工筛选修整」 | PASS | 探针断言文案含该句与「不调用任何 AI 模型」；全库无「全手绘 / 零 AI」 |
| 程序化音效 | PASS | 探针断言含「程序化音效」「无真人配音」「无声音克隆」 |
| 字体与第三方许可 | PASS | 探针断言含 Noto Serif SC / three.js / pixelfx / MIT |
| 致谢 | PASS | 含「每一个入墟的人」与宣传语 |
| 文字与 R-19-03 一致 | PASS | 只写「AI 辅助美术（AI 生成 + 人工筛选修整）+ 程序化音效 + 原创文本」 |
| credits 无 404 链接 | PASS | 游戏内 credits 面板 `a[href]=0`（仅站内按钮）；`docs/packaging/CREDITS.md` 6 个本地链接全部存在、3 个外链 HTTP 200（`links.txt`） |
| 说明面板同步 | PASS | 探针：`hasCredits=true`，点击 `#about-credits` 跳到「制作名单」面板 |
| 两视口无横向溢出 / JS 无报错 / 无 4xx | PASS | 探针两视口均 PASS |

探针输出（`docs/review/w8/A2/probe.json`）：

```text
PASS 1440 制作名单面板打开 · 制作名单
PASS 1440 制作分工五类齐全 · sections=true roles=true
PASS 1440 AI 声明 = AI 生成 + 人工筛选修整
PASS 1440 程序化音效与无真人配音
PASS 1440 字体与第三方许可
PASS 1440 致谢
PASS 1440 无「全手绘 / 零 AI」
PASS 1440 credits 面板无外链/无 404 链接 · hrefs=0
PASS 1440 截图落盘（顶/底） · 397634/425106 B
PASS 1440 无横向溢出 · 1440/1440
PASS 1440 说明面板同步制作名单入口/AI 声明 · {"hasCredits":true,"hasBtn":true}
PASS 1440 说明 → 制作名单可跳转 · 制作名单
PASS 1440 JS pageError = 0
PASS 1440 HTTP 4xx/5xx = 0
PASS 390 制作名单面板打开 · 制作名单
PASS 390 制作分工五类齐全 · sections=true roles=true
PASS 390 AI 声明 = AI 生成 + 人工筛选修整
PASS 390 程序化音效与无真人配音
PASS 390 字体与第三方许可
PASS 390 致谢
PASS 390 无「全手绘 / 零 AI」
PASS 390 credits 面板无外链/无 404 链接 · hrefs=0
PASS 390 截图落盘（顶/底） · 95956/106106 B
PASS 390 无横向溢出 · 390/390
PASS 390 说明面板同步制作名单入口/AI 声明 · {"hasCredits":true,"hasBtn":true}
PASS 390 说明 → 制作名单可跳转 · 制作名单
PASS 390 JS pageError = 0
PASS 390 HTTP 4xx/5xx = 0

===== 28 PASS / 0 FAIL =====
```

链接检查（`docs/review/w8/A2/links.txt`）：

```text
OK   ../../public/assets/fonts/LICENSE-NotoSerifSC.txt
OK   ../../THIRD_PARTY_LICENSES.txt
OK   ../../vendor/pixelfx/LICENSE
OK   ./asset-receipts/openrail/SOURCES.md
OK   ../../assets/CREDITS.md
HTTP 200 https://github.com/mrdoob/three.js/blob/dev/LICENSE
HTTP 200 https://github.com/patch-gg/pixelfx
HTTP 200 https://github.com/evanw/esbuild/blob/main/LICENSE.md
```

复现命令：

```bash
node --check src/main.js
npx vite build --emptyOutDir false
node docs/review/w8/A2/probe.mjs --out docs/review/w8/A2
```

## 4. 提交与分支

- 实现提交：`ab5e216d3e0d5aa303dc1d36d1e4372e85a09d64`（`W8-A2: 制作名单 + AI 声明（AI 生成+人工筛选修整）+ CREDITS.md + 证据`）；本报告回填提交为其后一笔文档提交，分支 tip 以 `git ls-remote origin refs/heads/deliver/W8-A2` 为准。
- 推送：`git push -u origin deliver/W8-A2`（未 push main / integration，未 force）。
