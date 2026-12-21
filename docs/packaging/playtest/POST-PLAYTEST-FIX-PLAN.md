# 《灵墟》1.0.0 试玩后修复预案（severity / 1.0.1 hotfix / 反馈→卡票）

> 卡号：W8-C4 · 2026-12-19 · 1.0.0 发售收口（批 1）
> 状态：**真人试玩 0/5（等用户）**；本文件是**可照做的预案**，尚未执行；**不预写任何修复代码/补丁**。
> 衔接：`docs/packaging/RELEASE-DAY-QUICK-CARD.md`（W8-A7 v2）、`docs/packaging/HOTFIX-SOP.md`、`docs/packaging/ROLLBACK-PLAYBOOK.md`、`docs/packaging/release-snapshots/ROLLBACK-TARGETS-1.0.0.md`、`docs/packaging/P-21-playtest-kit.md`（W8-C1）、`docs/review/w8/playtest/`（W8-C3）。
> 口径：对外数字只用 R-19-01；AI 披露按 R-19-03 如实写；不写与事实不符的美术/音频来源表述。AI 不伪造试玩数据。

---

## 0. 适用范围与红线

1. **触发时机**：用户组织 5 人试玩（W8-C1 执行包）收回观察表/问卷/同意书后，交 lead+team 分诊；或 1.0.0 上线后收到真人反馈时。
2. **修复边界**（R-19-04）：只修阻断与体验高优；**不新增大系统/新内容/新依赖**；新玩法建议进 1.1 路线图（W8-E2），不进 1.0.1。
3. **不预写代码**：本文只给分级、决策、流程、命令与卡票模板，不含任何补丁/源码改动。
4. **谁拍板**：定级与回滚/热修选择由 **R-LEAD** 最终拍板；未经 lead 明确指令不发布、不推 main/integration、不 force push；R-BUILD 执行发布、R-TECH 复现验证、R-PLAT 快照/CF、R-LEGAL/R-PKG 涉合规/文案会签（角色定义见 `HOTFIX-SOP.md` §0）。
5. **证据与隐私**：每条问题必须能追溯到编号/时间/原话或画面；原始材料只留主持人本机，仓库只收去标识内容；不编造复现或数据。
6. **状态**：在真人记录回收前，本预案所有执行项保持「等用户 / 未触发」。

---

## 1. Severity 分级（落得到具体例子）

> 定级只看玩家可见现象、复现性与影响，不看问卷主观分高低；同一问题取最高影响级别；只有满足 Blocker 定义才升 Blocker。
> 决策原则：**先止血、再修；最小改动；可回滚；不夹带新功能。**

| 级别 | 定义 | 具体例子 | 目标动作 / 时限 | 发布决策 |
|---|---|---|---|---|
| **Blocker（P0）** | 无法开始/无法继续且无绕过；崩/白屏/核心页面不可用；存档丢失/损坏/旧档读不了；版本或包错误；合规/隐私/授权事故 | 打开首页白屏或持续 5xx；点击「启航」无反应/崩溃；游玩中 `pageError`/卡死无法继续；**丢档**、坏档、旧档读不了、导入导出导致进度丢失、降低 `SAVE_VERSION`；误发旧包/禁音频/未授权素材；未同意录屏、个人信息泄露；版本号与发布包不一致 | **立即分诊**；1.0.0 未上线→阻断发布并修；已上线→按 W8-A7 §1/§2 **先回滚**（R3/R4，回 1.0-rc2 `b0a83c9`）；单入口阻断可评估 R2 下线该入口；存档/合规类必须 R-LEGAL/R-PKG 会签 | 未清零不得发布；已上线 P0 先回滚再修，「30 分钟内不能修」必须回滚 |
| **High（P1）** | 卡关/明显影响完成或理解的体验问题；关键入口或主路径受阻但有绕过；非丢档的存档辅助功能异常；高优先体验缺陷 | **卡关**：能操作但不知道下一步，需主持人提示/乱点/重开才能继续（观察表卡点 L2/L3，可复现）；首 10 分钟主路径卡住；关键入口找不到/主路径文案误导；非丢档的导入导出失败/刷新续玩异常但已有绕过；全无声或音频异常明显影响体验；重复出现的理解障碍 | 1.0.0 未上线→尽量在 1.0.0 内最小修复，否则 lead 决定首日 1.0.1；已上线→**1.0.1 hotfix**，72h 窗口内（W8-A7 §3 / HOTFIX-SOP §2）；R-LEAD 批准 + R-TECH 验证 | 未上线：Blocker=0 后由 lead 决定 High 是否阻断；已上线：1.0.1 必含或书面说明不修原因 |
| **Medium（P2）** | 不阻断完成的体验/文案/视觉/音频瑕疵 | 错别字、术语不一致、字号偏小、局部布局拥挤、偶发卡顿、音量不平衡、提示文案不清晰但不影响继续、非关键文案生硬 | 合批进 1.0.1 或下一常规版本；不单独热修；记录证据与位置 | 不阻断发布/回滚；清单披露 |
| **Low（P3）** | 个人偏好、打磨项、新功能/新系统/内容扩展建议 | 配色偏好、动画手感偏好、希望增加联机/更多结局/新玩法/新系统、云存档等未列入 1.0.0 的需求 | 记录进 1.1 路线图（W8-E2）；**不进 1.0.1**；不向玩家承诺日期/内容 | 不阻断；对外如实说「已记录，不承诺」 |

