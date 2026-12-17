# REPORT_P-29 · 上线 / 发布日检查清单重对齐（v0.3.0）

- 卡：P-29 ｜ 轨：P（包装） ｜ 分支：`deliver/P-29`
- 基线：`main = 5e6c969`；合并 `origin/lingxu/integration` @ `56e379d`；共享截图提交 `fa695b3`
- 结论：**PASS（四阶段清单/回滚/客服口径完成；Steam 依赖项保持未勾）**
- 交付：`docs/packaging/P-29-launch-checklist.md`、`docs/handoff/REPORT_P-29.md`

## 1. 改了哪些处（old → new）

| 项 | 旧（W4 交付） | 新（W5 重对齐） |
|---|---|---|
| 版本/形态 | 0.2.1；旧发布口径 | **v0.3.0**；网页试玩（W）与 Steam/Windows（S）分阶段，S 项未就绪保持未勾 |
| 检查项 | 旧 84 项（部分指向旧功能/旧文档） | 四阶段重写：T-72h 25 项 / T-24h 12 项 / T-0 10 项 / T+48h 8 项；每项 `[ ]` + 负责人 + 通过标准 + 回退动作；★ 阻断项明确 |
| 授权/音频 | 旧版写 35 项未确认与旧曲库 | 写入 LX-INT11 事实：字体 OFL、贴图 CC0、开箱 CC0；**包内 BGM 0、4 首已移除**；未结清素材不得进对外素材 |
| 素材验收 | 旧版无 28 张实机证据要求 | 72-12 要求 P-20/P-27 的 14 条卖点 × 1440/390 在库；P-23 视频 PENDING 不得冒充成片；禁用词/旧数字全文审计 |
| 数字口径 | 旧口径 | 统一权威口径：637 / 265 / 44 / 开篇 42 / 46 / 54 / 14 / 244 / 190 / 261,185；40 世中位 113 张 / 21,876 字 / 纯读 49 分 / 含决策 64 分 |
| 回滚预案 | 旧版 | R0–R4 五级 + 触发条件/动作/验证/负责人 + 回滚记录字段；不删证据与日志 |
| 客服/退款/差评 | 旧版引用旧模板 | 8 类场景响应口径：好评/差评/退款/剧透/未实现追问/授权 AI/存档丢失/重大争议；退款只引平台统一政策 |
| 禁用词 | 未过 W5 清单 | 无夸大或极限类用语、无与已实现内容不符的功能宣称、无回报或销量承诺、无旧口径数字 |

## 2. 玩家可见 / 证据

- 发布日核验项覆盖 V1/V2 关键路径：标题、首张卡、六行动、账本/回响、命格/斗法/丹道/后山、云游、结局、图鉴；对应 28 张当前集成版实机截图（`docs/review/P-20/`）。
- 音频核验：BGM 0 文件不报错、开箱 CC0 音效正常、设置可关/调音量。

## 3. 复跑 / 核对方法

```bash
python3 docs/review/P-20/tools/check-w5-packaging.py   # files checked: 2 issues: 0
python3 docs/review/P-20/tools/capture-p20-shots.py --verify   # 28/28 OK
find public/assets/voice -type f | sort   # 只有 sfx/chest_open.mp3
grep -n "^| 72-\|^| 24-\|^| 0-\|^| +48-" docs/packaging/P-29-launch-checklist.md | wc -l
```

## 4. 残留 / 待 lead 定

1. 发布形态/日期/价格/折扣/地区/主体/联系方式待 lead 拍板。
2. Steam 专属项依赖 P-22 与平台权限，保持未勾。
3. 预告片/短视频 PENDING；胶囊/头图成品 PENDING。
4. 4 首 BGM 保持移除；新 BGM 按 P-28/P-24 走凭证；发布后真实反馈不预填。

## 5. 推送与 ls-remote 证据

- 交付内容提交（本地 `git rev-parse HEAD`）：`37ed10b0ebf48326c3befee8443b57241335590e`
- `git ls-remote origin refs/heads/deliver/P-29` 原始输出：

```text
37ed10b0ebf48326c3befee8443b57241335590e	refs/heads/deliver/P-29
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
