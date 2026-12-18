# 发布日清单 · W6-11（P-29 可执行版）

> 上游：`docs/packaging/P-29-launch-checklist.md`（编号/语义/负责人角色沿用）、`P-09 §5.2`、`DISPATCH_W6_1_0RC.md` W6-11。
> 当前事实：**v0.4.0**（源码 `main`/`assist`=`d73fd8c`；发布树 `efbdd46`；线上 <https://xiuxian1-a10.pages.dev/>，`index-CKLlvKrh.js`/`index-C8bpnKBU.css`）。
> 口径说明：P-29 正文写于 W5（v0.3.0 + 旧数字 637/261,185/113…），本清单与脚本沿用其 **编号与要求**；版本/数字一律按 **R-18-06**（事件 687 / 心事 265 / 人物 44 / 账本 42 / 回响 46 / 图鉴 244·去重 190 / data 中文 324,488 / 40 世中位 118 卡·纯读 65 分·含决策 81 分）与当前 v0.4.0 执行。P-29 正文的旧口径回填归 W6-14。
> 只读：本清单不构建、不发布、不改线上；实际发布/回滚仍由 lead 按 P-09/`ROLLBACK-PLAYBOOK.md` 执行。

## 0. 怎么执行

```bash
# 全量检查（自动项 + 四段手填清单）；可指定阶段
node scripts/release-day-check.mjs --phase all \
  --url https://xiuxian1-a10.pages.dev/ \
  --snapshot docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json \
  --md out/release-day-<时间>.md

# 发布前 1h 快速复跑（可 --skip-tests，若 24h 内已跑完整回归）
node scripts/release-day-check.mjs --phase pre-1h --skip-tests
# Go/No-Go 严格签核：SKIP、未勾选手填、非阻断失败都算不通过
node scripts/release-day-check.mjs --phase all --strict --manual <手填.json>
```

- 手填 JSON：`{"24-01": true, "24-02": {"status":"PASS","owner":"lead","note":"..."}, "24-08":"N/A"}`；可用状态 `PASS` / `FAIL` / `N/A`。
- 自动项只读：语法/内容校验/回归测试/包装审计/线上探测/构建产物存在性（无 `dist/public` 的 clone 会 `SKIP`，**不算通过**，须在 lead 完整工作区复跑）。
- 状态语义：**PASS** 通过；**FAIL(★)** 阻断不得发布/公告，已上线按 `ROLLBACK-PLAYBOOK.md` 回滚；**WARN**（非 ★ 失败）记录由 lead 定；**SKIP** 环境缺前置不算通过；**MANUAL** 待责任人勾选；**N/A** 不适用（写原因）。
- 退出码：`0` 无阻断 FAIL（非 strict 下允许未手填）；`1` 有阻断 FAIL 或 strict 不通过；`2` 参数/运行错误。

## 1. 自动项（脚本只读执行）

