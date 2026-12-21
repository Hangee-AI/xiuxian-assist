结论：PASS

# REPORT W8-C1 · 5 人试玩执行包 v2（1.0.0 / playtest-kit-1.0）

- 卡号：W8-C1（1.0.0 发售收口 · 批 1 · C 轨试玩与反馈）
- 分支：`deliver/W8-C1`（基线 `origin/main @ 5908541`）
- 交付提交：`0148fb27f70cd29c3643fc03907ef65aed44a2fa`（本报告紧随其后提交）
- 当前状态：**真人试玩 0/5（等用户）**；AI 不伪造、不代填、不生成任何试玩数据。
- 口径：对外数字仅使用 R-19-01；AI 披露按 R-19-03 如实写；未出现与 R-19-03 不符的美术/音频来源表述。

---

## 1. 改动文件

| 文件 | 说明 |
|---|---|
| `docs/packaging/P-21-playtest-kit.md` | 重写升级为 **1.0.0 试玩执行包唯一主文档**（`playtest-kit-1.0`）：两方案（线上链接/离线包，缺失处写「待 lead 出 1.0.0 包后替换」）、开场 5′ / 静默 30–40′ / 后访 10′ 主持话术、观察表（首卡/首账本/首回响/首结局时间点）、21 题反馈问卷（可粘贴 Google Forms / 腾讯问卷 / 飞书）、知情同意与隐私、5 人汇总模板、打包指引、可执行步骤、能说/不能说、待拍板项 |
| `docs/packaging/playtest-kit-1.0/PACKING-GUIDE.md` | 新增：`playtest-kit-1.0` 打包指引（主持人包/玩家包目录、zip/sha256 命令、打印规格、测前替换清单、分发回收规则） |
| `docs/packaging/playtest-kit-1.0/01-host-script.md` | 新增：主持脚本（邀请话术、开场逐字稿、时间轴、静默纪律与 90 秒规则、后访 10′、收尾、不剧透清单） |
| `docs/packaging/playtest-kit-1.0/02-observe-sheet.md` | 新增：可打印观察表（首卡/首账本/首回响/首结局 + 卡点 L0–L3 + 原话 + 口访 + 有效性） |
| `docs/packaging/playtest-kit-1.0/03-feedback-survey.md` | 新增：反馈问卷（19 道核心题 + 4 道选填追问，合计 23 行）；含 Google Forms / 腾讯问卷 / 飞书表单字段映射与匿名设置 |
| `docs/packaging/playtest-kit-1.0/04-consent-privacy.md` | 新增：知情同意书、录屏/录音另签授权、数据只留本机说明、主持合规清单、待填项 |
| `docs/packaging/playtest-kit-1.0/05-summary-template.md` | 新增：5 人汇总表（P01–P05 全 `BLOCKED`）、誊抄/计算规则、问题分级填表、一页结论、数据空缺声明 |
| `docs/packaging/playtest-kit-1.0/summary-template.csv` | 新增：5 行空白 CSV（P01–P05 = `BLOCKED`），表头与 W8-C3 脚本模板一致（已验证 diff 为空） |

未触碰热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）；未新增依赖/素材；未改路由/存档 key。

---

## 2. 验收逐条对照