**边界判定速查**

| 玩家现象 | 初判 | 依据/说明 |
|---|---|---|
| 崩溃 / 白屏 / 核心页面 5xx / 卡死无法继续 | **Blocker** | 无法继续且无绕过；已上线走回滚 |
| 丢档 / 坏档 / 旧档读不了 / 导入导出丢进度 | **Blocker** | 存档语义；不得用「清缓存」让玩家掩盖 |
| 卡关（需提示/乱点/重开才能过，能操作） | **High** | 卡关=High；若连操作都无响应/白屏则升 Blocker |
| 找不到入口但有其他路径可完成 | **High**（多人/首 10 分钟优先）或 Medium（个别、有明确替代） | 由 lead 按影响人数与首段路径拍板 |
| 错别字/措辞不一致 | **Medium** | 不影响完成；合批修 |
| 音量/音效偏好、配色偏好 | **Low**（若全无声影响体验则 High） | 观感/偏好进批次或路线图 |
| 「希望加联机/3D/新系统/新结局」 | **Low → 1.1** | 不进 1.0.1；不暗示已计划 |

> 定级红线：**隐私/同意/授权/合规**一律按 Blocker 处理；**任何丢档/坏档**一律 Blocker；**不得**用「只影响一处」跳过 `test-save`。

---

## 2. 分诊流程（反馈回收 → 决策 → 修复）

### 2.1 时间线

| 阶段 | 时间 | 做什么 | 输出 |
|---|---|---|---|
| 回收 | 每场后 24h 内 / 收齐 5 份后 | 按 W8-C1 归档 `P01`–`P05`；匿名检查；填汇总 CSV | 去标识观察表/问卷/汇总（未收齐保持 `BLOCKED`） |
| 立即止血 | 发现 Blocker 后 2h 内 | 若 1.0.0 已上线：立即通知 R-LEAD，按 W8-A7 §1/§2 判定回滚 R3/R4 或单入口 R2；保留证据（版本、URL、浏览器、视口、控制台/截图、原话）；**不要让玩家清缓存** | 事件记录 `INC-YYYYMMDD-NN`（HOTFIX-SOP §6.1 模板） |
| 汇总去重 | T+24h | 把原始反馈归并成问题条目；同问题合并；每条有证据；按 §1 初判级别 | 问题清单 + 卡票（§4） |
| 分诊会 | T+24–48h | lead + team（R-TECH/R-BUILD/R-PKG/R-LEGAL 按需）确认级别、owner、目标版本与处置路径（回滚/热修/1.0.0 内修/1.1/观察） | 分诊签核表；1.0.0 Go/No-Go 或 1.0.1 范围 |
| 修复与验证 | 见 §3 | 只做最小改动；跑门禁与目标项复测 | 修复报告 + 门禁输出 + 回归记录 |
| 关闭/转后续 | 上线验证后 | 验证通过关闭；未修项写明原因与目标版本（1.0.1/1.1） | 发布记录/已知问题/公告 |

