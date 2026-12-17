# REPORT_P-23 · 预告片 / 短视频终版重对齐（v0.3.0 实机分镜）

- 卡：P-23 ｜ 轨：P（包装） ｜ 分支：`deliver/P-23`
- 基线：`main = 5e6c969`；合并 `origin/lingxu/integration` @ `56e379d`；共享截图提交 `fa695b3`
- 结论：**PASS（分镜/口径/静帧证据完成；全部视频镜头仍 PENDING）**
- 交付：`docs/packaging/P-23-trailer-final.md`、`docs/handoff/REPORT_P-23.md`

## 1. 改了哪些处（old → new）

| 项 | 旧（W4 交付） | 新（W5 重对齐） |
|---|---|---|
| 版本与可用内容 | 0.2.1；明确写 G-01/G-02/G-03/G-04/G-05 尚未合入，不拍 | **v0.3.0**；分镜纳入六行动、命格三选一、试炼斗法、丹道制符、后山寻物/五景、云游御剑、结局 CG、图鉴 2.0 |
| 镜头 | 12 镜（部分指向旧功能） | 12 镜 / 78 秒，全部对应 v0.3.0 真实页面与入口；镜头表标明静帧证据编号 S01–S14 |
| 截图证据 | 仅有零散参考静帧 | **14 条卖点 × 1440/390 = 28 张**当前集成版实机截图（`docs/review/P-20/`），映射见文档 §4 |
| 时长与数字 | 旧口径 / 不写分钟数 | 权威口径：637 / 265 / 44 / 开篇 42 / 46 / 54 / 14 / 244 / 190 / 261,185；40 世中位 113 张 / 21,876 字 / 纯读 49 分 / 含决策 64 分 |
| 声音 | 旧 BGM 曲库 | 程序合成音效 + CC0 开箱音效；**当前包内 BGM 文件 0，4 首已移除**；不把移除曲写进音轨 |
| 禁用词 | 未过 W5 清单 | 无夸大或极限类用语、无与已实现内容不符的功能宣称、无回报或销量承诺、无旧口径数字 |
| 状态 | 视频 PENDING | 视频仍 PENDING（仓库无录屏）；新增静帧证据矩阵 |

## 2. 玩家可见 / 证据

- 主预告片 12 镜（4+6+7+7+6+6+8+8+6+7+8+5=78s），每镜标注实机页面与对应截图编号；短视频 3 条（15/30/45s）。
- 静帧证据：同 P-20 §2（28 张），全部当前集成版 v0.3.0、1440/390、无旧版画面/调试层。
- 只用实机录屏；不用 AI 渲染视频；不把事件 CG 当实机；不伪造界面或数值。

## 3. 复跑 / 核对方法

```bash
python3 docs/review/P-20/tools/capture-p20-shots.py --verify   # 28/28 OK
python3 docs/review/P-20/tools/check-w5-packaging.py            # files checked: 2 issues: 0
grep -n "PENDING\|78 秒\|S01\|S14" docs/packaging/P-23-trailer-final.md
```

## 4. 残留

1. 12 个主片镜头 + 3 条短视频全部 PENDING（无录屏/成片）；成片后需补文件清单与哈希。
2. 配乐待 P-28 新曲授权；当前只能用程序化音效/古琴回退或留白；4 首移除 BGM 不再使用。
3. 部分旧立绘/海报在镜像 clone 缺失，正式录屏请在 lead 完整工作区执行。

## 5. 推送与 ls-remote 证据

- 交付内容提交（本地 `git rev-parse HEAD`）：`c6cc4fcbccbc55224027b3dff80e4ee748be5c2b`
- `git ls-remote origin refs/heads/deliver/P-23` 原始输出：

```text
c6cc4fcbccbc55224027b3dff80e4ee748be5c2b	refs/heads/deliver/P-23
```

- 说明：以上为交付内容提交；本报告回填证据为同分支后续 fast-forward 提交，当前分支 tip 以 `git ls-remote` 当前值为准（无 403，未走 bundle）。

## 6. 附：共享截图清单（`docs/review/P-20/`，14 条卖点 × 2 分辨率 = 28 张）

| 编号 | 1440×900 | 390×844 |
|---|---|---|
| S01 title | `p20-s01-title-v0.3.0-1440x900.png` | `p20-s01-title-v0.3.0-390x844.png` |
| S02 map | `p20-s02-map-v0.3.0-1440x900.png` | `p20-s02-map-v0.3.0-390x844.png` |
| S03 event | `p20-s03-event-v0.3.0-1440x900.png` | `p20-s03-event-v0.3.0-390x844.png` |
| S04 ledger | `p20-s04-ledger-v0.3.0-1440x900.png` | `p20-s04-ledger-v0.3.0-390x844.png` |
| S05 echo | `p20-s05-echo-v0.3.0-1440x900.png` | `p20-s05-echo-v0.3.0-390x844.png` |
| S06 fate | `p20-s06-fate-v0.3.0-1440x900.png` | `p20-s06-fate-v0.3.0-390x844.png` |
| S07 duel | `p20-s07-duel-v0.3.0-1440x900.png` | `p20-s07-duel-v0.3.0-390x844.png` |
| S08 craft | `p20-s08-craft-v0.3.0-1440x900.png` | `p20-s08-craft-v0.3.0-390x844.png` |
| S09 yujian | `p20-s09-yujian-v0.3.0-1440x900.png` | `p20-s09-yujian-v0.3.0-390x844.png` |
| S10 backhill | `p20-s10-backhill-v0.3.0-1440x900.png` | `p20-s10-backhill-v0.3.0-390x844.png` |
| S11 ending | `p20-s11-ending-v0.3.0-1440x900.png` | `p20-s11-ending-v0.3.0-390x844.png` |
| S12 codex | `p20-s12-codex-v0.3.0-1440x900.png` | `p20-s12-codex-v0.3.0-390x844.png` |
| S13 people | `p20-s13-people-v0.3.0-1440x900.png` | `p20-s13-people-v0.3.0-390x844.png` |
| S14 trib | `p20-s14-trib-v0.3.0-1440x900.png` | `p20-s14-trib-v0.3.0-390x844.png` |
