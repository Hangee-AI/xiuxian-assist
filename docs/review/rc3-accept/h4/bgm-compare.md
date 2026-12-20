# R-21 H4 · 八首 BGM 对照说明（rc.3 验收）

> 口径：旧 0.3.1/0.4.0 认可的 8 首旧 MP3；rc.2 被 W7-C1/C2 5 首 `.ogg` 替换；本轮 H4 恢复到旧 8 首，W7 5 首 `.ogg` 与 24 条 `sfx-*.ogg` 下线（文件保留在源树，不进发布树、不被运行时引用）。
> **授权状态标红：待用户确认授权**（详见 `docs/packaging/A-21-rights-ledger.md` 的 R-21 H4 标红章节）。

## 1. 旧 8 首（当前 rc.3 运行时曲库）

| 文件 | 用途 / 映射 | 大小 | 时长 | 授权状态 |
|---|---|---:|---:|---|
| `assets/voice/bgm/bgm-1.mp3` | 日常一 | 1,695,164 B | 121.06 s | **待用户确认授权**（剪映素材库） |
| `assets/voice/bgm/bgm-2.mp3` | 日常二 | 2,580,860 B | 184.32 s | **待用户确认授权**（剪映素材库） |
| `assets/voice/bgm/bgm-3.mp3` | 日常三 | 2,028,812 B | 144.89 s | **待用户确认授权**（剪映素材库） |
| `assets/voice/bgm/bgm-4.mp3` | 日常四 | 1,720,364 B | 122.86 s | **待用户确认授权**（剪映素材库） |
| `assets/voice/bgm/bgm-5.mp3` | 日常五 | 867,932 B | 61.97 s | **待用户确认授权**（剪映素材库） |
| `assets/voice/bgm/bgm-6.mp3` | 日常六 | 3,493,345 B | 218.31 s | **待用户确认授权**（剪映素材库导出；`bgm-6.mp3` 来源缺失，与 `tiyuan-01.mp3` 同字节数，需查明） |
| `assets/voice/bgm/battle.mp3` | 战斗 / 渡劫 | 1,149,500 B | 82.08 s | **待用户确认授权**（剪映素材库） |
| `assets/voice/bgm/ending.mp3` | 结局 / 大限 | 508,412 B | 36.29 s | **待用户确认授权**（剪映素材库） |

映射（`src/bgm.js`）：主菜单 / 主游戏日常 → `bgm-1..6.mp3`（随机洗牌或设置指定，战斗/结局不进随机池）；战斗 / 渡劫 → `battle.mp3`；结局 / 大限 → `ending.mp3`。音量沿用 `audioLevels().music × 0.85`。

### 本轮实测（`docs/review/rc3-accept/h4/bgm-browser.json`，Playwright + Chromium）

| 段落 | 实际曲目 | rms | peak | 活跃音轨 | 结果 |
|---|---|---:|---:|---:|---|
| 主菜单 title | `bgm-2.mp3` | 0.0401 | 0.0917 | 1 | PASS |
| 场景 main | `bgm-2.mp3` | 0.0459 | 0.1146 | 1 | PASS |
| 战斗/渡劫 tribulation | `battle.mp3` | 0.0438 | 0.1456 | 1 | PASS |
| 结局 ending | `ending.mp3` | 0.0458 | 0.1349 | 1 | PASS |

- 四段均 `playing=true`、`rms>0`、`peak<1.0`、活跃音轨 ≤1（无叠音）、无 page error。
- 构建产物页面实测（`pages-browser.json`）：标题页与主游戏均起播旧 `bgm-*.mp3`；未请求任何 `.ogg` / `sfx-*` / `theme-title`（`bad_audio_requests=[]`，`page_errors=[]`）。

## 2. 现版 rc.2 的 W7 5 首 `.ogg`（已下线，留档对照）

| 文件 | 原用途 | 大小 | 时长 | 现状 |
|---|---|---:|---:|---|
| `assets/voice/bgm/theme-title-01.ogg` | 标题页主题曲《入墟》（W7-C1） | 1,010,858 B | 72.0 s | 运行时引用 0；发布树 0；文件保留在源树 |
| `assets/voice/bgm/bgm-gate-01.ogg` | 山门（W7-C2） | 1,588,408 B | 100.0 s | 运行时引用 0；发布树 0；文件保留在源树 |
| `assets/voice/bgm/bgm-main-01.ogg` | 主游戏（W7-C2） | 1,718,545 B | 108.0 s | 运行时引用 0；发布树 0；文件保留在源树 |
| `assets/voice/bgm/bgm-backhill-01.ogg` | 后山（W7-C2） | 1,509,024 B | 104.0 s | 运行时引用 0；发布树 0；文件保留在源树 |
| `assets/voice/bgm/bgm-tribulation-01.ogg` | 渡劫 / 结局（W7-C2） | 1,846,533 B | 116.0 s | 运行时引用 0；发布树 0；文件保留在源树 |

## 3. 本地试听 / 对照

- 打开 `docs/review/rc3-accept/h4/bgm-compare.html`（可 `file://` 直接打开，或在仓库根 `python3 -m http.server 8080` 后访问 `/docs/review/rc3-accept/h4/bgm-compare.html`）可逐首试听旧 8 首与 W7 5 首留档。
- 参考负片证据：`docs/review/r21/H4/recordings/01-title-16s.mp4` 等四段 16s 录屏（H4 原卡交付，音轨为实际播放的旧 mp3 mux，见其 README）。

## 4. 音效（W7 24 条下线 + 12 条候选试听页）

- 主流程 `src/audio.js` 已摘除全部 24 条 `sfx-*.ogg` 文件映射；关键音效回退旧 WebAudio 合成配方；`sfx-coverage.json` 实测 52/52 key 有声、`filePlays=0`、无 `sfx-*` 请求。
- 12 条关键音效候选试听页：`docs/review/audio-audition/index.html`；清单与打开方式见 `docs/review/rc3-accept/h4/audio-audition-manifest.md`。
- 24 条 W7 `sfx-*.ogg` 留档试听页：`docs/review/rc3-accept/h4/sfx24-audition.html`（清单 `sfx24-manifest.json`，音频副本 `sfx24/`）。
