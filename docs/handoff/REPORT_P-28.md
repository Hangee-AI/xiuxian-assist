# REPORT_P-28 · 音频方案重对齐（BGM 移除事实 / 10 段规格 / 回退）

- 卡：P-28 ｜ 轨：P（包装） ｜ 分支：`deliver/P-28`
- 基线：`main = 5e6c969`；合并 `origin/lingxu/integration` @ `56e379d`（含 LX-INT11）；共享截图提交 `fa695b3`
- 结论：**PASS（方案与事实对齐；10 段新曲仍待采购/生成/授权）**
- 交付：`docs/packaging/P-28-audio-plan.md`、`docs/handoff/REPORT_P-28.md`

## 1. 改了哪些处（old → new）

| 项 | 旧（W4 交付） | 新（W5 重对齐） |
|---|---|---|
| 当前音频事实 | 旧版写「现有曲库 8 首 + 心渊 2 首已入库、授权未确认」 | 按 **LX-INT11** 事实：**包内 BGM 文件 0**；`bgm-1..4` 4 首已因 Purple Planet 授权口径冲突移除；仅留台账；`src/bgm.js` 回退合成古琴 |
| 授权来源 | 未单列 Purple Planet 风险 | 新增 Purple Planet 特别注意（售卖游戏需 Standard 授权；不依赖 FMA CC BY 标注）；4 首不再列为在包或可用回退 |
| 回退方案 | 旧版含「旧曲临时回退」指向未确认曲目 | L1 新清权曲 / L2 无可用旧曲 / L3 程序化合成古琴 + 程序音效 + CC0 开箱音效 / L4 静音；新增「现有可用音源复用表」只列当前实际可用 |
| BGM 10 段规格 | 10 段规格 | 保留并核对：8 段 P0 + 2 段 P1，含时长/BPM/情绪/配器/循环点/命名/检索词/提示词/授权状态（全部「新曲 · 来源待确认」） |
| 接入映射 | 旧映射（部分代码路径旧） | 更新 v0.3.0 现状：`src/bgm.js` 文件缺失回退、标题页无文件 BGM、后山/云游程序化环境声、宝匣 `chest_open.mp3` CC0、大限 `playEnding` |
| 音量/循环 | 旧规格 | 明确总线/音量（`musicLevel = music*0.85`）、112 kbps、≤25 MB、4 秒交叉淡化、0.9 秒切换、一次性结局曲、设置与自动播放策略 |
| 数字/禁用词 | 旧口径/未过清单 | 无旧口径数字；无夸大或极限类用语、无与已实现内容不符的功能宣称、无回报或销量承诺 |

## 2. 玩家可见 / 证据

- 当前版本玩家实际听到：程序化音效（界面/行动/斗法/雷声/翻页）+ 开箱 CC0 音效 + 缺失 BGM 时的合成古琴回退；设置可开关音量；无 BGM 文件不报错。
- 依据：`src/bgm.js`、`src/audio.js`、`src/shijing/audio.js`、`src/yujian/fx.js`、`public/assets/voice/sfx/chest_open.mp3`。

## 3. 复跑 / 核对方法

```bash
find public/assets/voice -type f | sort   # 期望：只有 sfx/chest_open.mp3；BGM 0
test ! -e public/assets/voice/bgm/bgm-1.mp3 && test ! -e public/assets/voice/bgm/bgm-2.mp3 \
  && test ! -e public/assets/voice/bgm/bgm-3.mp3 && test ! -e public/assets/voice/bgm/bgm-4.mp3 && echo "BGM removed OK"
node --check src/bgm.js && node --check src/audio.js
python3 docs/review/P-20/tools/check-w5-packaging.py   # files checked: 2 issues: 0
```

## 4. 残留 / 待 lead 定

1. 10 段新曲全部未采购/生成/落凭证；当前保持包内 BGM 0 + 合成古琴回退。
2. 标题页是否加 BGM、心渊是否独立曲目待 lead 定。
3. Purple Planet 4 首保持移除；如购买 Standard 授权需补凭证再评估。
4. 旧剪映曲/其他历史音频凭证仍缺，不得回流发行包。

## 5. 推送与 ls-remote 证据

- 交付内容提交（本地 `git rev-parse HEAD`）：`15fb02bff78dc32c47843c5ae9004ae747cd88e1`
- `git ls-remote origin refs/heads/deliver/P-28` 原始输出：

```text
15fb02bff78dc32c47843c5ae9004ae747cd88e1	refs/heads/deliver/P-28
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
