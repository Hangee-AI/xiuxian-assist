结论：部分 PASS（BGM 回旧 8 首 / W7 音频下线 / 发布清单回补 / 12 条音效试听页 / 授权标红 / petal3d 入包脚本均完成并实测；残留：① 按文件边界未改 `src/main.js`，它仍 `import './title-theme.js'`，该文件已改为旧曲库适配层且不含任何 W7 主题曲/.ogg；② 无头环境录屏为「页面视频 + 同曲旧 BGM mp3 音轨 mux」，非声卡实时采集；③ `verify-rights-ledger` 基线既有失败未修；④ 试听候选按规则未接入线上，当前仍是旧 WebAudio 合成兜底；⑤ H4 分支本身不含 H5 的 `petal3d.html`（由 `deliver/R21-H5` 提供），本轮验证时临时从 H5 取入未提交，合入 H5 后 petal3d 发布断言生效）

# REPORT_R21-H4 · 灵墟 1.0-rc.3 热修 · H4 音频回旧 + W7 音效下线 + 12 条音效试听页

> 日期：2026-12-19 · 卡：R-21 H4 · 口径：`docs/handoff/OPTIMIZATION_PLAN_2026-12-19_R21.md`
> 仓库：`Hangee-AI/xiuxian-assist` · 基线：`origin/main` @ `d5fd84da311b3df31b4328a355749d93b1c3b1bc`
> 交付分支：`deliver/R21-H4` · 实现与证据 commit：`aae7cdd60043a973581b59670040e74b4cc5485d`（本报告随后单独提交）
> 边界：未动 `index.html` / `src/main.js` / `src/scenes.js`；未改版本号；未新增未授权素材；未推 `main` / `lingxu/integration`；未 force；未运行 `publish.sh` 的网络推送步骤。

## 1. 改了什么

| 文件 | 变更 |
|---|---|
| `src/bgm.js` | 回 0.4.0 旧 8 首映射与音量：`TRACKS = bgm-1..6`、`BATTLE = battle`、`ENDING = ending`，全部读 `assets/voice/bgm/*.mp3`；`musicLevel() = audioLevels().music × 0.85`、默认 `level=0.42`；主菜单/日常场景共用 `bgm-1..6`（洗牌袋/设置指定/跨页续播），`setScene('tribulation')` 与 `setMode('battle')` → `battle.mp3`，`playEnding()` → `ending.mp3`；保留 `setScene/currentScene/isEnding/TRACK_LABELS/trackCount/debugState` 兼容 API、交叉淡入淡出、手势解锁、后台暂停与 `startSynth()` 古琴回退。 |
| `src/title-theme.js` | W7-C1 标题主题曲停用：删掉全部 `.ogg` 解码/播放逻辑，改为薄适配层，`startTitleTheme()` 直接 `bgm.start({ scene: 'title' })` 播旧日常曲；`TITLE_THEME_URL=''`；保留导出仅为兼容 `src/main.js` 的既有 import（本轮按文件边界不改 `main.js`）。 |
| `src/audio.js` | `FILE_SFX` 从 18 项缩到仅 `chest: './assets/voice/sfx/chest_open.mp3'`；24 条 `sfx-*.ogg` 全部摘除，关键音效（click/card_in/page/archive/brush_write/seal/ledger_settle/echo/break_ok/break_fail/trib_thunder/sword_ring/ending_bell/talk_tick/alchemy_done/bad/codex_open 等）走既有 `SOUND` WebAudio 合成配方。 |
| `src/yujian/fx.js` | 云游 `SFX_FILES` 清空（原 8 条 `sfx-yj-*.ogg` 下线），`skill/breakObj/pickup/insight` 走原有合成方法。 |
| `scripts/publish.sh` | 新增 `R21_FORBIDDEN_AUDIO`（W7 5 首 `.ogg` + `sfx-*.ogg` + `tiyuan-01.mp3`）与 `R21_REQUIRED_AUDIO`（旧 8 首 mp3、`intro-a/b-full.mp3`、`intro-amb.mp3`、`chest_open.mp3`、`intro-a/b.mp4`）；拷贝循环、dist-share 清理、发布树清理与阻断断言均切到新口径；`intro-a.mp4`/`intro-b.mp4`/`intro-a-full.mp3`/`intro-b-full.mp3`/`intro-amb.mp3` 回补。追加：`FORBIDDEN_AUDIO` 历史清单从 11 项改为 9 项（移除两条 intro 旁白），与 `pack.mjs` / `release-check` 对齐；字体同步改为 `R21_FONT_FILES`（4 woff2 + 4 LICENSE）同步到 dist-share 与发布树。 |
| `docs/packaging/A-21-rights-ledger.md` | 顶部新增「R-21 H4 授权待确认（标红）」章节；8 首剪映 BGM（A-01..A-08）与两条旁白（A-12/A-13）全部标红 `<span style="color:#c00;font-weight:700">待用户确认授权</span>`；附「若不确认：CC0 / 原创重做」候选清单（可点来源），不替用户拍板。 |
| `docs/review/audio-audition/**` | 新增 12 条关键音效 × 3 候选（36 个 MP3）+ 本地试听页 `index.html` + 空表 `choices.md` + 音频说明 `audio/README.md` + 元数据 `audio/metadata.json` + 生成器 `tools/make_candidates.py`。 |
| `docs/review/r21/H4/**` | 新增验收证据：grep 证据、release-check 日志、manifest 清单核对、BGM 浏览器实测 JSON、页面实测 JSON、52 条音效覆盖 JSON、试听页实测 JSON、四段 16s 录屏与工具脚本。 |