| 编号 | 级别 | 检查 | 责任人 | 执行/观察 | 失败语义 |
|---|---|---|---|---|---|
| ENV-01 | — | Node ≥ 18 | R-BUILD | 脚本读 `process.version` | 阻断 |
| REPO-01 | ★ | 仓库/分支/HEAD 可读并留档 | R-BUILD | `git rev-parse HEAD; git branch --show-current` | 阻断 |
| REPO-02 | ★ | 工作区干净 | R-BUILD | `git status --porcelain` 为空 | 阻断 |
| REPO-03 | — | 源码基线是快照 `source_main` 的祖先 | R-BUILD | `git merge-base --is-ancestor <source_main> HEAD` | 非阻断（分支基线说明） |
| SECRETS-01 | ★ | 无 token/keystore/私钥/`.publish-token` 入库 | R-BUILD | 扫描工作区文件内容与文件名 | 阻断 |
| VERSION-01 | ★ | `package.json` = 快照版本；`legal-config.js` 读 `pkg.version` | R-BUILD | 脚本比对；`app-version.json` 为 Android 旧包（R-18-04） | 阻断 |
| SYNTAX-01 | ★ | `node --check` 全部 `src/*.js` | R-BUILD | 脚本逐个执行 | 阻断 |
| CONTENT-01 | ★ | `validate-content` ERROR 0（WARN 记录） | R-CONTENT | `node scripts/validate-content.mjs` | 阻断 |
| TESTS-01 | ★ | `test-*` + `check-chain` 全过（18 项） | R-CONTENT + R-TECH | 脚本逐个跑；`--skip-tests` 可跳（需 24h 内跑过） | 阻断 |
| PACKAGING-01 | ★ | 禁用词/旧数字/截图存在性 | R-PKG + R-CONTENT | `python3 docs/review/P-20/tools/check-w5-packaging.py` | 阻断 |
| DIST-01 | ★ | dist 首页/hash 资源/关键子页齐全 | R-BUILD | 需 lead 完整工作区；轻量 clone `SKIP` | 阻断（SKIP 不算通过） |
| PUBLISH-01 | ★ | 发布链约束齐全、回滚/检查脚本存在、发布锁空闲 | R-BUILD | 检查 `scripts/publish.sh` 与 `../.publish.lock` | 占用=阻断；旧锁=WARN |
| ROLLBACK-01 | ★ | 快照字段齐全（源码/发布树 head+previous/线上 hash）且 <24h | R-PLAT | `node scripts/rollback-publish.mjs snapshot ...` | 阻断；过期=WARN |
| ONLINE-01 | ★ | 线上首页/资源/关键 JS sha1/子页 200；版本一致；与快照一致 | R-TECH | `node scripts/rollback-publish.mjs probe --snapshot <快照>` | 阻断 |
| ONLINE-02 | ★ | 线上 `/scenes.js` 与本地 `dist/scenes.js` 逐字节一致（发布中/后） | R-TECH | 需 lead 完整工作区；clone `SKIP` | 阻断（SKIP 不算通过） |

## 2. 发布前 24h（T-24h）

> P-29 §2 的 T-72h 其余项在 24h 前须已为绿；以下合并了 72h 阻断项复核与 P-29 §3 全部 24h 项。

