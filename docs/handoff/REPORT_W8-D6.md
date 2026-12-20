# REPORT W8-D6 · 玩家 FAQ + 口径终稿核对

结论：PASS（FAQ 覆盖 8 项主题；landing.html 旧数字 0 命中，已全部改为 R-19-01 唯一口径）

- 分支：`deliver/W8-D6`（从 `origin/main@5908541` 拉出）
- 内容 commit：`8017f14376046bf8befded1309c8548a8e141d81`
- 改动文件：`docs/packaging/FAQ.md`（新增）、`docs/store/landing.html`（口径同步）、`docs/handoff/REPORT_W8-D6.md`
- 依据：`docs/handoff/DISPATCH_W8_1_0_RELEASE.md` W8-D6；`docs/handoff/RULINGS_2026-12-19.md` R-19-01 / R-19-03 / R-19-04 / R-19-07
- 边界：只改 `docs/store/landing.html` 与 `docs/packaging/FAQ.md`；未动 W8-A4 负责的 `README.md` / `P-xx` 文档；未碰热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）；未跑 build / vite / release-check / publish；未 force；未推 main / integration。

## 1. 交付物

### 1.1 `docs/packaging/FAQ.md`（玩家 FAQ）

| 主题（卡面要求） | 对应章节 | 要点 |
|---|---|---|
| 存档位置 | §1 存档位置（存档在哪？） | 网页版 `localStorage` 键表（`lingxu.save.v1`、`lingxu.settings.v1`、`lingxu.slots.v1`、`lingxu.save.backup.v1`、`lingxu.save.corrupt.v1`、`lingxu.audio.v1`、图鉴/成就/遗泽/印记/子页本地键）；桌面版 `%APPDATA%\LingXu`（开发中）；换浏览器/清数据会丢 |
| 清除 | §2 怎么清除存档 / 重来？ | 游戏内清空这一世（槽位与残念保留）/ 删除档位 / 删除自动备份 / 丢弃坏档留底；浏览器清站点数据（不可恢复）；先导出备份 |
| 导入导出 | §3 导入导出怎么做？ | 命簿 → 存档 / 带走命簿：下载 `.json`、复制 JSON、从文件 / 粘贴导入；`lingxu.save.bundle` v2 含侧键；旧纯档可导入；导入前自动备份、侧键合并、坏档不覆盖 |
| 离线 | §5 离线能玩吗？要联网吗？ | 单机离线；网页版首次加载后 Service Worker 缓存核心页可离线进入；清站点数据需重新联网；桌面版设计为离线 |
| 隐私 | §6 隐私与数据 | 不收集/不上传；无账号/无统计/无广告/无遥测；仅本机 localStorage；第三方平台按平台政策；主体/邮箱待用户定 |
| 多档 | §4 多档怎么用？自动备份有几份？ | 主档 1 份 + 玩家可见 3 档（存储层兼容 9 项）+ 自动备份 3 份；读档先备份；跨世与槽位的区别 |
| 平台 | §7 平台、语言与操作 | 网页（桌面/移动适配）+ 桌面版开发中、Steam 未上架；仅简体中文；无联机/无云存档；键鼠与键盘操作；12+ |
| 配置 | §8 配置要求 | 网页版浏览器 / WebGL2 / 分辨率；Windows 桌面版暂定最低/推荐表（待桌面壳实测回填） |
| 口径 | §9 内容量、时长与结局口径（R-19-01） | 755 / 265 / 44 / 68（97.1%） / 72 / 54 / 14 / 244·190 / 385,679（约 38.6 万） / 129 卡·77（80）·95（98） / 0.04% / 12 类结局 / 280 世 12/12·合并最高 11.43%·seed1 22.5% 方差 / 稀有层 100% / E5 84.3%·批次 100%·E1/E4 分层披露 |
| AI 与授权 | §10 AI 生成内容披露 | 7 行与 `src/legal-config.js` 的 `aiDisclosure` 逐字一致；写明 W7 88 条 `BLOCKED` 与不宣称全部素材可商用 / BGM 已清权 |
| 其余 | §0、§11、§12 | 一页速查、常见短问、待用户定集中清单（价格 / 发售日 / 主体 / 联系方式等） |

