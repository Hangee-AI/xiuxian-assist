# 热修 SOP（Hotfix Standard Operating Procedure）· W6-11

> 适用版本：当前线上 0.4.0（源码 `main`/`assist` = `d73fd8c`；发布树 `efbdd46`；线上 <https://xiuxian1-a10.pages.dev>）。
> 上游：`P-09 §7/§8`、`P-29 §5/§6`、`DISPATCH_W6_1_0RC.md` W6-11。
> 原则：**先止血、再修；最小改动；可回滚；不夹带新功能。**

## 0. 谁决定 / 谁执行

| 环节 | 负责人（占位） | 职责 |
|---|---|---|
| 事件分诊、**回滚 vs 热修拍板** | **R-LEAD**（lead；备份待 lead 定） | 唯一定级与放行；对外统一口径 |
| 复现与验证 | R-TECH | 复现路径、目标项复测、回归清单 |
| 热修改分支/改代码/自检 | R-TECH / 当班助手（只改最小范围） | 不碰无关热文件；不改存档语义 |
| 门禁/构建/发布执行 | R-BUILD（默认 lead） | `build:all` → `release-check` → `publish.sh` |
| Cloudflare/发布仓库/回滚点 | R-PLAT（默认 lead） | 快照、CF 生效与回滚权限 |
| 客服/公告 | R-CS / R-COMM | 24h 响应模板、已知问题、更正 |
| 授权/合规 | R-LEGAL（暂由 lead 兼） | 涉素材/披露/合规变更必须会签 |
| 包装/文案 | R-PKG | 涉商店/公告/AI 披露文案会签 |

审批规则：
- **普通 P1 热修**：R-LEAD 批准范围与发布；R-TECH 验证通过；R-BUILD 执行。
- **涉及 P0/存档/合规/授权/对外文案**：R-LEAD + 对应 R-LEGAL / R-PKG 会签；先评估是否应直接走回滚（`ROLLBACK-PLAYBOOK.md`）。
- **谁都不能**：未经 lead 明确指令发布；push 到源码 `main/assist`；force push 发布仓库 `main`；把 token/keystore 写进文件/文档/日志。

## 1. 回滚 vs 热修判定

| 条件 | 选择 | 依据 |
|---|---|---|
| P0：主流程不可用、首屏/命簿白屏或 5xx 持续 >5 分钟、存档清空/旧档无法读取且 30 分钟内不能修、重大合规/授权风险 | **R3/R4 先回滚**（`ROLLBACK-PLAYBOOK.md`），再修 | P-29 §5、P-09 §7.2 |
| 单个入口阻断（云游/后山等）可独立下线 | R2 下线该入口，其余继续 | P-29 §5 |
| P1 局部问题、文案错误、非阻断功能异常 | **R1 热修** | P-09 §7.1/§8 |
| 需要改存档结构/降 `SAVE_VERSION`/新增系统/新素材授权未结清 | 不热修；回滚或等常规版本 | P-09 §8/§9、R-18-07 |

热修窗口：发布后 **72 小时**内走本 SOP；超过 72 小时并入常规版本（P-09 §8；是否放宽 **待 lead 定**）。

## 2. 最短路径：从建分支到上线

```bash
# 0) 记录热修前快照（只读；在 lead 完整工作区 / 仓库根目录执行）
node scripts/rollback-publish.mjs snapshot \
  --out docs/packaging/release-snapshots/$(date +%F)-hotfix-pre.json

# 1) 从最新主线切 hotfix 分支（不直接改 main；若 origin/main 只比生产源多文档可继续用 origin/main）
git fetch origin
git switch -c hotfix/$(date +%Y%m%d)-<slug> origin/main
# 生产源 = d73fd8c；本次 origin/main = df151f0（仅 W6 派单/回执文档）——以实际 HEAD 记录，报告写清

# 2) 最小改动（只改问题相关文件；写入报告/验证记录）
#    - 不改存档结构/不降 SAVE_VERSION；不夹带新功能/重构/依赖升级
#    - 涉 src/life.js / src/scenes.js 等热文件：一次只允许一个热修分支持有

# 3) 自检（最低门禁，必跑；全部留输出）
node --check src/*.js
node scripts/validate-content.mjs                    # ERROR 0；WARN 记录
node scripts/test-save.mjs                           # 存档
node scripts/test-ledger.mjs                         # 账本 222
node scripts/test-endings.mjs                        # 结局 99
node scripts/test-first-hour.mjs                     # 首小时 88 (+WARN1 accepted)
node scripts/check-chain.mjs                         # 链
#    + 按改动范围加跑：test-actions / test-duel / test-alchemy / test-codex / test-shijing /
#      test-yujian / test-economy / test-fates / test-breaking / test-heartdemon / test-risk /
#      test-goals / test-probe-html；文档/包装改动加跑：
#      python3 docs/review/P-20/tools/check-w5-packaging.py

# 4) 提交到 hotfix 分支（不提交 node_modules/dist/release；不提交 token）
git add <只加改动文件 + 报告>
git commit -m "fix(hotfix): <一句话说明玩家可见修复>"
git status --short                                   # 应为空

# 5) lead 完整工作区：最终门禁（本卡不代跑；失败不发布）
npm run build:all && npm run clean:dist && npm run release:check
#    必要时：npm run regress && npm run verify:chain
#    热修发布前复验脚本（完整工作区跑；轻量 clone 会 SKIP dist/public）：
#    node scripts/release-day-check.mjs --phase pre-1h --snapshot <pre快照> --skip-tests

# 6) 发布（仅 R-BUILD/R-LEAD；发布锁由 publish.sh 管理）
bash scripts/publish.sh "hotfix: <一句话说明>"
#    等 Cloudflare 生效约 1 分钟

# 7) 上线后验证 + 发布后快照/记录
node scripts/rollback-publish.mjs probe --url https://xiuxian1-a10.pages.dev/
node scripts/rollback-publish.mjs snapshot \
  --out docs/packaging/release-snapshots/$(date +%F)-hotfix-post.json
node scripts/release-day-check.mjs --phase during --snapshot <post快照> --skip-tests
#    人工冒烟只跑受影响项 + P-09 §5.2 的 1/3/9 项（另：存档、移动 390）
```

