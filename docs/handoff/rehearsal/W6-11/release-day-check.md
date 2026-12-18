# 灵墟 W6-11 发布日检查报告（脚本生成）

- 生成时间：2026-12-18T01:54:29.445Z
- 阶段：`all` · strict=`false`
- 仓库：`deliver/W6-11` @ `c3f2852aebbb47976bf6172f1e5e8211f81d9d10`
- 版本：`0.4.0` · Node v22.23.4
- 线上：https://xiuxian1-a10.pages.dev/
- 快照：`docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json`

## 汇总

- 自动项：PASS 13 / FAIL(阻断) 0 / WARN(非阻断) 0 / SKIP 2 / 共 15
- 手填项：PASS 0 / FAIL 0 / N/A 0 / MANUAL 57 / 共 57
- 退出码：**0**（0=可继续；1=阻断或 strict 不通过）

### 失败项语义

| 状态 | 语义 |
|---|---|
| PASS | 自动验证通过 / 手填已确认 |
| FAIL_BLOCKING | ★ 阻断：不得发布或公告；已上线按 ROLLBACK-PLAYBOOK R3/R4 处理 |
| WARN_ADVISORY | 非 ★ 失败：记录并由 lead 决定是否放行 |
| SKIP | 环境缺少前置，不算通过；须在 lead 完整工作区复跑（--strict 下失败） |
| MANUAL | 待责任人确认；发布前必须勾选（--strict 下失败） |
| N/A | 不适用（写明原因），不算失败 |

## 自动项

