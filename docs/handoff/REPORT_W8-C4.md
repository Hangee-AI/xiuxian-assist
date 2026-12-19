结论：PASS

# REPORT W8-C4 · 试玩后修复预案

- 卡号：W8-C4（1.0.0 发售收口 · 批 1 · C 轨试玩与反馈）
- 分支：`deliver/W8-C4`（基线 `origin/main @ 5908541`）
- 交付提交：`905be101842c21b69769d3cf25cc9bf44f75c6d8`（本报告紧随其后提交）
- 当前状态：**真人试玩 0/5（等用户）**；AI 不伪造试玩数据；本文件仅为预案，未执行、不预写代码。
- 口径：对外数字只用 R-19-01；AI 披露按 R-19-03 如实写；不写与事实不符的美术/音频来源表述。

---

## 1. 改动文件

| 文件 | 说明 |
|---|---|
| `docs/packaging/playtest/POST-PLAYTEST-FIX-PLAN.md` | 新增：试玩后修复预案（Severity 分级与具体例子、分诊流程与发布决策、1.0.1 hotfix 流程衔接 W8-A7、反馈→卡票模板、对外沟通口径、检查清单、待用户/lead 项） |

未触碰热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）；未新增依赖/素材；未改路由/存档 key；**未预写任何修复代码/补丁**。

---

## 2. 验收逐条对照

| 验收项（DISPATCH_W8_1_0_RELEASE.md W8-C4） | 交付位置 | 结果 |
|---|---|---|
| severity 分级 | §1：`Blocker / High / Medium / Low` 四级表（定义 + 具体例子 + 动作/时限 + 发布决策）+ 边界判定速查表 | ✅ |
| 分级标准落到具体例子（崩溃/丢档=Blocker，卡关=High 等） | §1 表明列：崩溃/白屏/核心不可用/丢档/坏档/旧档读不了/合规隐私事故=**Blocker**；**卡关**（需提示/乱点/重开，能操作）=**High**；错别字/非阻断体验=**Medium**；偏好/新功能建议=**Low→1.1** | ✅ |
| 1.0.1 hotfix 流程（衔接 W8-A7 的 runbook） | §2.2 与 W8-A7 对应关系 + §3 全流程：前置快照、`hotfix/YYYYMMDD-<slug>` 分支、最小改动、最低门禁命令、lead 完整工作区 build/release-check、`publish.sh`、probe/snapshot/冒烟、失败回滚；引用 `RELEASE-DAY-QUICK-CARD.md` v2、`HOTFIX-SOP.md`、`ROLLBACK-PLAYBOOK.md`、`ROLLBACK-TARGETS-1.0.0.md` | ✅ |
| 与 W8-A7 的回滚/热修步骤对得上，不冲突 | 判定线（P0→先回滚 R3/R4；单入口→R2；P1→热修 R1）、回滚目标（1.0-rc2 实测 `b0a83c9`；深回滚 0.3.1 `fb93cd5`）、72h 热修窗口、审批角色、门禁与禁止项（不 force/不手删锁/不删日志/token 不落盘）均与 `origin/deliver/W8-A7` 的速查卡 v2 一致；并注明 `2d5c76b` vs `b0a83c9` 差异待 lead 确认 | ✅ |
| 反馈→卡票模板 | §4：原始反馈登记表（去标识）、单问题卡票模板（卡号/标题/来源/影响/级别+依据/复现/环境/证据/处置/owner/目标版本/验收/回归/状态）、分诊签核表与填写要求 | ✅ |
| 文档可照做 | §2 时间线 + §2.2 决策矩阵 + §3 可复制命令 + §4 模板 + §6 执行前检查清单 | ✅ |
| 不预写代码 | 全文仅预案/流程/命令/模板，无源码补丁；§0.2 明确「不预写任何修复代码/补丁」；1.0.1 版本元数据只写由 lead/R-BUILD 按 W8-A1 口径更新 | ✅ |
| 真人试玩未发生，不伪造数据，状态写「等用户」 | §0/§7、决策矩阵、检查清单、本报告首部均写 **0/5 等用户**；未编造玩家记录/数字 | ✅ |
| 口径只用 R-19-01；无旧数字/不实美术表述 | grep 校验 0 命中（见 §3） | ✅ |
| `REPORT_W8-C4.md` | 本文件 | ✅ |

---

## 3. 验证命令与输出

```text
$ grep -nE '全手绘|零 AI|零AI|687|322,?508|11/12|0\.13%|117 卡|118 卡' \
    docs/packaging/playtest/POST-PLAYTEST-FIX-PLAN.md
NO_FORBIDDEN

$ wc -l -c docs/packaging/playtest/POST-PLAYTEST-FIX-PLAN.md
  287 20932 docs/packaging/playtest/POST-PLAYTEST-FIX-PLAN.md

$ git show --stat --oneline 905be101842c21b69769d3cf25cc9bf44f75c6d8
905be10 docs(W8-C4): 试玩后修复预案（severity/1.0.1 hotfix/反馈卡票）
 1 file changed, 287 insertions(+)

$ git show origin/deliver/W8-A7:docs/packaging/RELEASE-DAY-QUICK-CARD.md   # 对标核对
  （已读：§1 判定线、§2 回滚 1.0-rc2 b0a83c9、§3 热修最短路径、§4 故障话术）
$ git show origin/deliver/W8-A7:docs/packaging/release-snapshots/ROLLBACK-TARGETS-1.0.0.md
  （已读：1.0-rc2 实测 b0a83c9、深回滚 0.3.1 fb93cd5、2d5c76b 差异待 lead 定）
```

- 本分支从 `origin/main@5908541` 拉出，仅新增 2 个文档文件；未触碰热文件。
- 未运行/不涉及代码测试（纯文档卡）；未新增依赖；无网络请求。

---

## 4. 阻碍 / 遗留

1. **真人试玩 0/5（等用户）**：预案未触发；由用户组织 5 人用 W8-C1 包执行后再按本文件分诊，AI 不伪造数据。
2. **1.0.0 发布树/线上 hash/快照**：待 lead 发布时回填 `RELEASE-DAY-QUICK-CARD.md` §0.1；本文件不预设未知 hash。
3. **rc2 回滚 hash 口径**：派单/裁决记 `2d5c76b`，W8-A7 实测发布仓库为 `b0a83c9`；执行用 `b0a83c9`，差异待 lead 确认（已如实写明）。
4. **1.0.1 版本号与发布说明**：待实际启动 hotfix 时由 lead/R-BUILD 按 W8-A1 口径更新；本卡不预写。
5. **客服渠道/公告平台**：未定（占位，不编造），按 HOTFIX-SOP 待 lead/用户定。
6. **跨卡提示**：本文件引用了 W8-C1 的 `docs/packaging/P-21-playtest-kit.md` 与 W8-C3 的 `docs/review/w8/playtest/` 路径；合并后即生效，单独查看本分支时它们是前置交付物。

---

## 5. 推送回执

- 已推送分支：`deliver/W8-C4`（未 force、未推 main/integration）。
- 远端核验：`git ls-remote --heads origin deliver/W8-C4` 返回本分支 ref；交付提交 `905be101842c21b69769d3cf25cc9bf44f75c6d8` 已在远端分支历史中（可用 `git merge-base --is-ancestor 905be101842c21b69769d3cf25cc9bf44f75c6d8 origin/deliver/W8-C4` 复核）。
- 凭证：临时 `GIT_ASKPASS` 提供 `x-access-token` + PAT，已删除脚本；token 未落盘、未写入 remote URL/commit message/报告/日志。