**最快闭环**：`分支 → 最小改动 → 最低门禁 → lead build/release-check → publish.sh → 约 1 分钟 CF 生效 → probe + 目标项冒烟 → 记录/公告`。

## 3. 门禁最低集合（必须 / 可加跑）

| 分层 | 命令 | 通过标准 | 负责人 |
|---|---|---|---|
| 语法 | `node --check src/*.js`（或全部改动文件） | 退出码 0 | R-TECH / R-BUILD |
| 内容 | `node scripts/validate-content.mjs` | ERROR 0；WARN 记录 | R-CONTENT |
| 核心回归 | `test-save` · `test-ledger` · `test-endings` · `test-first-hour` · `check-chain` | 全部 PASS / 0 FAIL（first-hour WARN ≤1 accepted） | R-TECH |
| 受影响子系统 | 按改动加跑：`test-actions` / `test-alchemy` / `test-duel` / `test-codex` / `test-shijing` / `test-yujian` / `test-economy` / `test-fates` / `test-breaking` / `test-heartdemon` / `test-risk` / `test-goals` / `test-probe-html` | 对应项 PASS / 0 FAIL | R-TECH |
| 包装审计 | 涉包装/文案/商店：`python3 docs/review/P-20/tools/check-w5-packaging.py` | `issues: 0` | R-PKG |
| 构建 | `npm run build:all && npm run clean:dist && npm run release:check`（lead 完整工作区） | 全过；记录产物 hash | R-BUILD |
| 浏览器 | `npm run regress` / `verify:chain`（按改动） | 全过；console error=0 | R-TECH |
| 发布前检查 | `node scripts/release-day-check.mjs --phase pre-1h --strict --skip-tests`（lead 完整工作区） | 自动项无阻断 FAIL；手填齐全 | R-LEAD |

**红线**：任一门禁失败即**不发布**；不删除失败日志；不用「只影响一处」跳过 `test-save`。

## 4. 发布与验证

1. 发布前再次 `snapshot` 并在记录中写下 `release_tree.previous`（回滚目标）。
2. 仅 R-BUILD/R-LEAD 执行 `bash scripts/publish.sh "hotfix: …"`；观察 `[1/5]`–`[5/5]` 全过，记下新发布树 commit。
3. 约 1 分钟后执行 `probe` 与 `release-day-check --phase during --snapshot <post快照>`；浏览器冒烟：
   - 受影响项修复确认（前后对比截图/记录）；
   - `/`、`/scenes`、`/shijing`、`/yujian` 可开，console error=0、uncaught=0、network fail=0；
   - 1440×900 与 390×844 无横向滚动/重叠；
   - 新档/旧档/刷新续玩正常。
4. 公告：一句话说明修了什么（不写「优化体验」这类空话）；更新发布记录/已知问题；客服模板同步。
5. 若发布后出现新 P0：立即按 `ROLLBACK-PLAYBOOK.md` 回滚到**热修前快照**（`release_tree.previous`），不要叠加第二个 hotfix。

## 5. 回滚触发条件（热修期间同样适用）

满足任一即停止热修并回滚（`ROLLBACK-PLAYBOOK.md` R3/R4）：