- [ ] **24-01 ★ 代码冻结**：除 P0 外无新提交，终版 commit 写入记录 — 负责人：`R-LEAD` — 验证：`git log -1 --oneline` + 冻结记录 — 不通过：回退到冻结 commit 或延期
- [ ] **24-02 ★ 终版构建重跑**（lead 完整工作区） — 负责人：`R-BUILD` — 验证：`npm run build:all && npm run clean:dist && npm run release:check`（退出码 0，记录 hash/大小） — 不通过：失败不发布；回退上次成功构建
- [ ] **24-03 产物核对**：主入口/子页/字体/许可齐全、无 404、标题 v0.4.x — 负责人：`R-BUILD` — 验证：`ls dist/index.html dist/scenes.html dist/shijing.html dist/yujian.html dist/petal2d.html dist/dungeon.html dist/panorama.html` + `npm run release:check` — 不通过：缺文件修复或延期
- [ ] **24-04 ★ 全流程预览 15 分钟 + V1/V2 关键项** — 负责人：`R-CONTENT` — 验证：浏览器 1440×900/390×844 走开场→首卡→账本→大限入口，console error=0 — 不通过：P0 阻断；P1 记录由 lead 定
- [ ] **24-05 ★ 存档回归**：新/旧/坏档、多槽、备份、刷新续玩；`SAVE_VERSION` 不降低 — 负责人：`R-TECH` — 验证：`node scripts/test-save.mjs` + 手测三档/导出导入；`grep -rn SAVE_VERSION src/` — 不通过：修不好延期，禁止降版本
- [ ] **24-06 弱网/离线/移动**：弱网不白屏、断网提示、390×844 5 分钟 — 负责人：`R-TECH` — 观察：DevTools Offline/Slow 3G 各一次；390×844 无横向滚动 — 不通过：P0 修复或延期
- [ ] **24-07 冒烟单定稿**：P-09 §5.2 十项 + 云游/后山/复盘入口 — 负责人：`R-LEAD` — 验证：对照 `docs/packaging/P-09-launch-runbook.md` §5.2 每项可判定 — 不通过：未定稿 No-Go
- [ ] **24-08 公告定稿并过审计** — 负责人：`R-PKG + R-COMM` — 验证：`python3 docs/review/P-20/tools/check-w5-packaging.py` + 人工查未定日期/价格/未实现功能 — 不通过：未复核不发
- [ ] **24-09 ★ 值守排班**：T-0 前 2 小时至 T+48h，R-LEAD/R-CS/R-TECH 可联系 — 负责人：`R-LEAD` — 观察：排班表 + 内部联系方式已发并确认收到 — 不通过：缺关键角色补位/延期
- [ ] **24-10 客服/退款路径核对**：P-22 §4 / P-26 §3 模板在手且入口可用 — 负责人：`R-CS` — 验证：实测客服入口/发信一封；退款只引 Steam 统一政策 — 不通过：未核对不发客服入口
- [ ] **24-11 已知问题清单**（版本/现象/绕过/负责人）随公告 — 负责人：`R-CONTENT + R-CS` — 验证：清单文件/公告附录；无则写「无」 — 不通过：未建清单不公告
- [ ] **24-12 危机升级链**：R-LEAD 统一对外发言人；P-26 §4 — 负责人：`R-LEAD` — 观察：内部可见、值守知晓（@ 全员确认） — 不通过：未确认不启动宣发
- [ ] **72-04 ★ 密钥与隐私检查**：无 token/keystore/玩家个人信息 — 负责人：`R-BUILD` — 验证：自动 `SECRETS-01` + `git diff --cached --name-only` 复核 — 不通过：清理并轮换，未完成不发布
- [ ] **72-10 ★ 授权台账 / BGM 0**：在包素材按 P-24 复核；BGM 文件 0 — 负责人：`R-LEGAL + R-PKG` — 验证：完整工作区 `find public/assets/voice -type f` 仅 1 个 CC0 sfx；BGM 0；对照 P-24 §1/§2 — 不通过：未结清素材替换/下线
- [ ] **72-11 ★ AI 披露统一**：商店/媒体/客服/公告用 P-02 §4-Q7 / P-04 §2 全文 — 负责人：`R-PKG` — 验证：逐字比对（含运行时无模型、无真人配音/克隆等） — 不通过：改回统一原文
- [ ] **72-12 ★ 商店/宣发素材实机核验**：14 条卖点 × 1440/390 = 28 张存在且尺寸正确 — 负责人：`R-PKG` — 验证：对照 P-20/P-27 清单与 `docs/review/P-20` 截图 — 不通过：缺图/假图/旧图撤下
- [ ] **72-13 禁用词/旧数字审计**：只用 R-18-06 口径 — 负责人：`R-PKG + R-CONTENT` — 验证：自动 `PACKAGING-01` + 人工复核公告/商店/客服 — 不通过：删改后再发
- [ ] **72-17 定价/折扣/地区**只用 lead 拍板值；未拍板保持待定 — 负责人：`R-LEAD` — 验证：核对 P-22 §9 — 不通过：不自行填价
- [ ] **72-18 公告三版 + 客服/退款/差评/危机模板分发** — 负责人：`R-COMM + R-CS` — 验证：内部可见、确认收到 — 不通过：未备齐不对外发公告
- [ ] **72-19 客服渠道可收信/可访问**，实测一封 — 负责人：`R-CS` — 验证：实测发信/表单；未定邮箱不编造 — 不通过：只导可用渠道/标 N/A
- [ ] **72-20 ★ 回滚点与权限（网页）**：源码/发布树/线上快照已记录，CF 权限可用 — 负责人：`R-PLAT + R-LEAD` — 验证：自动 `ROLLBACK-01`；现场确认 CF Pages 控制台/API 权限 — 不通过：无回滚点/权限不发布
- [ ] **72-22 ★ 回滚演练（只读 dry-run）** — 负责人：`R-LEAD + R-PLAT` — 验证：`node scripts/rollback-publish.mjs rollback --snapshot <快照> --dry-run`，确认远端 main 未变 — 不通过：演练不通修流程/延期
- [ ] **72-23 三档与移动走查** 1440×900 / 390×844 关键页 — 负责人：`R-TECH` — 验证：截图/记录；`scrollWidth==innerWidth` — 不通过：P0 修复或延期
- [ ] **72-24 音频现状核对**：设置可关/调音量；BGM 0 不报错；开箱 CC0 音效正常 — 负责人：`R-TECH` — 观察：浏览器静音/耳机/缺失文件场景 + console error=0 — 不通过：修兜底或回退音频接线
- [ ] **72-25 ★ T-24h Go/No-Go 签核**：所有 ★ 为绿，风险清单确认 — 负责人：`R-LEAD` — 验证：本脚本 `--strict` 输出 + 风险清单签字 — 不通过：任一 ★ 红 → 延期/降范围