## 2. 交付项核对

### 2.1 BGM 回旧 8 首
- 映射：主菜单/场景 → `bgm-1..6.mp3`（本次实测落到 `bgm-6.mp3`）；战斗/渡劫 → `battle.mp3`；结局 → `ending.mp3`。
- 实测（`docs/review/r21/H4/bgm-browser.json`，Playwright + Chromium）：四段均 `playing=true`、`rms>0`、`peak<1`、`active_voices=1`（无叠音）、无 page error。
  - 主菜单 title：`bgm-6.mp3` · rms 0.0607 · peak 0.1362
  - 场景 main：`bgm-6.mp3` · rms 0.0429 · peak 0.1098
  - 战斗/渡劫 tribulation：`battle.mp3` · rms 0.0187 · peak 0.0622
  - 结局 ending：`ending.mp3` · rms 0.0370 · peak 0.0818
- 构建产物页面实测（`docs/review/r21/H4/pages-browser.json`）：`dist/index.html` 标题页与 `dist/scenes.html` 均起播旧 `bgm-*.mp3`，未请求任何 `.ogg` / `sfx-*` / `theme-title`。
- 录屏：`docs/review/r21/H4/recordings/01-title-16s.mp4`、`02-main-16s.mp4`、`03-battle-16s.mp4`、`04-ending-16s.mp4`（各 16.0s，h264 + aac）。**采集方式见 `recordings/README.md`：无头环境无声卡，画面为实时状态页，音轨 mux 自该段页面实际播放的同一首旧 mp3。**

### 2.2 W7 音频下线
- `src/` 内 `grep 'sfx-.*\.ogg'` / `theme-title-01.ogg` / 5 首 W7 `.ogg` / `.ogg` 均 **0 matches**（`docs/review/r21/H4/grep-evidence.txt`）。
- `src/main.js:30` 仍 `import { startTitleTheme } from './title-theme.js'`：这是唯一 `title-theme` 文本引用，因文件边界禁止改 `main.js` 而保留；`title-theme.js` 已停用 W7 主题曲并转为旧曲库适配层。
- 24 条 `sfx-*` 已从 `FILE_SFX` 摘除（仅剩既有 CC0 `chest_open.mp3`）；云游 `SFX_FILES` 清空；W7 5 首 `.ogg` 与 24 条 `sfx-*.ogg` 文件仍保留在 `public/assets/voice/`（按「文件保留、代码不再引用」）。
- 音效兜底覆盖实测（`docs/review/r21/H4/sfx-coverage.json`）：52 个 key（UI / 翻牌 / 升级 / 进化 `ascend` / 受击 / 战斗 / 死亡 / 结局等）逐条触发均有声（`peakAmp>0`），`filePlays=0`，无 `sfx-*.ogg` 请求。

