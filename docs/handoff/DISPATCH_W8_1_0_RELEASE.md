# 第八轮派单（W8）· 1.0.0 发售收口

> 签发：lead · 2026-12-19 · 基线：`lingxu/integration@e2de4f80`（1.0-rc2，发布树 `2d5c76b`）
> 配套裁决：`docs/handoff/RULINGS_2026-12-19.md`（**先读 R-19-01 口径表，本轮所有对外数字以它为准**）
> 参考：`docs/handoff/ROADMAP_W4_RELEASE.md`、`DISPATCH_W7_BRILLIANT.md`、`REPORT_INT28.md`、`docs/review/w7/CLEAN/SCOPE_TABLE.md`

## 0. 你在哪、这一轮做什么

**上周 W7 的成果（已验收）**：1.0-rc2 树 `e2de4f80`；首卡 89.6s→**15.5s**；404 **0**；280 世 **12/12**；`release:check` **60 PASS / 0 FAIL**；`test-endings` 107/0；`test-first-hour` 88/0/1；`validate-content` 0 ERROR/2 WARN；`build:all` exit 0；dist 224 文件 / 27.82 MiB；可玩包 22.15 MiB / 225 文件。**lead 已确认 1.0-rc2 放行，由 lead 发布到线上（今天）**——你们不要再自行改发布树、版本号或推 main。

**这一轮 W8 = 把 1.0.0 正式版做到「可上架」**。不是再加系统：W7 已经把内容/视听/首小时推到位；W8 只做 **正式版 + 宣发物料 + 试玩执行包 + Steam/AI 合规材料 + 全量 QA + 发布演练 + 口径同步**。任何「新玩法」想法写进 1.1 路线图（W8-E2），不进 1.0.0。

**本轮验收大方向**：一个陌生人拿到「1.0.0 正式版 + 商店页 + 预告片 + 试玩包」，能直接走完「看到→想玩→下载/打开→玩 30 分钟→愿意向朋友推荐」；用户只需要做 6 件事（见 R-19-06）；其余全由你们和 lead 完成。

---

## 1. 通用规则（每卡必守）

- 基线：`git fetch origin && git reset --hard origin/main`（或 `lingxu/integration@e2de4f80`，以卡面为准）。交付：分支 `deliver/W8-<ID>` + `deliver/W8-<ID>/...` 文件 + `docs/handoff/REPORT_W8-<ID>.md` + 证据（截图/命令输出/哈希）。**证据先行**；任何「已完成」「已上线」「已 push」必须附 `git ls-remote` 或命令输出，不写空话；做不到就如实写卡点。
- 不 force、不改路由/存档 key、不新增依赖/未授权素材、不推 main/integration；热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）一次只一张卡碰，按批 2 串行。
- 对外文案只用 R-19-01 的数字；不写「全手绘」「零 AI」之类不实表述。
- 每张卡：交付件路径 + 验收标准 + 证据 + 复现命令。报告首行写「结论：PASS / FAIL / 部分 PASS（原因）」。
- 与 `DISPATCH_W7_BRILLIANT.md` 的 W7 卡不重复；如发现 W7 遗留问题，写进卡报告的「阻碍/遗留」段或直接修（必附回归）。

---

## 2. 卡表

### A 轨 · 正式版 1.0.0 构建与内容收口（批 2，串行）

