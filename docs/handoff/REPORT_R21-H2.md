结论：部分 PASS（3 套标题试排 A/B/C、切换参数、字色/排版、字体本地子集与三视口验收均完成；「选定版」需用户从 A/B/C 拍板，当前默认 A 暂作实机截图，选定后 `?title=` 一行切换即可）

# REPORT R-21 H2 · 标题文字系统三套试排

> 日期：2026-12-19 · 卡：R-21-H2（1.0-rc.3 热修 · H2 标题文字 3 套试排）
> 基线：`main @ d5fd84d`（`docs/handoff/OPTIMIZATION_PLAN_2026-12-19_R21.md` §2.1 / §4-2）
> 分支：`deliver/R21-H2`（从 main 拉出） · 实现 commit：`aa77e0d4da518ec505ea7f1e824a4d61bbd92549`
> 边界：只动 `index.html`、`src/main.js`（仅制作名单字体一行）与新增字体/证据；**未改** `src/scenes.js`、`src/bgm.js`、`src/audio.js`、`scripts/publish.sh`、版本号。

## 1. 做了什么

| 项 | 实现 |
|---|---|
| 主视觉 | **保留** `assets/art/w7/keyart-title-16x9.webp`（9x16 竖屏仍走 `keyart-title-9x16.webp`）；标题页结构不动：2 主菜单 + 8 副菜单、存档条、页脚/合规条均原样 |
| 字体方案 | A 马善政毛笔楷书 `Ma Shan Zheng`（默认）/ B 站酷小薇 `ZCOOL XiaoWei` / C 霞鹜文楷 `LXGW WenKai`；小字 / 副标 / 菜单正文仍用现有 `Lingxu Serif`（`NotoSerifSC-subset.woff2`） |
| 切换方式 | `index.html` 首帧前内联脚本读 `?title=A|B|C`（非法值回落 A）写 `html[data-title]`；CSS 用 `--title-display` 一行切换；默认 **A** |
| 字体资产 | OFL 1.1，本地子集放 `public/assets/fonts/`（构建后即 `dist/assets/fonts/`，页面路径 `./assets/fonts/`，**不引任何外链**）：`MaShanZheng-subset.woff2`（260,556 B）、`ZCOOLXiaoWei-subset.woff2`（150,080 B）、`LXGWWenKai-subset.woff2`（159,556 B）；随附 `LICENSE-MaShanZheng.txt` / `LICENSE-ZCOOLXiaoWei.txt` / `LICENSE-LXGWWenKai.txt` |
| 子集口径 | 取 `index.html` + `src/main.js` 全部字符 + ASCII/常用全角标点，共 714 字；抽检 `灵墟继续命途新开一世云游后山秘境命簿分享卡存档设置说明制作名单` 缺字 0 |
| 字色 | 主标题 `#e8c98a`，暖金轻墨影 + 极轻呼吸（`0 1px 0 rgba(24,14,7,.55)` + `0 2px 12px rgba(3,7,10,.62)` + 低强度金晕）；副标 `LINGXU · 仙途` 灰金 `rgba(199,181,148,.72)`；副句暖灰金；菜单字暖白 `#f3eadb`（主项 `#f7efe1`）；`title-en`/`title-quick`/页脚同步降亮 |
| 去掉冲突描边/高对比白 | 主菜单去掉硬边框/圆角与金底高对比白字；改开放式左侧细金线 + 极淡暖金/暗青底；hover 只提亮到暖白，不再出现亮白块 |
| 左侧压底 | `.title-shell::before` 由 `display:none` 改为极淡暗青径向渐变压底（无边、无框、无模糊箱体），`title-shade` 改暗青调，保证写实新图上的可读性又不显箱体 |
| 版式微调 | 按字体调字距/字号：A 112/字号 .16em、B/C 104/字号 .24–.26em；390 断点与矮横屏单独收字号，菜单序号/对齐沿用既有结构；`?title=` 切换不碰路由/存档 key |
| 制作名单 | `src/main.js` 字体行补「标题书法：马善政 / 站酷小薇 / 霞鹜文楷（OFL 1.1，本地子集）」 |

## 2. 改动文件

- `index.html`：新增 R-21 H2 样式段（`@font-face` ×3、`--title-display`、字色/排版/压底/响应式，约 L357–456）；K-28 首帧内联脚本增加 `?title=` → `html[data-title]`（L471–478）。
- `src/main.js`：制作名单字体说明 1 行（L749）。
- `public/assets/fonts/`（新增）：3 个 `.woff2` 子集 + 3 个 OFL 原文（`LICENSE-*.txt`）。
- `docs/review/r21/H2/`（新增证据）：3 套 1440×900 对照图 + 默认 A 实机图 + 检查 JSON/字体校验文本；本报告。