## 3. 发布前 1h（T-1h）

- [ ] **1H-01 ★ Go 确认**：T-24h 阻断项全绿，发布范围冻结 — 负责人：`R-LEAD` — 验证：24h 签核记录 + `node scripts/release-day-check.mjs --phase pre-1h` 无阻断 FAIL — 不通过：任一红不发布
- [ ] **1H-02 ★ 工作区干净、发布源 commit 记录** — 负责人：`R-BUILD` — 验证：自动 `REPO-02`；`git status --short; git rev-parse HEAD` — 不通过：清理或切回目标提交
- [ ] **1H-03 ★ 发布前快照最新且 dry-run 通过** — 负责人：`R-PLAT` — 验证：`node scripts/rollback-publish.mjs snapshot --out docs/packaging/release-snapshots/<date>-<ver>-live.json`；`... rollback --snapshot <file> --dry-run` — 不通过：无快照/演练不通不发布
- [ ] **1H-04 ★ 线上基线健康且与快照一致** — 负责人：`R-TECH` — 验证：自动 `ONLINE-01`；`node scripts/rollback-publish.mjs probe --snapshot <快照>` — 不通过：基线异常先查因，不叠加发布
- [ ] **1H-05 候选构建产物可发布**（dist 完整、hash 资源存在） — 负责人：`R-BUILD` — 验证：自动 `DIST-01`（lead 完整工作区）；`npm run release:check` — 不通过：失败不发布
- [ ] **1H-06 ★ 发布锁空闲**（旧锁 >10 分钟由脚本清；不手删他人锁） — 负责人：`R-BUILD` — 验证：自动 `PUBLISH-01`；`ls -la ../.publish.lock` — 不通过：等待/重试，不抢锁
- [ ] **1H-07 公告待发**（已审计、未提前泄露）+ 社群/媒体时点对齐 — 负责人：`R-COMM` — 验证：定时/草稿确认 + 对照 24-08 审计记录 — 不通过：未确认不发
- [ ] **1H-08 ★ 值守与回滚执行人在线**（R-LEAD/R-BUILD/R-TECH/R-CS） — 负责人：`R-LEAD` — 观察：内部群 @ 确认 + 电话可达 — 不通过：缺位补位或延期
- [ ] **1H-09 ★ 发布命令与提交说明就绪** — 负责人：`R-BUILD` — 验证：`bash scripts/publish.sh "release: v0.4.x — <一句话>"`（[1/5]..[5/5] 全过） — 不通过：命令/分支不符先改
- [ ] **1H-10 灰度/预览决策确认**（CF Pages 无原生百分比灰度；preview 预发或直接全量） — 负责人：`R-PLAT` — 验证：对照 `docs/packaging/GRAY-RELEASE.md`；预发用 `scripts/preview-publish.mjs` — 不通过：按 lead 决策执行；无 preview 则全量并加强 1h 值守
- [ ] **1H-11 客服/退款/已知问题模板在手** — 负责人：`R-CS` — 验证：打开 P-22/P-26 模板与 24-11 清单 — 不通过：未就绪不发公告
- [ ] **1H-12 ★ 红线复查**：不 force push main、不提交 token/keystore、不手删发布锁 — 负责人：`R-BUILD` — 验证：自动 `SECRETS-01` + 人工复核发布命令 — 不通过：违规则停手由 lead 决策