| ID | 标题 | 交付 | 验收 | 依赖/分支 |
|---|---|---|---|---|
| **W8-A1** | 正式版版本与发布元数据 | `package.json` `1.0.0`；`app-version.json` 同步；`CHANGELOG.md`（0.1→1.0 里程碑，按实际写）；`docs/packaging/RELEASE-NOTES-1.0.0.md`（中文，可直接贴公告） | 页脚/版本断言/`release-check` 版本项通过；`REPORT_W8-A1.md` 带哈希 | `deliver/W8-A1` |
| **W8-A2** | 游戏内制作名单 + AI 声明 | `index.html` 制作名单/说明面板更新：制作分工（内容/程序/美术/音频/测试）、AI 辅助美术声明（「AI 生成 + 人工筛选修整」）、程序化音效、字体与第三方许可、致谢；`docs/packaging/CREDITS.md` 同步 | 1440×900 + 390×844 截图；文字与 R-19-03 一致、无「全手绘」；`credits` 无 404 链接 | `deliver/W8-A2`（碰 `index.html`，单独一张） |
| **W8-A3** | 存档兼容与迁移终验 | `scripts/test-save.mjs` 扩展：0.3.1 / 0.4.0 / 1.0-rc1 / 1.0-rc2 旧档 → 1.0.0 读取：命簿/账本/心事/图鉴/成就/多档/云游/后山/风回原/剑狱/设置；报告 + 证据 | 全 PASS；损坏档/未来版本档的安全降级有断言；`REPORT_W8-A3.md` | `deliver/W8-A3` |
| **W8-A4** | 口径与指标门禁终验（FINAL） | `scripts/metrics-content.mjs` 阈值按 R-19-01 更新（755 / 385,679 / 68 / 72 / `[70,105]` / 66/68）；`SCOPE_TABLE` 升级 FINAL；`--gate` 结果；文档口径同步（README/P-01/02/08/15/16/18/19/P-20/P-21-w5-host/P-23/25/26/27/29/P-30*/P-31、`docs/store/landing.html`） | `metrics-content --gate` **全 PASS**；全库 grep 旧数字（687 事件/322,508/开篇 42/回响链 46）在对外文档中为 0 命中（历史报告除外）；`REPORT_W8-A4.md` 附 grep 输出 | `deliver/W8-A4` |
| **W8-A5** | 1.0 QA 回归矩阵 | W7 新功能回归：首卡 ≤30s（两视口）、404=0、过场、音乐/音效、高光 CG、图鉴、成就、后山五景、云游、风回原、剑狱、触屏；1920×1080 / 1440×900 / 390×844；`docs/review/w8/qa/` 矩阵表 | 全部 PASS；阻断/高优缺陷 0 或列出并修复；`REPORT_W8-A5.md` | `deliver/W8-A5` |
| **W8-A6** | 1.0.0 可玩包 & 干净目录演练 | `lingxu-1.0.0-playable.zip`（`START.md` + dist）；sha256/字节/文件数；`unzip -t`；`diff -rq`；`release-check` 60+ 全 PASS；干净目录 `publish.sh` 演练 exit 0 | 包完整、0 报错、0 禁音频；`REPORT_W8-A6.md` 带 sha256 + 文件清单 | `deliver/W8-A6` |
| **W8-A7** | 发布日 runbook v2 + 回滚演练 | `RELEASE-DAY-QUICK-CARD` v2（1.0.0 版本/哈希/回滚 1.0-rc2 与 0.3.1/故障话术/热修流程）；`rollback-publish.mjs` 演练记录 | 演练 exit 0；步骤可照抄执行；`REPORT_W8-A7.md` | `deliver/W8-A7` |

### B 轨 · 宣发物料（让人眼前一亮；批 1，独立）

| ID | 标题 | 交付 | 验收 | 依赖/分支 |
|---|---|---|---|---|
| **W8-B1** | 主预告片 45–60s + 竖屏 30s | 用 W7 高光 CG/截图/过场/音乐剪 1 条 16:9 预告（1080p）+ 1 条 9:16 短版；封面帧；剪辑脚本（镜头表：时间/画面/字幕/音乐）；`docs/store/trailer/` | 成片可播放、无黑屏/爆音、字幕与口径一致、无未授权素材；`REPORT_W8-B1.md` + 文件清单 | `deliver/W8-B1` |
| **W8-B2** | 商店页/落地页 1.0 版 | `docs/store/` 更新：主视觉、6–8 张截图（W7-SS）、卖点文案（R-19-01）、Steam 胶囊 616×353 / 460×215 / 1920×620、预告片位、系统需求、AI 披露、隐私/协议链接 | 本地 1440/390 渲染截图无误；链接自检 0 404；对外数字 = R-19-01；`REPORT_W8-B2.md` | `deliver/W8-B2` |
| **W8-B3** | Press Kit / 媒体包 | `press-kit/`：logo、keyart 16:9/1:1、截图 8、fact sheet（一句话/卖点/规格/价格/语言/发售日/联系方式）、预告片链接、AI 声明；`docs/handoff/PressKit.md` + 打包 | 包内文件齐、命名规范、无错别字；`REPORT_W8-B3.md` | `deliver/W8-B3` |
| **W8-B4** | 发布公告/社媒文案 5 篇 | `docs/store/copy/`：B 站长文、短帖（微博/小红书）、群消息、Steam 新闻、英文短版；含口号/链接占位/标签/免责声明 | 5 篇可直接粘贴；数字一致；语气与游戏一致（不浮夸、不虚假）；`REPORT_W8-B4.md` | `deliver/W8-B4` |
| **W8-B5** | 标题页「1.0 正式版」提示 | 可选：标题页小公告条（不挡操作、可关）「1.0 正式版 · 新结局/CG/音乐」+ 制作名单/更新说明入口；rollback 安全 | 截图（1440/390）；不新增教程/不挡首卡；`REPORT_W8-B5.md` | `deliver/W8-B5`（碰 `index.html`，批 2 串行） |
| **W8-B6** | 成就映射终稿 & 云存档说明 | `docs/packaging/K-26-achievements.md` 更新 30 成就 ↔ Steamworks 映射（若上线）；云存档是否需要/如何做一页说明；不承诺做不到的 | 文档一致；`REPORT_W8-B6.md` | `deliver/W8-B6` |
| **W8-B7** | 终章致谢卡 / 「谢谢你玩到这里」 | 大限/结局结算后增加的致谢段（文字 + 制作名单入口 + 一句宣传语），零新机制、可跳过；回滚安全 | 截图 + 回归（结局流程仍 107/0）；`REPORT_W8-B7.md` | `deliver/W8-B7` |

