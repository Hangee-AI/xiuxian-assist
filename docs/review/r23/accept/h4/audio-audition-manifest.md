# 音效试听页清单与链接（R-23 验收引用）

> 试听页由 R-21 H4 交付，本轮（R-23 rc.3 验收，基线 `fb2852f`）只引用并核验可打开，不改页面内容。
> 页面本体：`docs/review/audio-audition/index.html`
> 离线链接（相对本目录）：[`../../../audio-audition/index.html`](../../../audio-audition/index.html)
> 核验 JSON：`docs/review/r23/accept/h4/audition-verify.json`
> 页面截图：`docs/review/r23/accept/h4/audition-page.png`

## 打开方式

- 直接双击/浏览器打开：`docs/review/audio-audition/index.html`（`file://…/docs/review/audio-audition/index.html`），无需服务器。
- 或在仓库根起静态服务后访问 `/docs/review/audio-audition/index.html`。
- 每类勾选 A/B/C，支持导出 CSV / Markdown / JSON；**未选中的候选不得上线**，当前 rc.3 运行时仍是旧 WebAudio 合成兜底。

## 本轮核验结果（`audition-verify.json`）

| 项 | 结果 |
|---|---:|
| 页面打开方式 | `file://…/docs/review/audio-audition/index.html` |
| 分类数（items） | 12 |
| 候选数（DOM / metadata） | 36 / 36 |
| 音频文件存在 | 36 / 36 |
| 元数据加载成功 | 36 / 36 |
| 首条试播 | `audio/01-click-confirm-A.mp3` · currentTime 0.29s |
| CSV 导出按钮 | 存在 |
| pageErrors / consoleErrors | 0 / 0 |

## 清单（12 类 × 3 候选）

| # | 音效ID | 名称 | 候选文件（`docs/review/audio-audition/audio/`） |
|---:|---|---|---|
| 1 | `01-click-confirm` | 点击 / 确认 | `01-click-confirm-A.mp3` · `-B` · `-C` |
| 2 | `02-upgrade` | 升级 | `02-upgrade-A/B/C.mp3` |
| 3 | `03-evolve` | 进化 | `03-evolve-A/B/C.mp3` |
| 4 | `04-hit` | 受击 | `04-hit-A/B/C.mp3` |
| 5 | `05-death` | 死亡 | `05-death-A/B/C.mp3` |
| 6 | `06-pickup` | 拾取 | `06-pickup-A/B/C.mp3` |
| 7 | `07-cannon` | 炮击 | `07-cannon-A/B/C.mp3` |
| 8 | `08-impact` | 撞击 | `08-impact-A/B/C.mp3` |
| 9 | `09-boss-phase` | Boss 转阶段 | `09-boss-phase-A/B/C.mp3` |
| 10 | `10-wave-combo` | 潮涌 / 连杀 | `10-wave-combo-A/B/C.mp3` |
| 11 | `11-page-turn` | 翻页 | `11-page-turn-A/B/C.mp3` |
| 12 | `12-error` | 错误 | `12-error-A/B/C.mp3` |

格式与响度：MP3 128 kbps / 44.1 kHz / 单声道，时长 0.40–0.60s，约 −18 LUFS；项目原创程序化合成，无外部采样（`docs/review/audio-audition/audio/metadata.json`、`docs/review/audio-audition/audio/README.md`）。