### 1.2 `docs/store/landing.html`（口径核对与修改）

核对范围：全文（meta、首屏、卖点、内容体量、截图画廊、CTA、FAQ、页脚）。

#### before / after（逐项）

| # | 位置 | before（origin/main） | after（R-19-01） |
|---:|---|---|---|
| 1 | meta description | `717 张事件卡、322,508 中文字…可在线试玩 1.0-rc` | `755 张事件卡、385,679 中文字…可在线试玩 1.0.0-rc.2` |
| 2 | 首屏按钮（2 处） | `打开网页试玩 · 1.0-rc` | `打开网页试玩 · 1.0.0-rc.2` |
| 3 | 首屏说明 | `试玩包 lingxu-1.0-rc-playable.zip 尚未发布（W7-F5 制作中）` | `可玩包与下载入口以官方发布为准；Steam 商店页与愿望单入口尚未上线，本页不放虚构链接` |
| 4 | 首屏要点 | `717 张事件卡`；`322,508 中文字（约 32 万）` | `755 张事件卡`；`385,679 中文字（约 38.6 万）` |
| 5 | 首屏动效说明 | `1.0-rc 实机画面…；F1 预告片到位后可替换` | `1.0 实机画面…；主预告片见交付目录 deliver/W7-F1` |
| 6 | 内容体量 kicker / 注释 | `R-18-08 口径` | `R-19-01 口径` |
| 7 | 内容体量 h2 | `717 张事件卡，322,508 中文字` | `755 张事件卡，385,679 中文字` |
| 8 | 内容体量来源行 | `R-18-08（2026-12-18 签字）+ E1 新增 30 张…；基线 lingxu/integration@d769fbb` | `R-19-01（2026-12-19 裁决，唯一对外口径；基线 lingxu/integration@e2de4f80）；截图来源：W7-F2 实机画面（2026-12-19）` |
| 9 | 统计卡：事件卡 | `717`（含 30 张高光事件） | `755`（含 W7 新增事件） |
| 10 | 统计卡：账本开头 + 回响链 | `42 + 46` / `账本开头 42 张 + 回响链 46 条` | `68 + 72` / `开篇 68 张（覆盖 97.1%）+ 回响链 72 条` |
| 11 | 统计卡：中文字 | `322,508` / 约 32 万字 | `385,679` / 约 38.6 万字 |
| 12 | 截图画廊说明 | `1.0-rc 线上实拍；由 W7-F2 采集` | `1.0 实机画面；由 W7-F2 采集` |
| 13 | CTA 标题 / 说明 | `网页版 1.0-rc`；`试玩包压缩包还在制作中` | `网页版 1.0.0-rc.2`；`可玩包与下载入口以官方发布为准，Steam 页未上线` |
| 14 | CTA 说明 | `试玩包 lingxu-1.0-rc-playable.zip 尚未发布（W7-F5 制作中）` | `可玩包与下载入口以官方发布为准；本页不提供虚构下载地址` |
| 15 | 版本状态列表 | `1.0-rc 候选：线上网页版已可玩（entry index-zR0I_6LY.js，scenes.js sha1 d3b60f4370…）` | `1.0.0-rc.2：线上网页版已可玩（正式版 1.0.0 收口中；入口与指纹以官方线上为准）` |
| 16 | 价格/发售日/主体/发行商 | `均待 lead 定` | `均待用户定` |
| 17 | FAQ 单世时长 | `117 张事件卡；实读约 64 分钟（raw 59），含决策实读约 79 分钟（raw 74）` | `129 张事件卡；纯读 77 分钟（实读 80），含决策 raw 95、实读约 98 分钟；对外「单世约 1.5–1.7 小时（含决策实读约 98 分钟），纯读约 75–80 分钟」` |
| 18 | FAQ 时长来源 | `R-18-08` | `R-19-01` |
| 19 | FAQ 结局覆盖 | `280 世（7 seed）11/12 +「出」定向测试 PASS；1.0 正式版必须 12/12（W7-E2 修复中）` | `280 世 12/12；合并最高 11.43%；单 seed 最坏 22.5%（seed1）属随机方差，不承诺每个 seed ≤17.5%` |
| 20 | FAQ 试玩说明 | `此项仍是 1.0-rc Gate 第 8 项的阻断点` | 删除过期 Gate 表述，保留「不编造玩家反馈、推荐率、NPS 或试玩时长」 |
| 21 | 页脚版本 / 截图 / 首屏 | `1.0-rc 候选…基线 d769fbb`；`1.0-rc 线上实拍（含旧 entry 指纹）`；`F1 预告片到位后替换` | `1.0.0-rc.2（正式版 1.0.0 收口中；口径基线 e2de4f80）`；`1.0 实机画面（W7-F2，2026-12-19）`；`主预告片见交付目录 deliver/W7-F1` |
| 22 | 页脚底部占位 | `均为「待 lead 定」` | `均为「待用户定」` |