### C 轨 · 试玩与反馈（用户执行、团队备包；批 1）

| ID | 标题 | 交付 | 验收 | 依赖/分支 |
|---|---|---|---|---|
| **W8-C1** | 5 人试玩执行包 v2 | 升级 `docs/packaging/P-21-playtest-kit.md`：1.0.0 试玩包/链接两方案、主持话术（开场 5′/静默 30–40′/后访 10′）、观察表（首卡/首账本/首回响/首结局时间点）、≥15 题反馈问卷（可粘贴 Forms/腾讯问卷/飞书）、知情同意与隐私、汇总模板；打包指引 `playtest-kit-1.0` | 全部材料可直接给用户照做；不依赖外部服务；`REPORT_W8-C1.md` | `deliver/W8-C1` |
| **W8-C2** | 玩家一页纸 | `docs/packaging/playtest/PLAYER-HANDOUT.md`（安装/时长/存档/反馈方式/不剧透），打印友好 | 一页可打印；`REPORT_W8-C2.md` | `deliver/W8-C2` |
| **W8-C3** | 试玩汇总脚本 + 模板 | `scripts/summarize-playtest.mjs`：读 CSV → 完成率/首卡时间/结局分布/卡点/评分/推荐意愿/Top 问题；示例数据与 `docs/review/w8/playtest/` 骨架 | `node scripts/summarize-playtest.mjs --demo` 输出报告；`REPORT_W8-C3.md` | `deliver/W8-C3` |
| **W8-C4** | 试玩后修复预案 | severity 分级、1.0.1 hotfix 流程（衔接 W8-A7）、反馈→卡票模板；不预写代码 | 文档可照做；`REPORT_W8-C4.md` | `deliver/W8-C4` |

### D 轨 · 合规与发行材料（批 1）

| ID | 标题 | 交付 | 验收 | 依赖/分支 |
|---|---|---|---|---|
| **W8-D1** | AI 美术台账 v3 + 88 条 BLOCKED 处置 | 逐条处置：可发布/需标注/替换/留待用户提交；`docs/packaging/AI-ART-LEDGER-v3.md`；`A-21-rights-ledger` 同步 | 88 条全部有处置结论与依据；`REPORT_W8-D1.md` | `deliver/W8-D1` |
| **W8-D2** | Steamworks AI 披露表（draft） | `docs/packaging/STEAM-AI-DISCLOSURE.md`：按 Steamworks 问卷逐字段填好可粘贴稿（是否含 AI 内容/类型/披露方式/人工审核/来源与权利/日期）；用户只需确认提交 | 可直接粘贴；与台账一致；`REPORT_W8-D2.md` | `deliver/W8-D2` |
| **W8-D3** | 第三方素材与许可 FULL 清单 | `THIRD_PARTY_LICENSES.txt` 复核；字体/库/音频/图片清单；全部本地化检查（无外链） | 清单完整；`verify-rights-ledger` 通过；`REPORT_W8-D3.md` | `deliver/W8-D3` |
| **W8-D4** | 隐私/协议/适龄/主体待填清单 | 复核 K-20R；`src/legal-config.js` 占位检查；列「用户待填 6 项」+ 各字段说明/示例 | 不伪造主体；`REPORT_W8-D4.md` | `deliver/W8-D4` |
| **W8-D5** | 音乐/音频授权与元数据复核 | W7 音频状态（来源/许可/署名）、CLEAR 清单、禁音频 0；`verify-rights-ledger` 输出 | 全 CLEAR；`REPORT_W8-D5.md` | `deliver/W8-D5` |
| **W8-D6** | 玩家 FAQ + 口径终稿核对 | `docs/packaging/FAQ.md`（存档位置/清除/导入导出/离线/隐私/多档/平台/配置）；`docs/store/landing.html` 口径核对 | 与 R-19-01 一致；`REPORT_W8-D6.md` | `deliver/W8-D6` |