### 2.2 发布决策矩阵（与 W8-A7 对齐）

| 场景 | Blocker | High | Medium / Low |
|---|---|---|---|
| **1.0.0 尚未发布** | 阻断发布；lead 决定修复后重发；不得用 rc.2 冒充 1.0.0 | lead 决定：尽量 1.0.0 内修，或记录后首日 1.0.1 | 记录；可进 1.0.1 合批；Low 进 1.1 |
| **1.0.0 已上线** | 按 W8-A7 §2 先回滚到 1.0-rc2（`b0a83c9`），或按 §1 评估单入口 R2；再修 | 按 W8-A7 §3 走 1.0.1 hotfix（72h 窗口内） | 记录；合批进 1.0.1 或常规版本；Low 进 1.1 |
| **回滚也无法恢复/授权合规事故** | R4 紧急撤下相关页面/包体并公告（W8-A7 §1 / ROLLBACK-PLAYBOOK §1） | — | — |

> **与 W8-A7 的对应关系（不冲突）**：
> - 判定线：`RELEASE-DAY-QUICK-CARD.md` §1（P0→先回滚 R3/R4；P1→热修 R1；单入口→R2；P2 观察）与本文件 §1 一致。
> - 回滚：`RELEASE-DAY-QUICK-CARD.md` §2（1.0.0→1.0-rc2 `b0a83c94a816d6a41aee7f33d56d11e493ceecc6`；深回滚→0.3.1 `fb93cd5`）；rc2 发布仓库实测为 `b0a83c9`，派单/裁决所写 `2d5c76b` 是源码提交，差异见 `ROLLBACK-TARGETS-1.0.0.md` §2（待 lead 确认，不伪造）。
> - 热修：`RELEASE-DAY-QUICK-CARD.md` §3 / `HOTFIX-SOP.md` §2 的最短路径、72h 窗口、审批与回滚触发条件，本文件 §3 直接沿用。
> - 1.0.0 正式发布树/线上 hash/快照：由 lead 发布时回填 `RELEASE-DAY-QUICK-CARD.md` §0.1；本文件不预设未知 hash。

---

## 3. 1.0.1 hotfix 流程（衔接 W8-A7）

> 适用：1.0.0 已上线后修 High（P1）与合批 Medium；或 lead 决定把试玩必改项作为 1.0.1 发布。若发现 Blocker 且 1.0.0 已上线，**先按 §2 回滚/止血**，再进入本流程。
> 原则：**最小改动；不改存档结构/不降 `SAVE_VERSION`/不改存档 key/不改路由/不加功能/不加依赖**；热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）同一时间只允许一个热修分支持有。

### 3.1 角色与审批（沿用 HOTFIX-SOP §0）

| 环节 | 负责人 | 职责 |
|---|---|---|
| 定级/回滚 vs 热修拍板/对外口径 | **R-LEAD** | 唯一定级与放行 |
| 复现/修复/验证 | R-TECH（及 owner） | 复现、最小修复、目标项复测、受影响回归 |
| 门禁/构建/发布 | R-BUILD（默认 lead） | `build:all` → `clean:dist` → `release:check` → `publish.sh` |
| 快照/CF/回滚权限 | R-PLAT（默认 lead） | `rollback-publish.mjs snapshot/rollback/probe` |
| 客服/公告 | R-CS / R-COMM | 24h 响应模板、已知问题与更正 |
| 涉合规/授权/存档/对外文案 | R-LEGAL / R-PKG | 必须会签 |
| 试玩记录与卡票归档 | 团队/lead 指派 | §4 卡票、去标识汇总 |

### 3.2 最短路径（照抄命令，仅 R-BUILD/R-LEAD 发布）