### 2.3 发布清单
- `scripts/publish.sh` 已剔除 W7 `.ogg` 与 `sfx-*.ogg`，回补 `intro-a.mp4`/`intro-b.mp4`/`intro-a-full.mp3`/`intro-b-full.mp3`/`intro-amb.mp3`。
- 按 `publish.sh` 第 3 步口径复现 dist-share（`docs/review/r21/H4/manifest-check.txt`，未推送）：
  - 全量：**352 文件 / 109,107,882 B（104.053 MB）**
  - 音频+视频子集：**16 文件 / 20,041,846 B（19.113 MB）**
  - 包内 `.ogg = 0`、`sfx-* = 0`；旧 8 首 BGM + 2 个 intro mp4 + 2 条 intro-full + intro-amb + chest_open 全部在列，`required_missing=[]`。

### 2.4 12 条音效重做 + 试听页
- 12 类：点击/确认、升级、进化、受击、死亡、拾取、炮击、撞击、Boss 转阶段、潮涌/连杀、翻页、错误；每类 A/B/C 三候选，共 36 条。
- 格式：MP3 128 kbps / 44.1 kHz / 单声道；时长 **0.40–0.60 s**；响度 **−18.0 LUFS**（1 条 −17.9）；峰值最高 −1.2 dBFS；全部项目原创程序化合成（numpy），木/纸/铜/石/风音色，统一低通 + 轻饱和 + 极短尾音，无外部采样/录音/曲库。
- 页面：`docs/review/audio-audition/index.html`，本地 `file://` 打开可用；实测（`docs/review/r21/H4/audition-browser.json`）：12 条、36 个 `<audio>` 全部可加载（`playable=36`），首条试播 `currentTime` 推进；勾选 A/B/C 写入 localStorage；CSV 导出成功（另有 Markdown 复制 / JSON 导出）。
- 空表：`docs/review/audio-audition/choices.md`；音频目录说明：`docs/review/audio-audition/audio/README.md`。
- **未选中的音效不得上线**：当前 `src/audio.js` 未接入任何候选；线上仍是旧 WebAudio 合成兜底。

### 2.5 授权
- `docs/packaging/A-21-rights-ledger.md` 已对剪映 8 首 BGM + 两条旁白共 10 个文件标红「待用户确认授权」（21 处标红），并给出「若不确认 → CC0 曲库 / 项目原创重做」清单（OpenGameArt / FreePD / Kenney / Freesound 可点来源 + `scripts/lingxu_synth.py` 原创重做 + 字幕/重录/可商用 TTS），不替用户拍板。

## 3. 命令结果

