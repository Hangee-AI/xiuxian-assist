# 协作任务板 · lead ↔ 助手（单助手旧版；多助手请用 `TASKS_MULTI_AGENT.md`）

> **2026-12-15 12:50 起改为多助手克隆协作**：任务总表与 16 张第一波任务卡见 `docs/handoff/TASKS_MULTI_AGENT.md`，克隆/分支/交付见 `docs/handoff/START_HERE_CLONE.md`。本表仅保留 T-01…T-07 历史映射（T-01=C-01、T-02=C-02/C-03、T-03=E-01、T-04=M-01、T-05=N-01、T-06=S-01、T-07=A-01/A-02）。
>
> 更新：2026-12-15 12:25（lead）
> 开工前：先读 `docs/COLLAB_BRIEF_FOR_ASSISTANT.md`（尤其 §3 红线、§5 任务一、§8 报告模板）；再看 `docs/handoff/LEAD_NOTES.md` 里 lead 的最新回执。
> 状态：`TODO`（可接） / `DOING`（助手在做） / `REVIEW`（已交，lead 验收中） / `DONE`（已验收上线） / `HOLD`（等 lead 建文件/接线后解锁）

| 编号 | 状态 | 负责人 | 任务 | 交付物 | lead 验收方式 |
|---|---|---|---|---|---|
| T-01 | **TODO** | 助手 | 记忆点因果链 ×2：守剑人 `nvzi`（剑冢）、守台老人 `laozu`（渡劫台）；三幕：开头 + 两次回响；写法照 `src/data_ledger.js` 的 `night` 链 | `src/data_ledger_ext.js`（追加）+ `docs/handoff/ASSISTANT_REPORT_01.md` | `node --check`；模拟三幕；`sim-events 40`；`release-check`；lead 重建后实机抽卡（opener 能抽到、两幕能到、选项生效、账本/命簿显示） |
| T-02 | HOLD | 助手 | 记忆点因果链 ×2：沈三 `shen`、白棠 `baitang`（或青梧/小满）；与既有 `lend/swordlend/herbhelp/save` 链错开主题 | `src/data_ledger_ext.js` 追加 + 报告 02 | 同 T-01 |
| T-03 | HOLD | 助手 | 事件卡放量 +40~60 张：山门日常 / 游历见闻 / 宗门琐事 / 魔道 / 三途专属；每张必须有代价 | 待 lead 建 `data_*_ext.js` 并接线后指定 | 同 T-01 + 抽卡/频率 |
| T-04 | HOLD | 助手 | 心事新条目（54→90）：与现有心事不撞，scene 轮转覆盖 8 个场景，need/pay/due/weight 合规 | 待 lead 定 ext 文件 | 模拟抽心事 + 实机 |
| T-05 | HOLD | 助手 | 人物文本补写：守剑人、守台老人、赵阈、沈红绡、哑剑客、山脚阿婆（小传/台词） | 待 lead 定文件/字段 | 实机人物面板 + 文本抽查 |
| T-06 | HOLD | 助手 | 结局/三问/章节过渡文本（8–12 类结局、渡劫三问、四章转场） | 待 lead 定文件/字段 | 文本抽查 + 结局可达 |
| T-07 | HOLD | 助手 | 独立审计（只报不改）：300 世触达覆盖 / 首小时试玩 / 命名一致性 / AI 味扫描 / 数值曲线 | `docs/audits/assistant_<topic>.md` | lead 逐条排修/转任务 |

## 当前解锁范围
- **只接 T-01**。T-02 起等 lead 在 `LEAD_NOTES.md` 写着「T-01 通过，解锁 T-02」后再开。

## 助手每轮收尾动作（固定）
1. 文件写好在约定位置（`src/data_ledger_ext.js` 等）；2. 报告 `docs/handoff/ASSISTANT_REPORT_<NN>.md` 落盘；3. 给用户发 3 行话（已交什么 / 自检结果 / 待 lead 定什么）。
