# REPORT_P-25 · 媒体包 / Press Kit 重对齐（v0.3.0）

- 卡：P-25 ｜ 轨：P（包装） ｜ 分支：`deliver/P-25`
- 基线：`main = 5e6c969`；合并 `origin/lingxu/integration` @ `56e379d`；共享截图提交 `fa695b3`
- 结论：**PASS（媒体文案/事实表/截图包完成；联系方式与 Logo 成品待 lead）**
- 交付：`docs/packaging/P-25-press-kit.md`、`docs/handoff/REPORT_P-25.md`

## 1. 改了哪些处（old → new）

| 项 | 旧（W4 交付） | 新（W5 重对齐） |
|---|---|---|
| 版本 | 0.2.1 网页试玩版 | **v0.3.0** |
| 内容数字 | 混合旧口径与部分新数；不含 40 世中位 | 统一权威口径：637 / 265 / 44（ORDER 27）/ 开篇 42 / 回响 46 / 主线 54 / 命格 14 / 图鉴 244 / 去重 190 / 中文字符 261,185；40 世中位 113 张 / 21,876 字 / 纯读 49 分 / 含决策 64 分 |
| 单世时长 | 旧版写「未实测不写分钟数」 | 写 40 世中位 49 分 / 64 分（不再写旧说法；不写成对每个玩家的保证） |
| 玩法事实 | 旧版缺 G-02/G-03/G-04/G-05/J-00/H-04Y/G-10 | 补齐命格三选一、试炼斗法、丹道制符、后山寻物/五景、云游御剑、结局 CG、图鉴/成就 2.0、六行动 |
| 截图包 | 8+2 清单、部分 PENDING | **14 条卖点 × 1440/390 = 28 张** READY（`docs/review/P-20/`），逐条列出 |
| 音频/授权 | 旧版写 BGM/素材状态含糊 | 明确：字体 OFL、4 贴图 CC0、开箱音效 CC0；包内 BGM 文件 0，4 首已移除；其他未确认不声明可商用 |
| 新闻稿 | 旧版按旧口径/旧功能 | 2 版重写（标准稿约 900 字 + 快讯约 280 字），含权威数字、玩法、AI 披露与音频现状 |
| 禁用词 | 未过 W5 清单 | 无夸大或极限类用语、无与已实现内容不符的功能宣称、无回报或销量承诺、无旧口径数字 |
| 联系方式 | 待定 | 明确「待 lead 定」，未定前不对外发送；不编造邮箱/社媒 |

## 2. 玩家可见 / 证据

- 媒体包内截图包引用 28 张当前集成版实机截图（1440×900 / 390×844），覆盖标题、舆图六行动、事件卡、因果账、回响、命格、斗法、丹道、后山、云游、结局、图鉴、人物、渡劫三问。
- 新闻稿与事实表均基于当前 v0.3.0 已实现内容；AI 披露与 P-02 §4-Q7 / P-04 §2 一致。

## 3. 复跑 / 核对方法

```bash
python3 docs/review/P-20/tools/capture-p20-shots.py --verify   # 28/28 OK
python3 docs/review/P-20/tools/check-w5-packaging.py            # files checked: 2 issues: 0
node -e "import('./src/life.js').then(m=>console.log(m.EVENTS.length,m.MINDS.length,m.STORY.length,m.FATE_ORDER.length))"
# 期望：637 265 54 14
```

## 4. 残留 / 待 lead 定

1. 媒体邮箱、联系人、官方社媒待 lead 定；未定前不对外发送。
2. Logo 透明 PNG、主视觉成品 PENDING（依赖 L-02/H-03）。
3. 其他美术/视频/TTS 授权凭证仍待用户/lead 补齐；不声明全部可商用。
4. 网页试玩线上状态以 lead 发布记录为准。

## 5. 推送与 ls-remote 证据

- 交付内容提交（本地 `git rev-parse HEAD`）：`58ba644b17bc00e1ce8883c88ec2cfe6978cc045`
- `git ls-remote origin refs/heads/deliver/P-25` 原始输出：

```text
58ba644b17bc00e1ce8883c88ec2cfe6978cc045	refs/heads/deliver/P-25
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