| 命令 | 结果 | 证据 |
|---|---|---|
| `node --check src/bgm.js src/audio.js src/title-theme.js src/yujian/fx.js` | 全部 OK | `docs/review/r21/H4/node-check.log` |
| `bash -n scripts/publish.sh` | OK | 同上 |
| `npm run release:check` | **全部通过**（先本地构建 `vite build` + `build-pixelfx` + `build-viewer-test` + `build-split` + `build-yujian` + `slim-dist` 以产出 dist；root `yujian.js` 检查后已删除，dist 不入库）；含新增「禁音清单 9 项、intro 旁白放行」「4 woff2 + 4 LICENSE 字体齐全与 publish 同步」「petal3d.html / petal3d.js / yujian.html 发布树齐全且 petal3d 产物非 0」断言 | `docs/review/r21/H4/release-check.log`（本轮追加输出见 §7） |
| `check:audio` | package.json 无该脚本（`scripts/` 也无 check-audio），N/A | `docs/review/r21/H4/check-audio.txt` |
| `python3 docs/review/r21/H4/tools/manifest_check.py` | `ok=True` · 352 文件 / 104.053 MB · ogg=0 · sfx-*=0 | `manifest-check.txt/.json` |
| `python3 docs/review/r21/H4/tools/test_bgm.py` | `ok=true`（四段 BGM 映射/无叠音/无爆音） | `bgm-browser.json` |
| `python3 docs/review/r21/H4/tools/test_pages.py` | `ok=true`（标题页+主游戏旧 BGM、无 W7 音频请求） | `pages-browser.json` |
| `python3 docs/review/r21/H4/tools/test_sfx_coverage.py` | `ok=true`（52/52 key 有声） | `sfx-coverage.json` |
| `python3 docs/review/r21/H4/tools/test_audition.py` | `ok=true`（12 条 / 36 候选可播、选择与导出可用） | `audition-browser.json` |
| `node scripts/verify-rights-ledger.mjs` | **exit 1（基线既有失败）**：`package_files=1654 / ledger=651 / files_not_in_ledger=1003`，`record_only.all_absent=false`（旧 8 首 mp3 实际在 public 树）；本轮未改 L-02 台账（不把未授权 BGM 标 CLEAR） | `verify-rights-ledger.json` |

## 4. 证据路径

- `docs/review/r21/H4/grep-evidence.txt` · `node-check.log` · `check-audio.txt`
- `docs/review/r21/H4/release-check.log`
- `docs/review/r21/H4/manifest-check.txt` / `.json`
- `docs/review/r21/H4/bgm-browser.json` · `bgm-test.html` · `tools/test_bgm.py`
- `docs/review/r21/H4/pages-browser.json` · `tools/test_pages.py`
- `docs/review/r21/H4/sfx-coverage.json` · `tools/test_sfx_coverage.py`
- `docs/review/r21/H4/audition-browser.json` · `tools/test_audition.py`
- `docs/review/r21/H4/recordings/*.mp4` · `recordings.json` · `recordings/README.md` · `tools/record_bgm.py`
- `docs/review/audio-audition/index.html` · `choices.md` · `audio/metadata.json` · `audio/README.md` · `tools/make_candidates.py`
- `docs/packaging/A-21-rights-ledger.md`（R-21 H4 标红章节）

## 5. 已知残留 / 未做项（不实报）

1. **`title-theme.js` 仍被 `src/main.js` import**：按文件边界未改 `main.js`；`title-theme.js` 已停用 W7 主题曲并改为旧 `bgm.js` 适配层，`grep` 中唯一 `title-theme` 命中是 `main.js:30`。待 H1/H2/H3 合并后由 lead 决定是否把 `main.js` 的 import 直接改为 `bgm.start` 并删除该适配层。
2. **录屏非声卡实时采集**：无头环境无音频输出设备，Playwright 录屏无音轨；四段 mp4 的音轨由同一首实际播放的旧 BGM mp3 mux 生成，画面实时显示 track/rms/voices。建议 lead 在本地真机补一次带声卡录屏复验。
3. **`verify-rights-ledger` 基线失败未修**：本轮按卡面只改 `A-21-rights-ledger.md` 标红待确认；`L-02-rights-ledger.json` 仍是旧口径（旧 8 首记 `record_only REMOVED`、包内 1003 文件未入账），且不能把未确认授权的 BGM 标 `CLEAR`。`release-check` 的 BGM 授权项因 5 首 W7 `.ogg` 台账条目仍在而通过，待 lead 统一更新 L-02 / verify 脚本。
4. **`scripts/publish.sh` / `pack.mjs` 禁音清单已对齐为 9 项**（R-21 H4 追加：两条 intro 旁白放行）；`scripts/release-day-check.mjs`、`scripts/verify-rights-ledger.mjs` 仍在旧口径（未在允许文件内），需 lead 后续同步。
5. **未选中的 12 条新音效未上线**：试听页与 `choices.md` 已交付，等用户逐条选 A/B/C 后再接入 `src/audio.js`；当前所有关键音效继续走旧 WebAudio 合成兜底。
6. **`scripts/make-*` 生成器保留 W7 文件路径字符串**：属证据/生成脚本，不在运行时引用内；`public/assets/voice/` 下 W7 `.ogg` 与 `sfx-*.ogg` 文件按「文件保留」未删，但发布树 0 个（manifest 实测）。
7. **未做**：未改版本号、未部署、未推 `main` / `lingxu/integration`、未 force、未新增未授权素材、未接入选定音效。