#### 旧数字核对（卡面临界列表）

卡面要求的旧数字：`687` / `322,508` / `开篇 42` / `回响链 46` / `118 卡` / `纯读 65` / `含决策 81`，另同步清理了 landing 里同属旧口径的 `717`、`117 张`、`纯读 64`、`含决策 79`、`R-18-08`、`11/12`。

- `origin/main`：命中 10 行（见 §3 before 输出）
- 修改后：`0 hits`
- 说明：landing 中「42」仅剩「42.1%」（稀有层单卡均值）与「22.5% / 11.43%」等 R-19-01 新口径数字，不属于旧口径。

## 2. 验收逐条对照

| 验收项 | 结果 | 证据 |
|---|---|---|
| FAQ 覆盖：存档位置 / 清除 / 导入导出 / 离线 / 隐私 / 多档 / 平台 / 配置 | PASS | FAQ §1–§8 标题与正文；自检 `FAQ sections: 13`；脚本逐关键词检查通过 |
| FAQ 与 R-19-01 一致 | PASS | §9 全表逐项列 R-19-01；旧数字扫描 0 命中；单世 129/77(80)/95(98)、755/385,679/68/72/44/0.04%/12/12/11.43%/97.1%/22.5% 全在 |
| landing.html 旧数字 0 命中 | PASS | `grep -nE '687\|322,508\|322508\|717\|开篇 42\|账本开头 42\|回响链 46\|42 \+ 46\|118 卡\|117 张\|纯读…(65\|64)\|含决策…(81\|79)\|11/12' docs/store/landing.html` → `0 hits` |
| 发现旧数字改掉并在 REPORT 列 before/after | PASS | 本报告 §1.2 22 条 before/after；§3 before 原始输出 |
| 与 R-19-01 数字一致（755 / 385,679 / 68 / 72 / 129 卡等） | PASS | 脚本 `landing.html` 新数字逐项存在检查通过；`FAQ.md` 新数字检查通过 |
| AI 披露与游戏内一致 | PASS | `landing.html` 与 `FAQ.md` 均 7/7 行命中 `src/legal-config.js` `aiDisclosure`；无禁用表述 |
| 只改 `docs/store/landing.html` 与 FAQ，不碰 A4 的 README / P-xx | PASS | `git diff --name-only origin/main..HEAD` 仅 `docs/packaging/FAQ.md`、`docs/store/landing.html`、本报告 |
| 不动热文件 / 不跑构建 | PASS | 改动文件列表无热文件；未运行 build / vite / release-check / publish |

## 3. 自检原始输出（逐字粘贴）