```bash
# 0) 发布前快照（只读；在 lead 完整工作区 / 仓库根目录执行）
node scripts/rollback-publish.mjs snapshot \
  --out docs/packaging/release-snapshots/$(date +%F)-hotfix-pre.json
# 记录该快照的 release_tree.head 作为失败回滚目标

# 1) 从最新主线切 hotfix 分支（生产源=1.0.0 实际发布源码；不直接改 main/integration）
git fetch origin
git switch -c hotfix/$(date +%Y%m%d)-<slug> origin/main
#    如 origin/main 与 1.0.0 实际发布源码不同，以 W8-A7 §0.1 回填的 1.0.0 源码 commit 为准并在报告写清

# 2) 最小改动（只改问题相关文件；写入修复报告/验证记录）
#    - 不预写/不夹带：不改存档结构/不降 SAVE_VERSION/不改存档 key/不改路由/不加功能/不改依赖
#    - 涉 1.0.1 版本号：由 lead/R-BUILD 按 W8-A1 同一口径统一更新 package.json、app-version.json、
#      CHANGELOG、RELEASE-NOTES-1.0.1.md，并通过 release:check 版本断言（本预案不预写代码）
#    - 热文件一次只允许一个 hotfix 分支持有

# 3) 最低门禁（全部留输出；任一项失败不发布）
node --check src/*.js
node scripts/validate-content.mjs          # ERROR 0；既有 2 WARN 记录
node scripts/test-save.mjs                 # 存档
node scripts/test-ledger.mjs               # 账本 222
node scripts/test-endings.mjs              # 结局 107/0
node scripts/test-first-hour.mjs           # 首小时 88/0/1（既有 WARN 记录）
node scripts/test-fates.mjs                # 命数 87/0（按改动相关）
node scripts/check-chain.mjs               # 链 OK
# 按改动加跑受影响子系统：
# test-actions / test-alchemy / test-duel / test-codex / test-shijing / test-yujian /
# test-economy / test-breaking / test-heartdemon / test-risk / test-goals / test-probe-html
# 若 W8-A4 已合入：node scripts/metrics-content.mjs --gate（应为全 PASS）
# 文档/包装/文案改动：python3 docs/review/P-20/tools/check-w5-packaging.py

# 4) 提交（不提交 node_modules/dist/release/token）
git add <只加改动文件 + 报告>
git commit -m "fix(hotfix): <一句话说明玩家可见修复>"
git status --short                         # 应为空

# 5) lead 完整工作区最终门禁（本卡不代跑；失败不发布）
npm run build:all && npm run clean:dist && npm run release:check
node scripts/release-day-check.mjs --phase pre-1h --snapshot <hotfix-pre快照> --skip-tests

# 6) 发布（仅 R-BUILD/R-LEAD；发布锁由 publish.sh 管理，不手删锁）
bash scripts/publish.sh "hotfix: 1.0.1 <一句话说明>"
#    等 Cloudflare 生效约 1 分钟

# 7) 上线后验证 + 快照/记录
node scripts/rollback-publish.mjs probe --url https://xiuxian1-a10.pages.dev/
node scripts/rollback-publish.mjs snapshot \
  --out docs/packaging/release-snapshots/$(date +%F)-hotfix-post.json
node scripts/release-day-check.mjs --phase during --snapshot <hotfix-post快照> --skip-tests
```

### 3.3 上线后冒烟与验收（全部通过才算修复完成）

- [ ] 受影响项：按卡票验收标准做修复前后对比（截图/记录/控制台 error=0）。
- [ ] 核心页：`/`、`/scenes`、`/shijing`、`/yujian`、`/petal2d`、`/dungeon`、`/panorama` 200，关键 JS 非 SPA 回退 HTML。
- [ ] 版本：页脚/标题显示 `v1.0.1`；`probe` 记录新入口 JS/CSS 与关键 JS sha1。
- [ ] 视口：1440×900 与 390×844 无横向滚动/重叠；console error=0、uncaught=0、network fail=0。
- [ ] 存档：新档、旧档、坏档、刷新续玩、导出/导入（如涉存档）通过；`SAVE_VERSION` 未降低。
- [ ] 合规：未引入未结清素材；BGM/禁音频仍符合断言；AI 披露未变。
- [ ] 记录：发布记录已回填；快照 post 已保存；卡票状态更新为「已验证/已关闭」。
- [ ] 公告：按 `HOTFIX-SOP.md` §6 / `RELEASE-DAY-QUICK-CARD.md` §4 发一句话说明修了什么（不写「优化体验」这类空话）。

### 3.4 热修失败时的回滚（与 W8-A7 一致）