## 6. 追加（H3 交付后发布链补丁，2026-12-19）

> 背景：H3（`deliver/R21-H3` tip `cf6db22`，含 H2 字体）交付后发现发布链仍卡两条旁白与 3 套标题字体。本轮在同一 `deliver/R21-H4` 分支追加提交；未动 `index.html` / `src/main.js`。

| 项 | 改动 | 实测 |
|---|---|---|
| 1. 两条 intro 旁白放行 | `scripts/publish.sh` 的 `FORBIDDEN_AUDIO`、`scripts/pack.mjs` 的 `FORBIDDEN_AUDIO` 均移除 `intro-a-full.mp3` / `intro-b-full.mp3`（11 → 9 项）；`scripts/release-check.mjs` 音频断言改为 9 项并校验两条旁白不在禁音名单；`pack.mjs` 本地预览包同样会带上两条旁白。 | `release:check`：`PASS pack.mjs 与 publish.sh 禁止音频清单一致（9 个，intro 旁白已放行）`；manifest dry-run `intro_files` 含 `intro-a-full.mp3` / `intro-b-full.mp3`。 |
| 2. H2 标题字体同步 | `scripts/publish.sh` 新增 `R21_FONT_FILES`（`NotoSerifSC` + `MaShanZheng` + `ZCOOLXiaoWei` + `LXGWWenKai` 4 个 woff2 + 对应 4 个 `LICENSE-*.txt`），同步到 `dist-share/assets/fonts/` 与发布树，并加阻断断言；`pack.mjs` 目录白名单补 `fonts`；`release-check.mjs` 新增字体齐全 / publish 同步 / 发布目录核对断言。H2 的 6 个新字体文件从 `origin/deliver/R21-H2` 原样带入本分支（未改内容）。 | `release:check`：`PASS public 字体与 OFL 许可齐全（4 woff2 + 4 LICENSE） · 8 个文件 / 2086474 B`；`PASS publish.sh 同步全部标题字体与 OFL 许可…`；manifest dry-run `font_file_count=8`、`font_bytes=2086474`、`font_missing=[]`。 |
| 3. 清单产物核对 | 重新跑 `manifest_check.py`：全量 **360 文件 / 111,194,356 B（106.043 MB）**；音频+视频 16 文件 / 19.113 MB；字体 8 文件 / 2,086,474 B（4 woff2 2,068,156 B + 4 LICENSE 18,318 B）；`.ogg=0`、`sfx-*=0`。 | `docs/review/r21/H4/manifest-check.txt` / `.json`；`release-check.log` 全部通过。 |

追加改动文件：`scripts/publish.sh`、`scripts/pack.mjs`、`scripts/release-check.mjs`、`docs/review/r21/H4/tools/manifest_check.py`、`docs/review/r21/H4/manifest-check.*`、`docs/review/r21/H4/release-check.log`、`public/assets/fonts/`（H2 的 3 woff2 + 3 LICENSE 原样带入）、本报告。