| 验收项（DISPATCH_W8_1_0_RELEASE.md W8-C1） | 交付位置 | 结果 |
|---|---|---|
| 升级 `docs/packaging/P-21-playtest-kit.md` | 主文档 §0–§11（完整自包含） | ✅ |
| 1.0.0 试玩包 / 链接两方案 | §1（方案 A 线上链接 / 方案 B 离线包；缺失处全部写「待 lead 出 1.0.0 包后替换」，未编下载地址/sha256） | ✅ |
| 主持话术（开场 5′ / 静默 30–40′ / 后访 10′） | §2 时间轴 + §3 逐字稿；`01-host-script.md` | ✅ |
| 观察表（首卡 / 首账本 / 首回响 / 首结局时间点） | §4 + `02-observe-sheet.md`（四个时间点定义、起算、未触发/未达口径；另有卡点/原话/口访） | ✅ |
| ≥15 题反馈问卷（可粘贴 Google Forms / 腾讯问卷 / 飞书） | §5 + `03-feedback-survey.md`（19 道核心题 + 4 道选填追问；附三平台题型映射与匿名设置） | ✅（19 核心题 ≥15） |
| 题面不诱导、不暗示新功能 | §5 设置要求 + `03-feedback-survey.md` §5 题面审查清单；未出现“是不是很好玩/引导不清楚”等诱导问法，未提新功能/新系统 | ✅ |
| 知情同意与隐私 | §6 + `04-consent-privacy.md`（参加同意、录屏/录音另签、数据只留本机、删除权、待填项不编造） | ✅ |
| 汇总模板 | §7 + `05-summary-template.md` + `summary-template.csv`（P01–P05 全 `BLOCKED`，无模拟数据） | ✅ |
| 打包指引 `playtest-kit-1.0` | §9 + `playtest-kit-1.0/PACKING-GUIDE.md`（主持人包/玩家包、zip/sha256 命令、打印/分发清单） | ✅ |
| 全部材料可直接给用户照做；不依赖外部服务 | 主文档 §8 可执行步骤；纸笔/本机 Markdown/CSV 完成全流程；在线表单为可选项 | ✅ |
| 缺失的包/链接写「待 lead 出 1.0.0 包后替换」，不编下载地址 | §1.1 / §1.3 / §11 + `PACKING-GUIDE.md` §4 / `04-consent-privacy.md` §5 均使用该占位 | ✅ |
| 真人试玩未发生，不伪造数据，状态写「等用户」 | 主文档 §0 状态、§7 全部 `BLOCKED`；本报告首部；`summary-template.csv` P01–P05=`BLOCKED` | ✅ |
| 口径只用 R-19-01；旧数字作废；不写不实美术表述 | §0.3 口径表；grep 旧数字/不实表述 0 命中（见 §3） | ✅ |
| `REPORT_W8-C1.md` | 本文件 | ✅ |

**未包含（等用户/lead，不编造）**：1.0.0 正式链接、`lingxu-1.0.0-playable.zip` 的 sha256、联系人、年龄门槛、报酬/答谢、保存期最终值；均已写占位/待拍板。

---

## 3. 验证命令与输出

```text
$ diff <(head -1 docs/packaging/playtest-kit-1.0/summary-template.csv) \
       <(git show origin/deliver/W8-C3:docs/review/w8/playtest/summary-template.csv | head -1)
CSV_HEADER_OK

$ grep -nE '全手绘|零 AI|零AI|687|322,?508|11/12|0\.13%' \
    docs/packaging/P-21-playtest-kit.md docs/packaging/playtest-kit-1.0/*
NO_FORBIDDEN

$ git show --stat --oneline 0148fb27f70cd29c3643fc03907ef65aed44a2fa
0148fb2 docs(W8-C1): 升级 1.0.0 五人试玩执行包 playtest-kit-1.0
 8 files changed, ... insertions(+), ... deletions(-)
```

- 问卷题数：核心题 19 题（1–9、11–16、18、20–22）＞ 15；选填追问 4 题（10、17、19、23），合计 23 行；`03-feedback-survey.md` 与主文档 §5 一致。
- 分支基线：`git merge-base --is-ancestor origin/main HEAD` = 0（从 `5908541` 拉出）。
- 本分支未改热文件（`git show --name-only 0148fb2` 仅 `docs/packaging/...`）。

---

## 4. 阻碍 / 遗留

1. **1.0.0 正式链接/离线包未出**：按卡面写「待 lead 出 1.0.0 包后替换」；测前必须由 lead 回填，未回填不得开测。
2. **真人试玩 0/5**：由用户组织 5 位真人执行；AI 不伪造数据，状态 **等用户**。
3. **待 user/lead 填**：联系人、年龄门槛、报酬/答谢、保存期、有效样本口径（主文档 §11）。
4. **玩家一页纸**：由 W8-C2（`docs/packaging/playtest/PLAYER-HANDOUT.md`）提供，本包打包指引已预留玩家包位置。
5. **线上现状**：当前线上为 `v1.0.0-rc.2`，仅可用于流程彩排，不得混入 1.0.0 正式样本（主文档 §1.1 已注明）。

---

## 5. 推送回执

- 已推送分支：`deliver/W8-C1`（未 force、未推 main/integration）。
- 远端核验：`git ls-remote --heads origin deliver/W8-C1` 返回本分支 ref；交付提交 `0148fb27f70cd29c3643fc03907ef65aed44a2fa` 已在远端分支历史中（可用 `git merge-base --is-ancestor 0148fb27f70cd29c3643fc03907ef65aed44a2fa origin/deliver/W8-C1` 复核）。
- 凭证：临时 `GIT_ASKPASS` 提供 `x-access-token` + PAT，已删除脚本；token 未落盘、未写入 remote URL/commit message/报告/日志。