### E 轨 · 发布日执行与后续（批 1；E3 在 lead 发布后）

| ID | 标题 | 交付 | 验收 | 依赖/分支 |
|---|---|---|---|---|
| **W8-E1** | 发布清单 v2 & Go/No-Go 评审 | `docs/packaging/RELEASE-CHECKLIST-1.0.md`：20+ 项 Go 条件逐项 GO/NO-GO + 责任人 + 回滚；除用户项外全部 GO 并附证据 | 每项有证据链接/命令；`REPORT_W8-E1.md` | `deliver/W8-E1` |
| **W8-E2** | 1.1 路线图（不带承诺） | `docs/packaging/ROADMAP-1.1.md`：云游 3D 扩展、手柄/Steam Deck、英文化评估、OST、更多高光 CG/结局、试玩反馈驱动的改动；标注「候选/待用户定」 | 清晰分档（必有/候选/不做）；`REPORT_W8-E2.md` | `deliver/W8-E2` |
| **W8-E3** | 线上复核 + 热修/回滚演练（lead 发布 1.0.0 后） | 独立复验线上：`/`、`/scenes`、`/shijing`、`/yujian`、`/petal2d`、`/panorama`、`/dungeon`、`/abyss`、`/sw.js`、关键资源、404=0、首卡耗时、页脚 v1.0.0；演练一次 hotfix 预览发布 + 回滚 | 全部 PASS；`REPORT_W8-E3.md` | `deliver/W8-E3`（等 lead 通知） |
| **W8-E4** | 宣发节奏表（用户执行） | `docs/packaging/LAUNCH-SOCIAL-PLAN.md`：发售前 3 天/当天/后 7 天动作（B 站/社媒/好友/Steam 评测邀请/反馈回收） | 可照做；`REPORT_W8-E4.md` | `deliver/W8-E4` |

---

## 3. 批次与依赖

- **批 1（立即，全部独立、不碰热文件）**：W8-A4（口径阈值+文档，可与批 2 并行）、W8-A7、W8-B1、W8-B2、W8-B3、W8-B4、W8-B6、W8-C1、W8-C2、W8-C3、W8-C4、W8-D1、W8-D2、W8-D3、W8-D4、W8-D5、W8-D6、W8-E1、W8-E2、W8-E4。
- **批 2（串行热文件，按顺序）**：W8-B7 → W8-B5 → W8-A2 → W8-A1 → W8-A3 → W8-A5 → W8-A6（A6 在 A1/A2/A3/A5 完成后打最终包；`scenes.js`/`index.html`/`scenes.html` 一次一卡）。
- **批 3（等 lead 发布 1.0.0 后）**：W8-E3、W8-A8 的线上部分（可由 E3 覆盖）。
- 每卡完成即推 `deliver/W8-<ID>` + 报告；同一批可并行，不互相等。

## 4. Gate（1.0.0 可上架判据；全部满足才算「1.0.0 就绪」）

