# REPORT_P-26 · 社区 / Devlog 执行包重对齐（v0.3.0）

- 卡：P-26 ｜ 轨：P（包装） ｜ 分支：`deliver/P-26`
- 基线：`main = 5e6c969`；合并 `origin/lingxu/integration` @ `56e379d`；共享截图提交 `fa695b3`
- 结论：**PASS（4 篇大纲/模板/危机口径完成；正式账号与发布节奏待 lead）**
- 交付：`docs/packaging/P-26-community-devlog.md`、`docs/handoff/REPORT_P-26.md`

## 1. 改了哪些处（old → new）

| 项 | 旧（W4 交付） | 新（W5 重对齐） |
|---|---|---|
| 版本/玩法 | 0.2.1；多处以「G 轨未合入」为前提 | **v0.3.0**；按已实现的六行动、命格三选一、试炼斗法、丹道制符、后山寻物/五景、云游御剑、结局 CG、图鉴/成就 2.0 重写 4 篇 Devlog |
| 4 篇选题 | 旧 D1–D4（含旧功能口径） | 新 D1 六行动与寿元成本（约 660 字）/ D2 账本与到期回响（约 680 字）/ D3 命格与三条新玩法（约 700 字）/ D4 云游、结局与下一世（约 650 字），均在 600–1000 字区间 |
| 配图位 | 候选旧图/需补拍 | 每篇 5 个配图位，引用 28 张当前集成版实机截图（1440/390）；标明 S 编号与图注 |
| 内容数字 | 旧口径 | 权威口径：637 / 265 / 44 / 开篇 42 / 46 / 54 / 14 / 244 / 190 / 261,185；40 世中位 113 张 / 21,876 字 / 纯读 49 分 / 含决策 64 分 |
| 回复模板 | 旧模板（含旧口径） | 覆盖好评、差评/批评、退款/付费、剧透、未实现追问、授权/AI 六类；退款只引平台统一政策；不私下承诺改评/补偿 |
| 危机口径 | 旧版 | P0/P1/P2 分级 + 五步流程 + 授权质疑（含 BGM 移除）/数字质疑/存档丢失/AI 披露争议四类模板 |
| 禁用词 | 未过 W5 清单 | 无夸大或极限类用语、无与已实现内容不符的功能宣称、无回报或销量承诺、无旧口径数字 |
| 音频事实 | 旧版未反映 | 明确包内 BGM 文件 0、4 首已移除、程序合成回退；模板答复与 P-24/P-02 一致 |

## 2. 玩家可见 / 证据

- 4 篇 Devlog 的配图位全部可对应到 `docs/review/P-20/` 的 28 张当前集成版实机截图（1440×900 / 390×844）。
- 大纲内容只写 v0.3.0 已实现内容；不写未定日期/价格/发行商。

## 3. 复跑 / 核对方法

```bash
python3 docs/review/P-20/tools/check-w5-packaging.py   # files checked: 2 issues: 0
python3 docs/review/P-20/tools/capture-p20-shots.py --verify   # 28/28 OK
wc -m docs/packaging/P-26-community-devlog.md
grep -n "D1\|D2\|D3\|D4\|P0\|P1\|P2" docs/packaging/P-26-community-devlog.md | head
```

## 4. 残留 / 待 lead 定

1. 正式邮箱/社媒账号、首月排期与版本节奏待 lead 定。
2. 4 篇为大纲稿，成稿前需按配图与事实表复核；未实现功能不写入。
3. 预告片/短视频仍 PENDING（P-23）；新 BGM 待 P-28/P-24 落凭证。

## 5. 推送与 ls-remote 证据

- 交付内容提交（本地 `git rev-parse HEAD`）：`5076cb8bdb07f87b7016f6afbd8bf2414e5ce805`
- `git ls-remote origin refs/heads/deliver/P-26` 原始输出：

```text
5076cb8bdb07f87b7016f6afbd8bf2414e5ce805	refs/heads/deliver/P-26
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