## 7. petal3d 入包（H5/J2 云游主入口，2026-12-19）

> 背景：H5（`deliver/R21-H5` @ `6a9fb8a`）已合入 J2，云游主入口切到 `petal3d.html`；`yujian.html` 保留为 `?raw=1` 留档页。本轮只动三个脚本 + 本报告，未改 `petal3d.html` 本身、未改 `src/petal3d/**`、未改版本号。

| 文件 | 改动 |
|---|---|
| `scripts/publish.sh` | 构建段新增 `build-petal3d.mjs`（`petal3d.html` 存在时执行）；dist-share 新增拷贝 `petal3d.html` / `petal3d.js` / `petal.html`（跳转页），`yujian.html` / `yujian.js` 继续保留；发布树根目录清单改为 `… petal3d.html petal3d.js petal.html yujian.html yujian.js`；新增阻断断言：`PORT` 必须同时有非空的 `petal3d.html`、`petal3d.js`、`yujian.html`。 |
| `scripts/pack.mjs` | 主页面拷贝清单加入 `petal3d.html`、`petal3d.js`、`petal.html`、`yujian.html`、`yujian.js`（两套云游页面都进本地预览包）。 |
| `scripts/release-check.mjs` | 新增断言：`petal3d.html` / `petal3d.js` 根文件存在；发布树（`dist-share` 存在时查它，否则查 `dist`）必须同时含 `petal3d.html`、`petal3d.js`、`yujian.html`，缺任一 FAIL；`petal3d.html` / `petal3d.js` 大小必须 > 0；`publish.sh` 同时保留 petal3d 与 yujian 清单。 |

**实测（H4 分支本身不含 H5 的 `petal3d.html`，验证时临时 `git show origin/deliver/R21-H5:petal3d.html` 取入、构建后已删除，未提交）**

```text
PASS yujian.html 存在
PASS yujian.js 存在 · 1246 KB
PASS petal3d.html 存在
PASS petal3d.js 存在 · 1543 KB
PASS 发布树同时含 petal3d.html、petal3d.js、yujian.html（缺任一 FAIL） · dist/petal3d.html + petal3d.js + yujian.html 齐全
PASS petal3d 产物大小不为 0（petal3d.html / petal3d.js） · petal3d.html=32559 B / petal3d.js=1580319 B（dist）
PASS publish.sh 同时保留 petal3d 与 yujian 发布清单 · petal3d=true / yujian=true
...
全部通过
```

**清单 dry-run 变化（按 publish.sh 第 3 步口径，含页面拷贝）**

- 上一轮记录：**360 文件 / 111,194,356 B（106.043 MB）**
- 本轮：**366 文件 / 113,684,455 B（108.418 MB）** → **+6 文件 / +2,490,099 B（约 +2.375 MB）**
- 其中本轮 petal3d 产物 3 个：`petal3d.html` 32,559 B + `petal3d.js` 1,580,319 B + `petal.html` 420 B = **+1,613,298 B**；其余 3 个（`yujian.html` 50,196 B、`yujian.js` 705,237 B、`shijing.js` 121,368 B）是上一轮 dry-run 脚本漏计、`publish.sh` 实际已拷贝的页面（修正后同口径净增即 petal3d 3 文件 / +1,613,298 B）。
- 清单页面核对：`petal.html`、`petal3d.html`、`petal3d.js`、`yujian.html`、`yujian.js` 均在列；`.ogg=0`、`sfx-*=0`、字体 8 文件 / 2,086,474 B 不变。

**残留**：`deliver/R21-H4` 分支本身没有 `petal3d.html`（属于 H5）；直接在本分支跑 `release:check` 时新增的 petal3d 断言会如实 FAIL，合入 `deliver/R21-H5` 后即通过。本轮只改了 `scripts/publish.sh`、`scripts/pack.mjs`、`scripts/release-check.mjs` 与本报告。