| 阶段 | 编号 | 级别 | 状态 | 检查项 | 责任人 | 证据/原因 |
|---|---|---|---|---|---|---|
| 发布前 24h | ENV-01 | — | PASS | Node 版本 >= 18（可运行本脚本） | R-BUILD | v22.23.4 |
| 发布前 24h | REPO-01 | ★ | PASS | Git 仓库/分支/HEAD 可读并留档 | R-BUILD | branch=deliver/W6-11 head=c3f2852aebbb |
| 发布前 24h | REPO-02 | ★ | PASS | 工作区干净（git status --porcelain 为空） | R-BUILD | 工作区无未提交/未跟踪改动 |
| 发布前 24h | REPO-03 | ★ | PASS | 源码基线与快照记录一致（source_main 是当前 HEAD 祖先） | R-BUILD | source_main=d73fd8cfc4f9 是 HEAD 祖先（HEAD=c3f2852aebbb） |
| 发布前 24h | SECRETS-01 | ★ | PASS | 密钥/隐私扫描：无 token、keystore、私钥、.publish-token 入库 | R-BUILD | 扫描 2527 个文件，0 处命中 |
| 发布前 24h | VERSION-01 | ★ | PASS | 版本号一致：package.json 版本 = 快照/期望版本；legal-config 读取 package.json | R-BUILD | package.json=0.4.0 = 快照 0.4.0；legal-config 读取 pkg.version；app-version.json 为 Android 旧包（R-18-04） |
| 发布前 24h | SYNTAX-01 | ★ | PASS | 语法校验：node --check 全部 src/*.js | R-BUILD | 143 个 src/*.js 全部通过 node --check |
| 发布前 24h | CONTENT-01 | ★ | PASS | 内容校验：validate-content ERROR 0（WARN 记录） | R-BUILD | 汇总：ERROR 0 · WARN 2 |
| 发布前 24h | TESTS-01 | ★ | PASS | 回归门禁：test-* + check-chain 全过（FAIL 0） | R-BUILD | 18/18 全过（ledger=222 PASS / 0 FAIL \| endings=99 PASS / 0 FAIL \| first-hour=首小时脚本化验收通过（WARN 项按报告口径交 lead 定 \| breaking=108 PASS / 0 FAIL \| heartdemon=75 PASS / 0 FAIL \| risk=97 PASS / 0 FAIL …） |
| 发布前 24h | PACKAGING-01 | ★ | PASS | 包装自检：check-w5-packaging.py 禁用词/旧数字/截图存在性 | R-BUILD | P-20 shots: 28 valid / 28 found (expect 28) \| files checked: 16 issues: 0 |
| 发布前 24h | DIST-01 | ★ | SKIP | 构建产物就绪：dist 首页/hash 资源/关键子页齐全（需 lead 完整工作区） | R-BUILD | 轻量 clone 缺少 dist/index.html（无素材与构建产物）；不算通过，须在 lead 完整工作区跑 `npm run build:all` 后复跑本项 |
| 发布前 24h | PUBLISH-01 | ★ | PASS | 发布链静态检查：publish.sh 锁/无硬编码 token；回滚脚本与发布日脚本存在；发布锁空闲 | R-BUILD | publish.sh 关键约束齐全；回滚/发布日脚本存在；无发布锁占用 |
| 发布前 24h | ROLLBACK-01 | ★ | PASS | 回滚快照有效：源码/发布树 head+previous/线上 hash 齐全且未过期 | R-BUILD | docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json · head=efbdd46a previous=fb93cd5b · 0.24h 前 |
| 发布前 24h | ONLINE-01 | ★ | PASS | 线上健康与一致性：首页/资源/关键 JS sha1/子页 200；版本一致；与快照逐项一致 | R-BUILD | https://xiuxian1-a10.pages.dev/ HTTP 200 · index-CKLlvKrh.js v0.4.0 · scenes=2a5b840b2e shijing=712fa55886 yujian=ac55852aa9 · 与快照一致 |
| 发布中 | ONLINE-02 | ★ | SKIP | 线上 /scenes.js 与本地 dist/scenes.js 逐字节一致（需 lead 完整工作区） | R-BUILD | 轻量 clone 无 dist/scenes.js；须在 lead 完整工作区复跑 |

## 手填项

| 阶段 | 编号 | 级别 | 状态 | 检查项 | 负责人 | 验证命令/观察点 | 不通过动作 |
|---|---|---|---|---|---|---|---|
| 发布前 24h | 24-01 | ★ | MANUAL | 代码冻结：除 P0 外无新提交，终版 commit 已记录 | R-LEAD | `git log -1 --oneline`；冻结记录写入发布记录表 | 回退到冻结 commit 或延期 |
| 发布前 24h | 24-02 | ★ | MANUAL | 终版构建重跑并记录产物 hash/大小（由 lead 在完整工作区执行） | R-BUILD | `npm run build:all && npm run clean:dist && npm run release:check`（本卡不代跑；退出码 0） | 失败不发布；回退上次成功构建 |
| 发布前 24h | 24-03 | — | MANUAL | 产物核对：主入口/子页/字体/许可齐全，资源无 404，标题 v0.4.x | R-BUILD | `ls dist/index.html dist/scenes.html dist/shijing.html dist/yujian.html dist/petal2d.html dist/dungeon.html dist/panorama.html` + `npm run release:check` | 缺文件修复或回退；修不好延期 |
| 发布前 24h | 24-04 | ★ | MANUAL | 全流程预览：首局路线 15 分钟 + V1/V2 关键项 | R-CONTENT | 浏览器 1440×900 / 390×844：开场→首张卡→账本→大限入口；console error=0 | P0 阻断；P1 记录由 lead 决定是否延期 |
| 发布前 24h | 24-05 | ★ | MANUAL | 存档回归：新/旧/坏档、多槽、备份、刷新续玩；SAVE_VERSION 不降低 | R-TECH | `node scripts/test-save.mjs` + 手测三档/导出导入；`grep SAVE_VERSION src/*.js` | 修复并重测；不能降版本；修不好延期 |
| 发布前 24h | 24-06 | — | MANUAL | 弱网/离线/移动：弱网不白屏、断网有提示、390×844 5 分钟 | R-TECH | DevTools Network Offline / Slow 3G 各一次；390×844 观察无横向滚动 | P0 修复或延期 |
| 发布前 24h | 24-07 | ★ | MANUAL | 冒烟单定稿：P-09 §5.2 十项 + 云游/后山/复盘入口 | R-LEAD | 对照 `docs/packaging/P-09-launch-runbook.md` §5.2，每项可判定 | 未定稿 → No-Go |
| 发布前 24h | 24-08 | — | MANUAL | 公告定稿并过禁用词/旧数字审计 | R-PKG + R-COMM | `python3 docs/review/P-20/tools/check-w5-packaging.py`（自动 PACKAGING-01）+ 人工查未定日期/价格/未实现功能 | 未复核不发；可先不宣发 |
| 发布前 24h | 24-09 | ★ | MANUAL | 值守排班：T-0 前 2 小时至 T+48h，R-LEAD/R-CS/R-TECH 可联系 | R-LEAD | 排班表 + 内部联系方式已发并确认收到 | 缺关键角色 → 补位记录；补不了延期 |
| 发布前 24h | 24-10 | — | MANUAL | 客服/退款路径核对：P-22 §4 与 P-26 §3 模板在手且入口可用 | R-CS | 实测客服入口/发信一封；退款仅引 Steam 统一政策 | 未核对不发客服入口；争议升级 lead |
| 发布前 24h | 24-11 | ★ | MANUAL | 已知问题清单（版本/现象/绕过/负责人）随公告 | R-CONTENT + R-CS | 清单文件/公告附录；无则写「无」 | 未建清单不公告 |
| 发布前 24h | 24-12 | — | MANUAL | 危机升级链：R-LEAD 统一对外发言人；P-26 §4 流程确认 | R-LEAD | 内部可见、值守知晓（@ 全员确认） | 未确认不启动对外宣发 |
| 发布前 24h | 72-04 | ★ | MANUAL | 密钥与隐私检查：无 token/keystore/玩家个人信息 | R-BUILD | 自动 `SECRETS-01` + `git diff --cached --name-only` 人工复核 | 清理并轮换泄露凭证；未完成不发布 |
| 发布前 24h | 72-10 | ★ | MANUAL | 授权台账复核：在包素材按 P-24 复核；包内 BGM 文件 0 | R-LEGAL + R-PKG | 完整工作区 `find public/assets/voice -type f` 仅 1 个 CC0 sfx；BGM 0；对照 P-24 §1/§2 | 未结清素材替换/下线；不得列入在包素材 |
| 发布前 24h | 72-11 | ★ | MANUAL | AI 披露统一：商店/媒体/客服/公告用 P-02 §4-Q7 / P-04 §2 全文 | R-PKG | 逐字比对 P-02 §4-Q7 / P-04 §2 原文（含运行时无模型、无真人配音/克隆等） | 改回统一原文；不得缩写或省略 |
| 发布前 24h | 72-12 | ★ | MANUAL | 商店/宣发素材实机核验：14 条卖点 × 1440/390 = 28 张存在且尺寸正确 | R-PKG | 对照 P-20/P-27 清单与 `docs/review/P-20` 截图；禁用词检查通过 | 缺图/假图/旧图立即撤下；未过检不发布 |
| 发布前 24h | 72-17 | — | MANUAL | 定价/折扣/地区只用 lead 拍板值；未拍板保持待定 | R-LEAD | 核对 P-22 §9 待定项；不自行填价 | 保持占位，不自行填价 |
| 发布前 24h | 72-18 | ★ | MANUAL | 公告三版（发布/延期/回滚）+ 客服/退款/差评/危机模板分发 | R-COMM + R-CS | 内部可见、值守确认收到 | 未备齐不对外发公告 |
| 发布前 24h | 72-19 | — | MANUAL | 客服渠道可收信/可访问，实测一封 | R-CS | 实测发信/表单；未定邮箱不编造 | 公告只导向可用渠道；未就绪标 N/A |
| 发布前 24h | 72-20 | ★ | MANUAL | 回滚点与权限（网页）：源码/发布树/线上快照已记录，CF 权限可用 | R-PLAT + R-LEAD | 自动 `ROLLBACK-01`；人工确认 Cloudflare Pages 控制台/API 权限可用 | 无回滚点或权限不可用 → 不发布 |
| 发布前 24h | 72-22 | ★ | MANUAL | 回滚演练（只读 dry-run）：确认执行人与验证 URL | R-LEAD + R-PLAT | `node scripts/rollback-publish.mjs rollback --snapshot <快照> --dry-run`；确认远端 main 未变 | 演练不通 → 修流程/延期 |
| 发布前 24h | 72-23 | — | MANUAL | 三档与移动：1440×900 / 390×844 关键页走查；390 无横向滚动/重叠 | R-TECH | 截图/记录（P-20 28 张已覆盖主要卖点）；`scrollWidth==innerWidth` | P0 修复或延期 |
| 发布前 24h | 72-24 | — | MANUAL | 音频现状核对：设置可关/调音量；BGM 0 不报错；开箱 CC0 音效正常 | R-TECH | 浏览器观察静音/耳机/缺失文件场景；console error=0 | 修兜底或回退音频接线 |
| 发布前 24h | 72-25 | ★ | MANUAL | T-24h Go/No-Go 签核：所有 ★ 为绿，风险清单确认 | R-LEAD | 本脚本 `--strict` 输出 + 风险清单签字 | 任一 ★ 红 → 延期或降范围 |
| 发布前 1h | 1H-01 | ★ | MANUAL | Go 确认：T-24h 阻断项全绿，发布范围冻结 | R-LEAD | 24h 签核记录 + `node scripts/release-day-check.mjs --phase pre-1h` 无阻断 FAIL | 任一红 → 不发布 |
| 发布前 1h | 1H-02 | ★ | MANUAL | 工作区干净、发布源 commit 记录 | R-BUILD | 自动 `REPO-02`；`git status --short; git rev-parse HEAD` | 清理或切回目标提交 |
| 发布前 1h | 1H-03 | ★ | MANUAL | 发布前快照最新（源码/发布树/线上 hash）且 dry-run 通过 | R-PLAT | `node scripts/rollback-publish.mjs snapshot --out docs/packaging/release-snapshots/<date>-<ver>-live.json`；`... rollback --snapshot <file> --dry-run` | 无可用快照/演练不通 → 不发布 |
| 发布前 1h | 1H-04 | ★ | MANUAL | 线上基线健康且与快照一致（回滚点可信） | R-TECH | 自动 `ONLINE-01`；`node scripts/rollback-publish.mjs probe --snapshot <file>` | 基线异常先查因，不叠加发布 |
| 发布前 1h | 1H-05 | — | MANUAL | 候选构建产物可发布（dist 完整、hash 资源存在） | R-BUILD | 自动 `DIST-01`（需 lead 完整工作区）；`npm run release:check` | 失败不发布 |
| 发布前 1h | 1H-06 | ★ | MANUAL | 发布锁空闲（无他人发布；旧锁 >10 分钟由脚本自动清） | R-BUILD | 自动 `PUBLISH-01`；`ls -la ../.publish.lock`（不得手删他人锁） | 等待/重试，不抢锁 |
| 发布前 1h | 1H-07 | — | MANUAL | 公告待发（已审计、未提前泄露）+ 社群/媒体时点对齐 | R-COMM | 定时/草稿确认；对照 24-08 审计记录 | 未确认不发 |
| 发布前 1h | 1H-08 | ★ | MANUAL | 值守与回滚执行人在线（R-LEAD/R-BUILD/R-TECH/R-CS） | R-LEAD | 内部群 @ 确认 + 电话可达；值守排班表在手 | 缺位补位或延期 |
| 发布前 1h | 1H-09 | ★ | MANUAL | 发布命令与提交说明就绪 | R-BUILD | `bash scripts/publish.sh "release: v0.4.x — <一句话>"`（[1/5]..[5/5] 全过） | 命令/分支不符先改，不盲发 |
| 发布前 1h | 1H-10 | — | MANUAL | 灰度/预览决策确认（CF Pages 无原生百分比灰度；preview 分支预发或直接全量） | R-PLAT | 对照 `docs/packaging/GRAY-RELEASE.md`；如需预发按其中「灰度 1 步」执行 | 按 lead 决策执行；无 preview 条件则直接全量并加强发布后 1h 值守 |
| 发布前 1h | 1H-11 | — | MANUAL | 客服/退款/已知问题模板在手 | R-CS | 打开 P-22/P-26 模板与 24-11 清单 | 未就绪不发公告 |
| 发布前 1h | 1H-12 | ★ | MANUAL | 红线复查：不 force push main、不提交 token/keystore、不手工删发布锁 | R-BUILD | 自动 `SECRETS-01` + 人工复核发布命令 | 违规则停手，由 lead 决策 |
| 发布中 | 0-01 | ★ | MANUAL | Go 确认：T-24h / T-1h 阻断项全绿 | R-LEAD | 签核记录/群内明确「执行」后才运行 publish.sh | 任一红 → 不发布 |
| 发布中 | 0-02 | ★ | MANUAL | 执行发布（仅 lead / 授权执行人） | R-BUILD + R-PLAT | `bash scripts/publish.sh "release: <版本说明>"`；观察 [1/5]..[5/5] 成功、push 输出；等待 CF 生效约 1 分钟 | 失败不公告；按回滚预案处置 |
| 发布中 | 0-03 | ★ | MANUAL | 记录发布树 commit 与线上 hash（发布后快照） | R-BUILD + R-PLAT | `git ls-remote <发布仓库> refs/heads/main`；`node scripts/rollback-publish.mjs snapshot --out docs/packaging/release-snapshots/<ver>-post.json` | 记录缺失不公告 |
| 发布中 | 0-04 | ★ | MANUAL | 线上冒烟：`/` `/scenes` `/shijing` `/yujian` 可开；标题 v0.4.x；资源 200；console 0 | R-TECH | 自动 `ONLINE-01`（或 `probe --snapshot <post>`）+ 浏览器冒烟单 10 项 | 失败立即回滚（ROLLBACK-PLAYBOOK R3/R4） |
| 发布中 | 0-05 | — | MANUAL | 首屏/移动复核：1440×900 与 390×844 无横向滚动/重叠、按钮可点 | R-TECH | DevTools 两视口截图；`document.documentElement.scrollWidth===innerWidth` | P0 回滚；P1 记录并决定热修 |
| 发布中 | 0-06 | ★ | MANUAL | 存档与缓存：新档可玩、旧档可读、断网有提示 | R-TECH | 手测三档/刷新续玩/旧档导入/断网刷新观察 | 回滚或热修 |
| 发布中 | 0-07 | — | MANUAL | 防白屏/兜底：缺素材不破版；BGM 缺失不报错 | R-TECH | 浏览器 console error=0；断网刷新观察兜底提示 | 回滚或热修 |
| 发布中 | 0-08 | — | MANUAL | 公告发出（仅通过 24-08 审计的版本） | R-COMM | 核对公告含反馈渠道与存档提示；发后记录链接 | 发错立即更正并记录（不悄悄删） |
| 发布中 | 0-09 | — | MANUAL | 媒体/商店素材仅用 READY 文件；视频 PENDING 不冒充成片 | R-PKG | 引用 P-20/P-25 清单；逐条核对 READY 状态 | 撤回未就绪素材 |
| 发布中 | 0-10 | — | MANUAL | 值守上线，记录首小时可观察项（工单/评论/报错） | R-CS + R-TECH | 值守日志开始记录（时间/渠道/现象/级别） | 按回滚判定线升级 |
| 发布中 | 0-11 | — | MANUAL | 商店/平台字段核对：价格/日期保持待定，不误填 | R-PKG + R-PLAT | 后台截图/记录；与 P-22 §9 一致 | 立即改回待定并记录 |
| 发布后 1h | +1H-01 | ★ | MANUAL | 线上持续健康：复查无 5xx/资源 404/版本回退 | R-TECH | `node scripts/release-day-check.mjs --phase post-1h --snapshot <post快照>`；`probe --snapshot <post>` | 阻断 FAIL → 按回滚判定线触发 R3/R4 |
| 发布后 1h | +1H-02 | — | MANUAL | 首小时监控：console/uncaught/network fail=0，反馈/工单/评论归类 P0/P1/P2 | R-CS + R-TECH | 观察点：反馈渠道、评论、工单、CF 分析；写入值守日志 | P0 立即升级 lead；P1 记负责人 |
| 发布后 1h | +1H-03 | ★ | MANUAL | P0/P1 分诊与回滚 vs 热修决策 | R-LEAD | 对照 `docs/packaging/ROLLBACK-PLAYBOOK.md` 判定线 + `docs/packaging/HOTFIX-SOP.md` | 任一 P0 触发 R3/R4；P1 走热修或记录绕过 |
| 发布后 1h | +1H-04 | — | MANUAL | 存档兼容：无新增坏档投诉；旧档可读 | R-TECH | `node scripts/test-save.mjs` + 手测旧档/导入；观察反馈渠道 | 修复或回滚 |
| 发布后 1h | +1H-05 | — | MANUAL | P0/P1 修复或回滚有验证记录 | R-TECH + R-LEAD | 每条 P0/P1 有现象/复现/负责人/处置/验证证据 | 未解决持续回滚/下线相关入口 |
| 发布后 1h | +1H-06 | — | MANUAL | 公告/已知问题同步：如有 P1/修复，发补充说明（不删错帖） | R-COMM | 公告链接 + 时间记录；与值守日志一致 | 补发更正 |
| 发布后 1h | +1H-07 | ★ | MANUAL | 发布记录表回填：版本/源码 commit/发布树/线上 hash/问题/公告/执行人 | R-BUILD | 按 P-09 §11 模板写入发布记录；引用本次快照 JSON | 未记录不关闭发布窗口 |
| 发布后 1h | +1H-08 | — | MANUAL | 48h 延续值守交接（R-CS/R-TECH/R-LEAD 可联系） | R-LEAD | 交接记录 + 联系表；下一班已知已知问题清单 | 缺交接升级 lead |
| 发布后 1h | +1H-09 | — | MANUAL | 客服/退款口径与授权/AI 披露抽查一致 | R-CS + R-LEGAL + R-PKG | 抽查首小时回复与公告：无未结清素材、AI 披露一致、无私下承诺 | 纠正口径并复审 |
| 发布后 1h | +1H-10 | — | MANUAL | 发布复盘启动：记录版本/commit/问题/是否回滚，安排 T+48 复盘 | R-LEAD | 复盘文档草稿/待办清单；更新 P-29/P-26/P-24 | 未复盘不关闭本轮 |

> 手填项默认 `MANUAL`，发布前由责任人逐项确认；可用 `--manual <json>` 回填（格式见脚本头注释）。

