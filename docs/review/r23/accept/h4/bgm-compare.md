# R-23 H4 · BGM 对照与音效试听（rc.3 / fb2852f）

> 基线：`origin/deliver/W8-INT2 @ fb2852f`；本轮在同一棵树上重建 `dist` 后重新实测。
> 页面：`docs/review/r23/accept/h4/bgm-compare.html`（离线可看，含 8 首旧曲与 5 首 W7 留档试听）
> 证据：`bgm-assets.json`、`bgm-runtime-probe.json`、`audition-verify.json`、`audition-page.png`

## 1. 旧 8 首（当前 rc.3 运行时曲库）

| 文件 | 用途 / 映射 | 大小 | 时长 | 授权 |
|---|---|---:|---:|---|
| `bgm-1.mp3` | 日常一（主菜单/场景随机池） | 1,695,164 B | 121.06 s | **待用户确认授权**（剪映素材库） |
| `bgm-2.mp3` | 日常二 | 2,580,860 B | 184.32 s | **待用户确认授权** |
| `bgm-3.mp3` | 日常三 | 2,028,812 B | 144.89 s | **待用户确认授权** |
| `bgm-4.mp3` | 日常四 | 1,720,364 B | 122.86 s | **待用户确认授权** |
| `bgm-5.mp3` | 日常五 | 867,932 B | 61.97 s | **待用户确认授权** |
| `bgm-6.mp3` | 日常六（来源缺失，台账 A-06） | 3,493,345 B | 218.31 s | **待用户确认授权** |
| `battle.mp3` | 战斗 / 渡劫 | 1,149,500 B | 82.08 s | **待用户确认授权** |
| `ending.mp3` | 结局 / 大限 | 508,412 B | 36.29 s | **待用户确认授权** |

授权标红出处：`docs/packaging/A-21-rights-ledger.md:15-28`（A-01..A-08、A-12/A-13）。

## 2. rc.2 之前的 W7 5 首 `.ogg`（已下线，留档）

| 文件 | rc.2 映射（`git 30f50cb3^:src/bgm.js:43-53`） | 大小 | 时长 |
|---|---|---:|---:|
| `theme-title-01.ogg` | 标题主题曲《入墟》（W7-C1 整文件循环） | 1,010,858 B | 72.00 s |
| `bgm-gate-01.ogg` | 山门（W7-C2） | 1,588,408 B | 100.00 s |
| `bgm-main-01.ogg` | 主游戏（W7-C2） | 1,718,545 B | 108.00 s |
| `bgm-backhill-01.ogg` | 后山（W7-C2） | 1,509,024 B | 104.00 s |
| `bgm-tribulation-01.ogg` | 渡劫 / 结局（W7-C2） | 1,846,533 B | 116.00 s |

rc.3 现状：`src/title-theme.js:8` `TITLE_THEME_URL=''`，`:14` 改走 `bgm.start({scene:'title'})`；5 个 `.ogg` 运行时引用 0、发布树 0，文件保留在源树。

## 3. 切换规则（当前树）

- 场景映射：`src/bgm.js:461` `sceneFromLocation()` — index→title、panorama→gate、shijing/backhill→backhill、scenes→main。
- 日常：`src/bgm.js:22` `TRACKS=bgm-1..6`；随机洗牌或 `bgmPick` 指定；播完 `onPeaceEnded`（`:492`）换曲，淡出 700ms / 淡入 900ms。
- 战斗/渡劫：`src/bgm.js:475-478` `targetTrack()`：`mode==='battle' || scene==='tribulation'` → `battle.mp3`；`setScene()`（`:749`）/`setMode()`（`:765`）。
- 结局/大限：`src/bgm.js:778` `playEnding()` → `ending.mp3`；调用点 `src/scenes.js:9796`、`:9518`。
- 跨页续播：`src/bgm.js:70` `lingxu.bgm.v1`（sessionStorage，同曲记进度）。
- 音量：`src/bgm.js:32` `musicLevel() = audioLevels().music × 0.85`，默认 `level=0.42`。
- 音效：`src/audio.js:817-819` `FILE_SFX` 只剩 `chest_open.mp3`，24 条 W7 `sfx-*.ogg` 已摘除，走 WebAudio 合成兜底。

## 4. 构建产物实测（`bgm-runtime-probe.json`）

| 段落 | 实测激活曲目 | 备注 |
|---|---|---|
| 标题 title | `bgm-2.mp3`（currentTime 2.78s） | PASS |
| 场景 main | `bgm-2.mp3` + `bgm-6.mp3` 同刻 playing（`bgm-5.mp3` paused） | 曲库已回旧；**观测到 2 条日常曲同时 playing**（疑似同一次手势两次 startDaily 竞态），待 lead 定是否必修 |
| 渡劫 tribulation | `battle.mp3`（1.60s；`bgm-6` paused） | PASS |
| 结局 ending | `ending.mp3`（2.11s；`.lx-final` 已打开） | PASS |

## 5. 音效试听页（引用并核验）

- 页面：`docs/review/audio-audition/index.html`（离线 `file://` 可开）
- 清单：`docs/review/r23/accept/h4/audio-audition-manifest.md`（12 类 × 3 候选 = 36 个 MP3）
- 核验：`audition-verify.json` — 12 类 / 36 音频元素 / 36 文件存在 / 36 元数据加载成功 / 首条可播 currentTime=0.29s / 0 错误。
- 未选中的候选不得上线；当前运行时仍是旧 WebAudio 合成兜底。