## 4. 发布中（T-0）

- [ ] **0-01 ★ Go 确认**：T-24h / T-1h 阻断项全绿 — 负责人：`R-LEAD` — 验证：签核记录/群内明确「执行」后才运行 publish.sh — 不通过：任一红不发布
- [ ] **0-02 ★ 执行发布**（仅 lead / 授权执行人） — 负责人：`R-BUILD + R-PLAT` — 验证：`bash scripts/publish.sh "release: <版本说明>"`；观察 [1/5]..[5/5] 成功、push 输出；等 CF 生效约 1 分钟 — 不通过：失败不公告；按回滚预案处置
- [ ] **0-03 ★ 记录发布树 commit 与线上 hash（发布后快照）** — 负责人：`R-BUILD + R-PLAT` — 验证：`git ls-remote <发布仓库> refs/heads/main`；`node scripts/rollback-publish.mjs snapshot --out docs/packaging/release-snapshots/<ver>-post.json` — 不通过：记录缺失不公告
- [ ] **0-04 ★ 线上冒烟**：`/` `/scenes` `/shijing` `/yujian` 可开；标题 v0.4.x；资源 200；console 0 — 负责人：`R-TECH` — 验证：自动 `ONLINE-01`（`probe --snapshot <post>`）+ 浏览器冒烟单 10 项（P-09 §5.2） — 不通过：立即回滚（`ROLLBACK-PLAYBOOK.md` R3/R4）
- [ ] **0-05 首屏/移动复核** 1440×900 与 390×844 无横向滚动/重叠、按钮可点 — 负责人：`R-TECH` — 观察：DevTools 两视口截图；`document.documentElement.scrollWidth===innerWidth` — 不通过：P0 回滚；P1 记录并决定热修
- [ ] **0-06 ★ 存档与缓存**：新档可玩、旧档可读、断网有提示 — 负责人：`R-TECH` — 观察：手测三档/刷新续玩/旧档导入/断网刷新 — 不通过：回滚或热修
- [ ] **0-07 防白屏/兜底**：缺素材不破版；BGM 缺失不报错 — 负责人：`R-TECH` — 观察：console error=0；断网刷新兜底提示 — 不通过：回滚或热修
- [ ] **0-08 公告发出**（仅通过 24-08 审计的版本） — 负责人：`R-COMM` — 验证：核对公告含反馈渠道与存档提示；记录公告链接 — 不通过：发错立即更正并记录（不悄悄删）
- [ ] **0-09 媒体/商店素材仅用 READY 文件**；视频 PENDING 不冒充成片 — 负责人：`R-PKG` — 验证：引用 P-20/P-25 清单逐条核对 READY 状态 — 不通过：撤回未就绪素材
- [ ] **0-10 值守上线，记录首小时可观察项**（工单/评论/报错） — 负责人：`R-CS + R-TECH` — 观察：值守日志开始记录（时间/渠道/现象/级别） — 不通过：按回滚判定线升级
- [ ] **0-11 商店/平台字段核对**：价格/日期保持待定，不误填 — 负责人：`R-PKG + R-PLAT` — 验证：后台截图/记录；与 P-22 §9 一致 — 不通过：立即改回待定并记录

## 5. 发布后 1h（T+1h）

