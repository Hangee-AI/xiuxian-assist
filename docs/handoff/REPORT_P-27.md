# REPORT_P-27 · 商店页视觉设计重对齐（v0.3.0 · 截图顺序与素材位）

- 卡：P-27 ｜ 轨：P（包装） ｜ 分支：`deliver/P-27`
- 基线：`main = 5e6c969`；合并 `origin/lingxu/integration` @ `56e379d`；共享截图提交 `fa695b3`
- 结论：**PASS（视觉设计/分区/首屏卖点/截图顺序/胶囊规格定稿；美术成品 PENDING）**
- 交付：`docs/packaging/P-27-store-page-design.md`、`docs/handoff/REPORT_P-27.md`

## 1. 改了哪些处（old → new）

| 项 | 旧（W4 交付） | 新（W5 重对齐） |
|---|---|---|
| 版本/首屏卖点 | 0.2.1；卖点与功能偏旧 | **v0.3.0**；首屏三条卖点保留并对应实机截图（S02/S03+S05/S14）；About 补命格/斗法/丹道/后山/云游/人物/图鉴 |
| 截图顺序 | 8 张主图 + 2 备选；全部 PENDING | **14 条卖点顺序定稿，28 张 READY**（1440/390），前 8 张用于商店媒体带主序，其余用于 About/媒体包 |
| 信任条数字 | 旧口径（含已作废数字） | 权威口径：637 / 265 / 44 / 开篇 42 / 46 / 54 / 14 / 244 / 190；40 世中位 113 张 / 21,876 字 / 纯读 49 分 / 含决策 64 分 |
| 胶囊/头图/库资产 | 规格已定，状态 PENDING | 规格保持（1232×706 / 920×430 / 462×174 / 600×900 / 3840×1240 / 1280×720 / 184×184）；仅字标 + 印；与 P-20/L-02 同一锚点；明确 L-02 当前未合入 |
| P-20 素材位 | 素材位与 PENDING 清单 | 重写为定稿：A1–A7 胶囊 PENDING、S01–S14 截图 READY、T0 预告片 PENDING、文本与脚本 READY |
| 版式草图 | 旧版文字化草图 | 更新 1440×900 首屏、390 移动端、主胶囊/头图/Hero 安全区草图 |
| 禁用词 | 未过 W5 清单 | 无夸大或极限类用语、无与已实现内容不符的功能宣称、无回报或销量承诺、无旧口径数字 |

## 2. 玩家可见 / 证据

- 14 条卖点每条都有 1440×900 与 390×844 当前集成版实机截图（§3 表格与文件链接）。
- 首屏 3 条卖点与 28 张截图一致；390 无横向滚动（截图验收记录）。

## 3. 复跑 / 核对方法

```bash
python3 docs/review/P-20/tools/capture-p20-shots.py --verify   # 28/28 OK
python3 docs/review/P-20/tools/check-w5-packaging.py            # files checked: 2 issues: 0
grep -n "READY\|PENDING\|S0\|S1" docs/packaging/P-27-store-page-design.md | head -20
```

## 4. 残留 / 待 lead 定

1. 胶囊 / 头图 / 库资产 / Logo 美术成品 PENDING（依赖 H-03/L-02）；L-02 文档尚未合入本分支，按尺寸锚点对齐。
2. 预告片成片 PENDING（P-23）；新 BGM 待 P-28/P-24。
3. EA/1.0、价格、日期、地区、联系方式待 lead 拍板。
4. 本次截图在镜像 clone 用当前集成版源码渲染；完整工作区可同命名重拍。

## 5. 推送与 ls-remote 证据

- 交付内容提交（本地 `git rev-parse HEAD`）：`799ec49e627b32e208649d195fe1b52db5303fb8`
- `git ls-remote origin refs/heads/deliver/P-27` 原始输出：

```text
799ec49e627b32e208649d195fe1b52db5303fb8	refs/heads/deliver/P-27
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