满足任一即**停止热修并立即回滚到 `hotfix-pre` 快照的 `release_tree.head`**（不叠加第二个 hotfix）：

- 新热修引入 Blocker/P0、核心页面白屏或 5xx 持续 >5 分钟；
- 存档坏/丢档/旧档读不了且 30 分钟内无法修复；
- 授权/合规投诉且素材未替换；
- 误发旧包/错包/禁音频；
- 发布树或线上内容与验证包不一致。

```bash
# 失败回滚（在 lead 完整工作区；不 force、不手删锁）
node scripts/rollback-publish.mjs rollback --to <hotfix-pre 快照 release_tree.head> --dry-run
node scripts/rollback-publish.mjs rollback --to <hotfix-pre 快照 release_tree.head>
node scripts/rollback-publish.mjs probe --url https://xiuxian1-a10.pages.dev/
```

> 若 1.0.0 上线即发现 Blocker（尚未做任何 hotfix）：直接走 `RELEASE-DAY-QUICK-CARD.md` §2 回滚到 1.0-rc2 `b0a83c94a816d6a41aee7f33d56d11e493ceecc6`；必要时深回滚 0.3.1 `fb93cd5`（先公告让玩家导出/保留 localStorage，避免丢失 1.0.0 新档）。
> **禁止**：force push main、手删 `.publish.lock`、删除日志/证据、把 token/keystore 写入仓库/文档/聊天、未经 lead 指令发布、推 main/integration。

---

## 4. 反馈 → 卡票模板

### 4.1 第一步：原始反馈登记（主持人/团队誊抄；去标识）

> 只登记编号与事实，不写评价；同一现象可暂记多行，分诊时再合并。原始材料只留主持人本机。

| 编号 | 来源（P0x/观察表/问卷题号/录屏） | 原话或现象（逐字） | 画面/步骤 | 时间点 | 环境（版本/运行方式/浏览器/视口） | 证据路径（去标识） | 初步级别 | 去重关联卡号 | 备注 |
|---|---|---|---|---|---|---|---|---|---|
|  |  |  |  |  |  |  |  |  |  |

### 4.2 第二步：单问题卡票模板（复制即用；每问题 1 张）

```text
卡号：W8-PT-001
标题：[Blocker/High/Medium/Low][区域] 一句话现象（例：[High][首段] 某一步需要提示才能继续）

来源：P__ / 观察表 / 问卷第__题 / 录屏（仅另签同意）
影响：__ / __ 有效样本；是否首 10 分钟：是/否；是否阻断完成：是/否
级别：Blocker / High / Medium / Low
定级依据：对应 POST-PLAYTEST-FIX-PLAN.md §1 的________条（例：卡关=High；崩溃/丢档=Blocker）

现象（玩家可见）：
期望：
复现步骤：
  1.
  2.
  3.
环境：版本号 v____ / 运行方式 线上/离线 / 浏览器____ / 视口____×____ / 设备____ / 存档状态____
证据（去标识）：截图/录屏文件名____；控制台错误____；原话（逐字）____
已尝试绕过：无 / 清空？禁止；临时办法：____

处置决策：□ 1.0.0 阻断发布 □ 1.0.1 hotfix □ 先回滚再修 □ 单入口下线 R2 □ 1.1 路线图 □ 观察
Owner：lead 指派（R-TECH / R-CONTENT / R-PKG / R-LEGAL / R-BUILD）
目标版本：1.0.0 / 1.0.1 / 1.1
验收标准（可验证）：
回归范围（测试命令 + 手工冒烟）：
状态：待复现 / 已确认 / 修复中 / 待验证 / 已关闭 / 转 1.1
```

**填写要求**

- 标题格式统一 `[级别][区域] 现象`；卡号顺序 `W8-PT-001` 起。
- 「证据」只写去标识路径/原话；不贴真实姓名/联系方式/未同意录屏。
- 「级别」必须引用 §1 定义；变更级别需 lead 在分诊表签字并写原因。
- 「验收标准」必须可复现、可验证（例：同一设备/视口下按步骤不再出现；不是「优化体验」）。
- Low/新功能建议→目标版本写 `1.1`，不写入 1.0.1 范围。

