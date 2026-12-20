# playtest-kit-1.0 · 打包指引（W8-C1）

> 用途：把《灵墟》1.0.0 五人试玩材料组装为可直接分发/打印的 `playtest-kit-1.0`。
> 状态：真人试玩 **0/5（等用户）**；1.0.0 正式链接/离线包/ sha256 尚未由 lead 产出，缺失处一律写 **「待 lead 出 1.0.0 包后替换」**。
> 原则：不依赖外部服务；纸笔 + 本机文件即可完成全流程；不编下载地址；原始材料不进仓库。

## 1. 目录清单

| 文件 | 给谁 | 说明 |
|---|---|---|
| `00-PACKING-GUIDE.md`（本文件） | 主持人 | 组装、打印、分发、核对 |
| `01-host-script.md` | 主持人 | 邀请话术、开场 5′、静默 30–40′、后访 10′、不剧透清单 |
| `02-observe-sheet.md` | 主持人 | 每人 1 份观察表（首卡/首账本/首回响/首结局 + 卡点 + 原话） |
| `03-feedback-survey.md` | 主持人 / 玩家 | ≥15 题问卷（可粘贴 Google Forms / 腾讯问卷 / 飞书；也可打印） |
| `04-consent-privacy.md` | 玩家（签署） | 参加同意 + 录屏/录音另签 + 数据只留本机 |
| `05-summary-template.md` | 主持人 | 5 人汇总表、一页结论表、数据空缺声明 |
| `summary-template.csv` | 主持人 | P01–P05 全 `BLOCKED` 的空白 CSV（与 W8-C3 汇总脚本字段兼容） |
| 玩家一页纸（W8-C2） | 玩家 | `docs/packaging/playtest/PLAYER-HANDOUT.md`（W8-C2 分支合入后复制到玩家包） |

## 2. 两个包怎么配

### 2.1 主持人包（`playtest-kit-1.0/` 原样）

```text
playtest-kit-1.0/
  00-PACKING-GUIDE.md
  01-host-script.md
  02-observe-sheet.md
  03-feedback-survey.md
  04-consent-privacy.md
  05-summary-template.md
  summary-template.csv
```

- 主持人另需：1.0.0 试玩链接或 `lingxu-1.0.0-playable.zip`（**待 lead 出 1.0.0 包后替换**）、打印好的玩家材料、秒表。
- 不建议把 `01-host-script.md`、`02-observe-sheet.md`、`05-summary-template.md` 发给玩家。

### 2.2 玩家包（`player-pack/`，可选）

```text
player-pack/
  PLAYER-HANDOUT.md        ← W8-C2 的 docs/packaging/playtest/PLAYER-HANDOUT.md（合入后放入）
  consent.md               ← 从 04-consent-privacy.md 打印「知情同意书」与「录屏/录音授权」两页
  survey.md                ← 从 03-feedback-survey.md 打印问卷页，或改用匿名在线表单
```

- 玩家包不含任何真实姓名/联系方式/原始数据。
- 如果 W8-C2 尚未合入：先不放 `PLAYER-HANDOUT.md`，或用主持人口头说明代替；**不要用带剧透/新系统暗示的旧版一页纸**。

## 3. 打包命令（无外部依赖）

在 `docs/packaging/` 下执行：

```bash
# 主持人包
zip -r playtest-kit-1.0.zip playtest-kit-1.0
sha256sum playtest-kit-1.0.zip

# 玩家包（示例；先建 player-pack 目录并放入对应文件）
zip -r playtest-player-1.0.zip player-pack
sha256sum playtest-player-1.0.zip
```

> 记录 sha256/字节数/文件数到交付记录；压缩包只含模板与说明，不含任何真人试玩数据。仓库只提交去标识汇总；不提交原始同意书/录屏/录音。

## 4. 测前替换清单（交付 lead 后）

- [ ] §1.1「1.0.0 试玩链接」的 **待 lead 出 1.0.0 包后替换** 已替换为实际链接。
- [ ] 离线包名/sha256 的 **待 lead 出 1.0.0 包后替换** 已替换为实际值（若采用离线方案）。
- [ ] 版本号核对：页面实际显示 `v1.0.0`（入口 JS/CSS 记录在观察表表头）。
- [ ] 联系人、年龄门槛、报酬/答谢、保存期由用户/lead 填好。
- [ ] 观察表/问卷/同意书份数 = 计划参与人数（建议 5 份 + 1 份备用）。

## 5. 打印规格（一页可读、留白足够）

| 材料 | 份数 | 建议 |
|---|---|---|
| 玩家一页纸（W8-C2） | 每人 1 份 | A4 纵向、单栏、页边距 ≥20mm、缩放 100% |
| 知情同意书 | 每人 1 份 | A4 纵向；签字栏留足空白 |
| 录屏/录音授权 | 每人 1 份 | 与同意书分开；不签也可参加 |
| 观察表 | 每人 1 份（主持人用） | A4 纵向；可双面打印；主持人一侧保存 |
| 问卷 | 每人 1 份（或匿名在线） | A4 纵向；或粘贴到表单平台后发匿名链接 |
| 主持脚本 | 主持人 1 份 | A4；可只打印关键页 |

## 6. 分发与回收规则

1. 分发链接/包时只给玩家「方案 A 线上链接」或「方案 B 离线包」其一；不要混用不同版本。
2. 玩家编号按签到顺序 `P01`–`P05`；不收集真实姓名/手机号/社交账号。
3. 录屏/录音只对另签同意者进行；不同意的玩家照常参加。
4. 原始材料（同意书/录屏/录音/含原话记录）只留主持人本机受控目录；不进仓库、不上传公共网盘。
5. 汇总时只保留去标识数据；未收齐 5 份前状态保持 `BLOCKED`（等用户），不计算、不推断、不代填。
6. 共享给 lead 的只有去标识汇总（`05-summary-template.md` / `summary-template.csv` / 结论表）。