> 目录说明：仓库实际字体源目录是 `public/assets/fonts/`（H-07 既有 `NotoSerifSC-subset.woff2` 也在此，构建后为 `dist/assets/fonts/`，与 `src/fonts.js` 口径一致）；未另建根 `assets/fonts/` 重复副本。

## 3. 证据路径（`docs/review/r21/H2/`）

| 证据 | 路径 |
|---|---|
| A 马善政 1440×900（标题+菜单+存档条） | `docs/review/r21/H2/H2-A-1440x900.png` |
| B 站酷小薇 1440×900 | `docs/review/r21/H2/H2-B-1440x900.png` |
| C 霞鹜文楷 1440×900 | `docs/review/r21/H2/H2-C-1440x900.png` |
| 默认 A 实机（1920×1080 / 390×844） | `docs/review/r21/H2/H2-A-1920x1080.png`、`docs/review/r21/H2/H2-A-390x844.png` |
| 字体加载 / 颜色 / 页面结构检查 | `docs/review/r21/H2/h2-check.json` |
| 三方案 × 三视口裁切检查 | `docs/review/r21/H2/viewport-check.json` |
| 字体 sha256 / 大小 / OFL 头 | `docs/review/r21/H2/fonts-check.txt` |
| 对照图均在健康忠告关闭状态拍摄（`lingxu.legal.health.v1=1`），避免底栏遮挡页脚 | — |

## 4. 实机验收（Playwright + 系统 Chrome 157，构建产物 `dist`）

- `?title=A|B|C` 分别命中 `Lingxu Title A/B/C` 且 `document.fonts` 状态 `loaded`；加载的字体为所选标题字体 + `Lingxu Serif`；三套均无 JS pageerror、无失败请求。
- 计算样式抽检（1440×900）：`.intro-title` 三套均 `rgb(232, 201, 138)`；副标 `rgba(199, 181, 148, 0.72)`；`.ti-cn` 暖白 `rgb(243, 234, 219)` / 主项 `rgb(247, 239, 225)`；菜单为 2 主 + 8 副 = 10 个按钮（结构未动）。
- 三视口不裁切（A/B/C 全部）：390×844、1366×768、1920×1080 的 `.title-shell` / `.intro-title` / `.title-foot` 均在视口内，`overflowX=false`，无横向滚动；1440×900 下 shell bottom=831、foot bottom=799（视口 900）。
- 主视觉仍是 `keyart-title-16x9.webp`（竖屏 `keyart-title-9x16.webp`），未切回旧图；标题页不再出现思源宋体硬衬线堆叠的「灵墟」。
- 证据：`h2-check.json`、`viewport-check.json`；截图见 §3。

## 5. 门禁结果

在 H2 分支（`aa77e0d`）：
```text
$ node --check src/main.js
exit 0

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
```
最终叠合 tip（`deliver/R21-H3`，含本卡全部改动）上复跑全套门禁：
```text
$ node --check src/*.js
PASS 157 FAIL 0

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2（退出码 0）

$ node scripts/release-check.mjs
60 PASS / 0 FAIL · 全部通过
```
日志见 `docs/review/r21/gates/`（随 H3 分支提交）。

## 6. 已知残留 / 待定

- **待用户拍板**：从 A/B/C 选一套（按 R-21 方案 §4-2 默认 A）。选定后只需在入口/链接加 `?title=选定字母`，或把 `index.html` 默认档改一行；本卡未替用户做审美裁决。
- **待 H4/lead 同步发布清单**：`scripts/publish.sh` 当前只把 `NotoSerifSC-subset.woff2` + `LICENSE-NotoSerifSC.txt` 复制进 `dist-share/assets/fonts/`（L76–82），**不会复制新增的 3 个标题字体与 3 个 OFL 文件**；H4/lead 上线前需在 publish.sh 字体同步段补上（否则线上标题字体会 404）。`THIRD_PARTY_LICENSES.txt` / 授权台账补登记也归 lead/H4（本卡边界未动）。
- 选定后「全站标题/设置/存档/图鉴/事件卡抬头统一字阶」属后续卡（R-21 §2.1 的下一步），本卡只做标题页 3 套试排，未改 scenes 字阶。
- 子集仅覆盖标题页/ `main.js` 现用字符；若后续把标题字体扩用到其它页面，需重新子集化。