1. `metrics-content.mjs --gate` **全 PASS**（R-19-01 新阈值）；
2. `test-first-hour` 88/0/1（或更好）；`test-endings` 107/0；`test-fates` 87/0；`test-ledger` 222/0；`validate-content` 0 ERROR/2 WARN；`check-chain` OK；`test-save` 含旧档迁移全 PASS；
3. 280 世 12/12；单世 129 卡 / 纯读 77–80 / 含决策 ~95–98；重复 0.04%；
4. 404 = 0；首卡 ≤30s（两视口）；三视口无横向溢出、无 JS pageError；
5. `release:check` 60+ PASS / 0 FAIL；`build:all` exit 0；干净目录 `publish.sh` 演练 exit 0；0 禁音频；
6. 可玩包 `lingxu-1.0.0-playable.zip` 通过 `unzip -t` + `diff -rq`，sha256 记录；
7. 线上 v1.0.0（lead 发布后）：版本/哈希/关键页/404/首卡复核 PASS；
8. 物料齐：预告片、商店页 1.0、Press Kit、5 篇文案、试玩包、AI 披露表、AI 台账 v3、FAQ、发布清单、路线图。

## 5. 给用户的可转发话术（直接复制发给团队助手）

```
接着上一轮，这轮是发售收口（W8，1.0.0 正式版），基线 lingxu/integration@e2de4f80（1.0-rc2）。
先读 docs/handoff/RULINGS_2026-12-19.md：R-19-01 是最终对外口径（事件 755 / 约 38.6 万字 385,679 / 开篇 68 覆盖 97.1% / 回响链 72 / 单世 129 卡·纯读 77–80·含决策 95–98 / 280 世 12/12 合并最高 11.43%；旧数字全部作废）。R-19-03 说明 88 条 AI 美术 BLOCKED 不阻塞线上，但 1.0.0 上架前必须闭环（你们出 D1/D2 材料，用户提交 Steamworks 回执）。

本轮目标：把 1.0.0 做到「可上架」，不再加新系统。卡表见 docs/handoff/DISPATCH_W8_1_0_RELEASE.md（A 轨正式版构建 8 张：A1 版本/变更日志、A2 制作名单+AI 声明、A3 存档迁移、A4 口径门禁 FINAL、A5 QA 矩阵、A6 1.0.0 可玩包+干净目录演练、A7 发布 runbook+回滚、A5 之后打最终包；B 轨宣发 7 张：B1 预告片 45–60s+竖屏、B2 商店页 1.0、B3 Press Kit、B4 公告/社媒 5 篇、B5 标题页 1.0 提示、B6 成就映射、B7 致谢卡；C 轨试玩执行包 4 张：C1 5 人执行包 v2、C2 玩家一页纸、C3 汇总脚本、C4 修复预案；D 轨合规 6 张：D1 AI 台账 v3+88 条处置、D2 Steamworks AI 披露表 draft、D3 第三方许可 FULL、D4 隐私/协议/主体待填、D5 音频授权复核、D6 FAQ；E 轨 4 张：E1 发布清单 Go/No-Go、E2 1.1 路线图、E3 线上复核+回滚演练、E4 宣发节奏表）。

批次：批 1 立即可做 = A4、A7、B1–B4、B6、C1–C4、D1–D6、E1、E2、E4（独立、不碰热文件）；批 2 串行热文件 = B7 → B5 → A2 → A1 → A3 → A5 → A6；批 3 等 lead 发布 1.0.0 后 = E3。
规则不变：deliver/W8-<ID> 分支 + REPORT_W8-<ID>.md + 证据先行；不 force、不改路由/存档 key、不新增未授权素材、不推 main/integration；热文件一次一张卡。
不依赖你们的部分 lead 做：合入 1.0-rc2 → 发布上线上（今天）→ 回执；用户只做：真人试玩 5 人（用 C 轨的包）、Steamworks AI 回执+条款、主体/定价/语言/发售日、音乐授权确认、生图/美术确认、上线后宣发。
请把 W8 的 A/B/C/D/E 全做掉，按卡交付；先做批 1，再串行批 2。
```

## 6. 记录

- 本派单：`docs/handoff/DISPATCH_W8_1_0_RELEASE.md`（基线 `e2de4f80`）；配套 `RULINGS_2026-12-19.md`。
- 上一轮：`DISPATCH_W7_BRILLIANT.md`、`REPORT_INT28.md`、`docs/review/w7/`。
- 用户侧 6 件事：见 R-19-06。任何卡若因用户项（试玩/Steam/主体）阻塞，报告写「等用户」，不要伪造。