- [ ] **+1H-01 ★ 线上持续健康**：复查无 5xx/资源 404/版本回退 — 负责人：`R-TECH` — 验证：`node scripts/release-day-check.mjs --phase post-1h --snapshot <post快照>`；`probe --snapshot <post>` — 不通过：阻断 FAIL → 按判定线触发 R3/R4
- [ ] **+1H-02 首小时监控**：console/uncaught/network fail=0，反馈/工单/评论归类 P0/P1/P2 — 负责人：`R-CS + R-TECH` — 观察：反馈渠道、评论、工单、Cloudflare 分析；写入值守日志 — 不通过：P0 立即升级 lead；P1 记负责人
- [ ] **+1H-03 ★ P0/P1 分诊与回滚 vs 热修决策** — 负责人：`R-LEAD` — 验证：对照 `docs/packaging/ROLLBACK-PLAYBOOK.md` 判定线 + `docs/packaging/HOTFIX-SOP.md` — 不通过：任一 P0 触发 R3/R4；P1 热修或记录绕过
- [ ] **+1H-04 存档兼容**：无新增坏档投诉；旧档可读 — 负责人：`R-TECH` — 验证：`node scripts/test-save.mjs` + 手测旧档/导入；观察反馈渠道 — 不通过：修复或回滚
- [ ] **+1H-05 P0/P1 修复或回滚有验证记录** — 负责人：`R-TECH + R-LEAD` — 观察：每条 P0/P1 有现象/复现/负责人/处置/验证证据 — 不通过：未解决持续回滚/下线相关入口
- [ ] **+1H-06 公告/已知问题同步**（如有 P1/修复，发补充说明，不删错帖） — 负责人：`R-COMM` — 验证：公告链接 + 时间记录；与值守日志一致 — 不通过：补发更正
- [ ] **+1H-07 ★ 发布记录表回填**：版本/源码 commit/发布树/线上 hash/问题/公告/执行人 — 负责人：`R-BUILD` — 验证：按 P-09 §11 模板写入发布记录并引用本次快照 JSON — 不通过：未记录不关闭发布窗口
- [ ] **+1H-08 48h 延续值守交接** — 负责人：`R-LEAD` — 观察：交接记录 + 联系表；下一班已知已知问题清单 — 不通过：缺交接升级 lead
- [ ] **+1H-09 客服/退款口径与授权/AI 披露抽查一致** — 负责人：`R-CS + R-LEGAL + R-PKG` — 观察：抽查首小时回复与公告：无未结清素材、AI 披露一致、无私下承诺 — 不通过：纠正口径并复审
- [ ] **+1H-10 发布复盘启动**：记录版本/commit/问题/是否回滚，安排 T+48 复盘 — 负责人：`R-LEAD` — 验证：复盘文档草稿/待办清单；更新 P-29/P-26/P-24 — 不通过：未复盘不关闭本轮

> T+48h 的 P-29 §4.2 项（+48-01..08：反馈归类、P0/P1 处理、存档复查、客服抽查、授权复查、公告同步、复盘）由 `+1H-02/03/04/05/06/08/09/10` 承接并延续到 48h。

## 6. 发布记录模板（P-09 §11）

```text
版本：vX.Y · 日期：YYYY-MM-DD HH:MM（Asia/Shanghai）
发布 commit：<发布仓库 sha> · 源码 commit：<src sha>
快照：docs/packaging/release-snapshots/<file>.json（线上 index hash + scenes/shiijing/yujian sha1）
构建：build:all ✔ / clean:dist ✔ / release:check ✔（末行：全部通过）
回归：release-day-check（自动项全 PASS；手填已勾）
冒烟：10/10 ✔（异常项：无）
回滚点：上一发布树 <sha>（可 `rollback --snapshot <file> --dry-run`）
已知问题：<1–3 条>
公告：<链接>
执行人：lead
```

## 7. 残留 / 待 lead 定

1. 负责人人选（R-BUILD/R-TECH/R-CS/R-COMM/R-PLAT/R-LEGAL 除默认 lead 外均为占位）。
2. 发布窗口、时区口径（默认 Asia/Shanghai）与是否要求灰度预发。
3. P-29 正文旧版本/旧数字由 W6-14 统一回填；本清单以 R-18-06/0.4.0 为准（是否要求同批修改 P-29 正文）。
4. 客服渠道/公告平台/联系邮箱未定（模板占位，不编造）。
5. 是否把 `release-day-check.mjs` 纳入 CI 或人工发布必跑（当前为本地只读脚本）。