```text
$ python3 /tmp/w8d6_check.py
landing.html old-number hits: []
FAQ.md old-number hits: []
FAQ sections: 13
landing.html AI disclosure lines present: 7 / 7
FAQ.md AI disclosure lines present: 7 / 7
landing.html banned wording hits: []
FAQ.md banned wording hits: []
landing 待用户定 count: 2 FAQ 待用户定 count: 9
landing <details>: 6 </details>: 6
landing <section>: 7 </section>: 7
landing html bytes: 43000 lines: 837
RESULT: PASS

$ git show origin/main:docs/store/landing.html | grep -nE '687|322,508|717|开篇 42|账本开头 42|回响链 46|42 \+ 46|118 卡|117 张|纯读[^。]{0,4}(65|64)|含决策[^。]{0,8}(81|79)|11/12'
7:<meta name="description" content="《灵墟》修仙人生叙事 RPG：一年一格，账本会到期。717 张事件卡、322,508 中文字、12 类终局；可在线试玩 1.0-rc。">
444:          <li>717 张事件卡</li>
445:          <li>322,508 中文字（约 32 万）</li>
505:          <h2>717 张事件卡，322,508 中文字</h2>
507:        <p class="source">数字来源：R-18-08（2026-12-18 签字）+ E1 新增 30 张高光事件（合计 717）；截图来源：1.0-rc 线上实拍（W7-F2，2026-12-19）；基线 lingxu/integration@d769fbb。</p>
510:        <div class="stat"><b>717</b><span>事件卡（含 30 张高光事件）</span></div>
513:        <div class="stat"><b>42 + 46</b><span>账本开头 42 张 + 回响链 46 条</span></div>
516:        <div class="stat"><b>322,508</b><span>中文字（<code>src/data_*.js</code>，约 32 万字）</span></div>
681:            <p>40 世模拟中位 <b>117 张事件卡</b>；纯读对外用<b>实读口径约 64 分钟</b>（同时披露 raw 59 分钟），含决策实读约 <b>79 分钟</b>（raw 74 分钟）。</p>
689:            <p>1.0-rc 已知覆盖事实（R-18-08）：<b>280 世（7 seed）11/12 +「出」定向测试 PASS</b>；<b>1.0 正式版必须 12/12</b>（W7-E2 修复中）。本页不把 11/12 写成 12/12。</p>

$ grep -nE '687|322,508|322508|717|开篇 42|账本开头 42|回响链 46|42 \+ 46|118 卡|117 张|纯读[^。]{0,4}(65|64)|含决策[^。]{0,8}(81|79)|11/12' docs/store/landing.html
（无输出；0 hits）

$ git diff --name-only origin/main..HEAD
docs/packaging/FAQ.md
docs/store/landing.html
docs/handoff/REPORT_W8-D6.md

$ git diff --stat origin/main..HEAD
 docs/packaging/FAQ.md  | 240 ++++++++++++++++++++
 docs/store/landing.html |  56 +++++----
 2 files changed, 268 insertions(+), 28 deletions(-)
```

（`FAQ.md` 240 行；`landing.html` 837 行；HTML 结构自检：`<details>` 6/6、`<section>` 7/7）

## 4. 待用户定 / 待 lead 定 / 遗留

**待用户定**

1. 价格与折扣（买断制；不写金额）
2. 发售日（不写日期 / 季度 / 年份）
3. 运营 / 发行主体、版权行、联系邮箱 / 联系人 / 时区
4. Steam 商店页与愿望单链接（未上线前不引导）
5. 官方社媒 / 反馈问卷 / 客服渠道

**待 lead 定 / 遗留**

1. 版本号：landing 按当前线上 1.0.0-rc.2 与 R-19-02 回执写；W8-A1 正式版 1.0.0 合并后，landing 版本串与截图指纹由 lead / A4 统一回填。
2. W8-A4 也在同步 README / P-xx 等文档；本分支按卡面只改 `docs/store/landing.html` 与 FAQ，未动 A4 文件，合并时若 A4 也改 landing 需按 R-19-01 对齐（两边数字现已一致）。
3. `docs/store/media/landing-loop-1080p.mp4` 不在 main 树（R-19-07：大素材不在 git）；`landing.html` 保留原引用，未新增/伪造视频；完整素材以 lead 工作区 / 线上为准。
4. 真人试玩仍为 0/5（R-19-04，用户组织）；FAQ 与 landing 均未编造试玩数据。