### 4.3 第三步：分诊签核表（lead 主持）

| 级别 | 数量 | 卡号列表 | 是否阻断 1.0.0 / 需回滚 | Owner | 目标版本（1.0.0/1.0.1/1.1） | 状态 |
|---|---:|---|---|---|---|---|
| Blocker |  |  |  |  |  |  |
| High |  |  |  |  |  |  |
| Medium |  |  |  |  |  |  |
| Low |  |  |  |  |  |  |

```text
分诊结论（lead 签核）：
- Blocker 清零？□ 是 □ 否 → 未清零不得发布；已上线按 W8-A7 回滚/止血。
- 1.0.0 发布决定：□ GO □ NO-GO（原因：________）□ 先回滚再修
- 1.0.1 范围：只含 Blocker 修后回归 + High + 合批 Medium；无新功能/新系统。
- 输出物：修复分支 hotfix/____；门禁记录；回归记录；公告口径（R-COMM）。
- 签核：R-LEAD ____ / R-TECH ____ / R-BUILD ____ / R-PKG ____ / R-LEGAL ____；日期 ____。
```

### 4.4 报告与追踪

- 每张卡状态变化当天更新：`待复现 → 已确认 → 修复中 → 待验证 → 已关闭 / 转 1.1`。
- 关闭条件：卡票验收标准通过 + 受影响回归通过 + 上线/发布验证通过（如适用）。
- 未修项写明原因、风险、目标版本（1.0.1 或 1.1）；不悄悄删除卡票。
- 对外只说已上线且已验证的修复；不承诺未定日期/价格/补偿。

---

## 5. 对外沟通口径（与 W8-A7 / HOTFIX-SOP 一致）

- 1.0.0 未发布：不对外说「试玩发现问题已修」除非修完并重新验证；只说「已记录，正在处理」。
- 1.0.0 已发布出 Blocker：先用 `RELEASE-DAY-QUICK-CARD.md` §4「正在回滚（P0）/回滚完成」话术；不写「一切正常」而实际未验证。
- 1.0.1 上线：用 `HOTFIX-SOP.md` §6.2 / `RELEASE-DAY-QUICK-CARD.md` §4「热修完成」话术，写清修了什么、影响范围、临时绕过、存档提示。
- 不使用旧数字；不写与事实不符的美术/音频来源表述；不承诺未上线功能/新系统。

---

## 6. 本文件的检查清单（执行前核对）

- [ ] 真人试玩已发生并收齐（当前 **0/5 等用户**）；未收齐不启动本预案。
- [ ] 观察表/问卷已完成匿名检查；原始材料只留本机。
- [ ] 每个问题有卡票（§4.2）且级别引用 §1；Blocker/High 有证据。
- [ ] lead 已完成分诊签核（§4.3）；1.0.0 Go/No-Go 或 1.0.1 范围明确。
- [ ] 若走 1.0.1：按 §3 命令与门禁执行；回滚目标已知；发布后 probe/snapshot/冒烟齐全。
- [ ] 未预写代码；未夹带新功能/新系统/新依赖；未触碰存档结构/`SAVE_VERSION`/路由 key。
- [ ] 与 W8-A7 的回滚/热修步骤一致；无 force push、无手删锁、无 token 落盘。

---

## 7. 待用户 / lead 项（不编造）

| 项 | 当前状态 | 谁做 |
|---|---|---|
| 5 人真人试玩与反馈回收 | **0/5（等用户）** | 用户（用 W8-C1 包） |
| 反馈去标识汇总与初判 | 未开始（等记录） | 主持人/团队，lead 复核 |
| 1.0.0 正式发布树/线上 hash/快照 | 待 lead 发布时回填（W8-A7 §0.1） | lead |
| 1.0.1 版本号与发布说明 | 预案未执行、不预写 | lead/R-BUILD（按 W8-A1 口径） |
| 卡票 owner 指派与 1.0.1 范围 | 等试玩结果后定 | lead |
| 客服渠道/公告平台 | 未定（占位，不编造） | lead/用户 |
| rc2 回滚 hash 口径 `2d5c76b` vs 实测 `b0a83c9` | 待 lead 确认；执行用实测 `b0a83c9` | lead |
