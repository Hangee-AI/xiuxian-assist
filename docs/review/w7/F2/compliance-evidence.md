# W7-F2 合规与口径证据（2026-12-19）

> 基线：`lingxu/integration@2d1fa4f`；本文件只记录仓库/分支可复核的输出，不编造授权或试玩数据。

## 1. R-18-08 数字口径

| 项 | 值 | 来源 / 复核 |
|---|---:|---|
| 事件卡 | 717（含 E1 新增 30） | `assistant/W7-E1:docs/handoff/REPORT_W7-E1.md`：`validate-content` 输出「事件 717 · 心事 265 · 账本开头 42 · 回响链 46 · 人物 44」；基线事件池 + E1 30 = 717 |
| 心事 | 265 | `node -e "import('./src/life.js').then(l=>console.log(l.MINDS.length))"` → 265 |
| 人物 | 44（栏 27 / NPCS 11） | `data_people.js` `PEOPLE` 44 / `PEOPLE_ORDER` 27 |
| 开篇 + 回响链 | 42 + 46 | `LEDGER_OPENERS.length=42`；`LEDGER_RETURNS` 46 |
| 主线 | 4 章 54 节点 | `CHAPTERS.length=4`、`STORY.length=54` |
| 图鉴 | 10 类 244 / 去重 190 | `P-01` / `P-27` / `codex.js` `CATS` 口径 |
| 中文文本 | 322,508 | `src/data_*.js` 逐文件 `/[\u4e00-\u9fff]/g` 求和 → `322508` |
| 节奏 | 40 世中位 117 卡；纯读实读 64（raw 59）；含决策实读 79（raw 74） | R-18-08；`REPORT_INT19.md` / `REPORT_INT22.md` |

## 2. 授权状态：W7 新增 88 条 BLOCKED

命令（逐分支读取 L-02 JSON 的 `assets[].clearance`）：

```text
B1: assets=142  CLEAR=130  BLOCKED=12
B2: assets=190  CLEAR=130  BLOCKED=60
B3: assets=146  CLEAR=130  BLOCKED=16
合计 BLOCKED = 12 + 60 + 16 = 88
```

- 基线 `docs/packaging/L-02-rights-ledger.json`：130 条全部 `CLEAR`。
- W7-B1 12 条：`public/assets/art/w7/**` 主视觉 12 文件（平台生图模型/条款未归档 + 去标识待确认）。
- W7-B2 60 条：`public/assets/cg/w7-e1..e30.jpg/.webp` 高光事件插画 60 文件。
- W7-B3 16 条：`public/assets/npc/w7/*.png` 12 人立绘 + 阿蘅 4 表情。
- 合入后包内台账为 218 条（130 CLEAR + 88 BLOCKED）；**不得对外称全部素材已获商用授权**。
- W6-15 发布树台账另有 247 条 `BLOCKED`（发布树 `efbdd46` 历史口径，含 11 个 P0 音频文件），见 `L-02-rights-ledger.md` §12–§15。

## 3. 真人试玩 0/5

```text
docs/handoff/REPORT_P-21.md:13  - **真人试玩：BLOCKED（0/5）**。本包**不含任何模拟数据、示例数据、预填结果或编造的玩家反馈**；未收到真人原始记录前，汇总表、指标、结论一律标 `BLOCKED`。AI 未冒充真人、未脚本造数据、未代填。
docs/handoff/REPORT_GATE-040.md:24 | 5 | 5 人真人试玩完成或有明确排期（用户）；试玩包与主持包就绪 | **待用户（真人相关）** | 真人记录 **0/5**；W5 主持包 ... 已就绪（状态 BLOCKED 等真人数据）
```

## 4. 线上截图指纹

```json
{"base":"https://xiuxian1-a10.pages.dev","checked_at":"2026-12-19T01:12:59+08:00","entry_js":"index-zR0I_6LY.js","entry_css":"index-C8bpnKBU.css","scenes_js_sha1":"d3b60f4370a4460d7d431f81a192b3f87760b45b","scenes_js_bytes":2653157,"title":"灵墟 · 仙途"}
```

- `scenes.js sha1 d3b60f4370…` 与 `LEAD_NOTES.md` 记录的 1.0-rc 一致。
- 但标题页页脚实拍显示 `v0.4.0`（线上包内版本字符串未同步为 `1.0.0-rc.1`）；已列为待 lead 确认项。

## 5. 自检

```text
$ python3 deliver/W7-F2/verify_f2.py
W7-F2 verify: PASS 86/86
```
