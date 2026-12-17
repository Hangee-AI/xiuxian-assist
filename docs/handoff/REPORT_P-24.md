# REPORT_P-24 · 授权台账与版权清单重对齐（v0.3.0 · BGM 移除事实）

- 卡：P-24 ｜ 轨：P（包装/资产） ｜ 分支：`deliver/P-24`
- 基线：`main = 5e6c969`；合并 `origin/lingxu/integration` @ `56e379d`（含 LX-INT11）；共享截图提交 `fa695b3`
- 结论：**PASS（在包自采素材逐项可核；BGM 移除事实已按实际写入；其余未确认仍列待办）**
- 交付：`docs/packaging/P-24-rights-ledger.md`、`docs/handoff/REPORT_P-24.md`

## 1. 改了哪些处（old → new）

| 项 | 旧（W4 交付） | 新（W5 重对齐） |
|---|---|---|
| 事实基线 | 35 项未确认台账，基于旧音频（剪映曲/旧 BGM）与旧快照 | 按 **LX-INT11 / H-07 核验结果**重写：字体 OFL、4 贴图 CC0、开箱音效 CC0 保留；**BGM 4 首已移除** |
| BGM 4 首 | 旧台账未反映移除 | 明确写：`bgm-1..4.mp3` 因 Purple Planet 自站条款与 FMA CC BY 标注冲突，**已从包内移除（不随仓库/可玩包分发）**，仅留台账与 sha256；**不再列为在包素材** |
| 包内 BGM 数 | 旧口径 8 首/4 首混写 | **0 个 BGM 文件**；音效 1 条 `chest_open.mp3`；`src/bgm.js` 回退合成古琴 |
| 字体/贴图/音效 | 旧版缺凭证 | Noto Serif SC 子集 + OFL 1.1（sha256、来源 URL、核验记录）；4 张 CC0 贴图；开箱 CC0 音效；逐项回答「哪来的/能否商用/是否署名/凭证」 |
| AI 图/视频/TTS/GLB | 旧版混列 | 沿用 P-04/A-21 未确认状态，不越级宣称；不写「全部已清权」 |
| 数字/口径 | 旧口径数字 | 只保留权威口径，旧口径数字清除 |
| 禁用词 | 未过 W5 清单 | 无夸大或极限类用语、无与已实现内容不符的功能宣称、无回报或销量承诺、无旧口径数字 |
| AI 披露 | 引用旧 Q7/P-04 | 与 P-02 §4-Q7 / P-04 §2 逐字一致；补充当前 BGM 现状说明 |

## 2. 玩家可见 / 证据

- 不适用（资产/合规文档）；可核对证据：`public/assets/fonts`、`public/assets/textures`、`public/assets/voice/sfx/chest_open.mp3`、`docs/art/LICENSE_LEDGER_H07.md`、`docs/art/LICENSE_VERIFY.md`、`assets/CREDITS.md`。
- 包内 BGM 文件为 0；已移除 4 首不在 `public/assets/voice/bgm/` 与发布清单中。

## 3. 复跑 / 核对方法

```bash
find public/assets/voice -type f | sort
# 期望：只有 public/assets/voice/sfx/chest_open.mp3

find public/assets/voice/bgm -type f 2>/dev/null | wc -l   # 期望 0（目录可不存在）
sha256sum public/assets/fonts/NotoSerifSC-subset.woff2 \
  public/assets/fonts/LICENSE-NotoSerifSC.txt \
  public/assets/textures/stone.jpg public/assets/textures/wood.jpg \
  public/assets/textures/paper.jpg public/assets/textures/cloud.jpg \
  public/assets/voice/sfx/chest_open.mp3
python3 docs/review/P-20/tools/check-w5-packaging.py   # files checked: 2 issues: 0
```

## 4. 残留 / 待 lead 定

1. 旧 A-21 仍挂起的 AI 图、视频、TTS、GLB、Aholo SDK 等凭证待用户/lead 补齐或降级处置；未结清不声明可商用。
2. Purple Planet 4 首保持移除；如后续购买 Standard 授权需补付款凭证与授权范围再评估；当前事实是包内不包含。
3. 新 BGM 采购/生成按 P-28 执行，凭证落盘前不入包。

## 5. 推送与 ls-remote 证据

- 交付内容提交（本地 `git rev-parse HEAD`）：`c153c02b082ec8811eaf13d685e31717d68ccc95`
- `git ls-remote origin refs/heads/deliver/P-24` 原始输出：

```text
c153c02b082ec8811eaf13d685e31717d68ccc95	refs/heads/deliver/P-24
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