- 首屏或主游戏白屏/5xx 持续 >5 分钟；
- 存档丢失/损坏/旧档无法读取，且 30 分钟内无法修复；
- 新热修引入新的 P0 或导致核心流程不可玩；
- 授权/版权/合规投诉且素材未替换；
- 发布树/线上内容与验证包不一致（误发旧包/错包）。

**回滚决定人**：R-LEAD；执行：R-BUILD + R-PLAT；客服口径：R-CS/R-COMM。

## 6. 24h 响应模板

### 6.1 内部事件记录（复制使用）

```text
[事件编号] INC-YYYYMMDD-NN
[发现时间] YYYY-MM-DD HH:MM（Asia/Shanghai）   [发现人/渠道]
[影响版本] 0.4.x（源码 commit / 发布树 commit / 线上 index hash）
[级别] P0 / P1 / P2（P0 触发 R3/R4；P1 热修；P2 记录）
[现象] 玩家可见现象 + 复现步骤 + 截图/录屏路径
[影响范围] 页面/功能/存档/设备；是否可绕过
[处置选择] 回滚 / 热修 / 下线入口 / 观察（附 R-LEAD 结论与时间）
[负责人] R-LEAD / R-TECH / R-BUILD / R-CS / R-PLAT
[状态] 进行中 / 已恢复 / 已修复待验证 / 已关闭
[下次更新] YYYY-MM-DD HH:MM（24h 内必回；重大争议 2h 内升级）
[证据] 日志/命令输出/快照/公告链接（不删）
```

时限（P-29 §6）：差评/具体 bug 24h 内首响；退款/付费询问 24h 内；授权/AI 24h 内；重大争议/授权质疑 2h 内升级；好评鼓励 48h 内。客服不争辩、不要求改评、不私下承诺补偿/日期。

### 6.2 对外回复（P1 修复/热修上线后）

```text
感谢反馈。你提到的「<具体现象>」已在 <HH:MM> 修复并更新到线上（当前版本 v0.4.x）。
- 影响：<具体影响范围>；
- 绕过/临时办法：<清缓存/换浏览器/导入备份/避免某入口；无则写“无需操作”>；
- 存档：本作存档只保存在本机浏览器，清除站点数据或换设备会丢失；请用游戏内导出/导入备份；
- 后续：<已记录/继续排查/下次更新说明>。
如仍能复现，请回复浏览器、设备与操作步骤（无需提供账号或个人信息）。反馈渠道：<待 lead 定/用已审渠道>。
```

### 6.3 回滚公告（触发 R3 时）

```text
【回滚公告】<时间> 我们发现 0.4.x 存在<现象>，已将线上回退到 <上一版本/时间>，主流程已恢复。
影响范围：<...>；恢复时间：<...>。已知问题与修复进展将在此更新，不删除历史说明。
存档提示：存档只在本机，清缓存/换设备会丢失，请先导出备份。<反馈渠道>
```

**禁止**：承诺未定日期/价格/补偿；伪造修复；悄悄删错帖（更正要留痕）；写「一切正常」而实际未验证。

## 7. 热修回归清单（发布前逐项勾）

- [ ] 改动范围最小；只包含修复项（diff 已复核，无新功能/无依赖/无存档结构变更）
- [ ] `node --check`、`validate-content` ERROR 0、核心回归 5 项全过，受影响子系统测试全过
- [ ] 若改 `src/life.js` / `src/scenes.js` / `scenes.html` / `index.html`：热文件 lane 已确认独占；related tests 全过
- [ ] 构建 `build:all` + `release:check` 全过；产物 hash 与大小记录；`dist` 无历史 hash 残留
- [ ] 1440×900 / 390×844 冒烟；受影响项修复前后对比；console error=0、uncaught=0、network fail=0
- [ ] 新档、旧档、坏档、刷新续玩、导出导入（如涉存档）通过；`SAVE_VERSION` 未降低
- [ ] 关键子页 `/scenes` `/shijing` `/yujian` 200 且非 SPA 回退页
- [ ] 授权/合规：未引入未结清素材；BGM 仍 0 文件；AI 披露未变
- [ ] 发布前快照已录、回滚目标已知；热修后发布树/线上 hash 已记录；记录表已回填
- [ ] 客服/公告模板已同步；值守仍在有效窗口

## 8. 残留 / 待 lead 定

1. 热修窗口 72 小时是否放宽；P0 谁来备份拍板（lead 不在线时）。
2. 热修分支交付方式：直接推 `deliver/hotfix-*` 由 lead 合，还是 lead 本地切分支（影响最短路径）。
3. 是否需要第二个复核人（R-TECH 之外）对高风险改动会签。
4. 客服反馈渠道/邮箱/公告平台未定（P-07/P-22 待用户填），模板中占位不编造。
5. 热修上线后的公告是否必须发（当前仅要求涉 P1 时同步；待 lead 定）。
