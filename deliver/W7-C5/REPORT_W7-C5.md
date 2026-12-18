# REPORT W7-C5 · 声音走查（15 触点 / 证据 15 张 / 缺口清单）

> 日期：2026-12-19（Asia/Shanghai）· 卡：W7-C5（P1）· 基线：`lingxu/integration @ d769fbb` · 交付分支：`deliver/W7-C5`
> 边界：未 push `integration` / `main`；未 force；未改路由/存档 key；未改任何音频文件、未改 L-02 台账（只读）；未改 `src/audio.js` / `src/bgm.js` / `scenes.html`。
> 结论：**15/15 触点「该响的响了」**（`walkthrough-report.json` `heard_true=15, heard_false=0`；105 次 `/assets/voice/` 请求全部 HTTP 200 `audio/*`）；走查发现并修复 **2 处接线缺陷**（`src/scenes.js`），同步了过期的 `P-28` / `P-06` 口径，留下 6 条「还缺什么」。

## 1. 做了什么

1. 在 **最终 `build:all` 构建产物 `dist/`** 上用 Playwright + Chromium（1920×1080）实跑 15 个触点：标题页、开场序章、首卡、山门全景、试炼/斗法/剑冢、破境（成/败）、回响、账本、命簿/图鉴、人物对话、丹道/制符、渡劫、云游、后山（hub + 秘境）、结局（大限/离山）。逐项记录 `audio.js` 诊断口（`__lxAudioDebug`）、`bgm.js`（`state()`）、`title-theme.js`（`state()`）、云游 `Sound.debugState()`、WebAudio 节点探针与 HTTP 状态。
2. 证据落 `docs/review/w7/C5/`：`walkthrough-report.json`（36 KB，逐触点 expected/observed/heard + audio_http + bad_http + gaps）、`shots/` **15 张 1920×1080 PNG**（要求 ≥5）、`tools/walkthrough.py`（可复跑）、`logs/`（门禁原始输出）。
3. 走查发现并修复 2 处音效接线问题（均在 `src/scenes.js`，未改音频资产）：
   - **斗法收场音被节流吞掉**：`sfx(duel.over === ... ? 'victory' : ...)` 未带 `force`，与同拍出招音相隔 <110ms 被 `audio.js` 节流；改为 `, true`。修复前实测 `duel_kinds` 只有出招音、无 `victory`；修复后为 `[..., 'victory']`。
   - **制符成功未走 W7-C3 文件音**：`alchCommit()` 成功时 `line === 'fu' ? 'fu_done' : 'alchemy_done'`，制符仍走合成 `fu_done`，与 C3/L-03「成丹/制符成功 → alchemy_done」不一致；统一改为 `'alchemy_done'`（文件优先、缺失回退合成）。修复后 `fu_kinds` 末尾为 `alchemy_done`。
4. 按现状同步过期文档：`docs/packaging/P-28-audio-plan.md`（顶部 W7-C5 同步 + §0/§3/§4/§5/§7/§8/§9 改写：5 首 BGM + 24 条 SFX + 标题页已有《入墟》等）、`docs/packaging/P-06-audio-voice.md`（顶部同步 + §0/§1.2/§1.3/§2/§3.1/§6/§7/§8/§9.1/§10/§11/§12 改写：标题页有文件 BGM、55 合成 + 24 文件 SFX、旧 8 首不在仓库包等）。
5. 热文件标注：`src/scenes.js` 顶部新增 `W7-C5` 标注段（L11–13）；`src/audio.js`、`src/bgm.js`、`scenes.html` 未触碰。

## 2. 改哪些文件 + 行号

| 文件 | 变更 | 位置 |
|---|---|---|
| `src/scenes.js` | 顶部新增 W7-C5 标注段 | L11–13 |
| `src/scenes.js` | 斗法收场音 `sfx(victory/defeat/flee, true)` 加 `force` | L2249 |
| `src/scenes.js` | 制符成功统一 `alchemy_done`（文件音优先） | L5080 |
| `docs/packaging/P-28-audio-plan.md` | W7-C5 现状同步（顶部 + §0/§3/§4/§5/§7/§8/§9；§1/§2 标注为 W5 历史规划） | 顶部 L9；§0/§3/§4/§5/§7/§9 |
| `docs/packaging/P-06-audio-voice.md` | W7-C5 现状同步（顶部 + §0/§1.2/§1.3/§2/§3.1/§6/§7/§8/§9.1/§10/§11/§12） | 顶部 L9；各节标题 |
| `docs/review/w7/C5/walkthrough-report.json` | 15 触点实测 JSON（含 gaps/fixes/audio_http/bad_http） | — |
| `docs/review/w7/C5/shots/*.png` | 15 张 1920×1080 证据截图 | — |
| `docs/review/w7/C5/tools/walkthrough.py` | 可复跑走查脚本（自动起静态服务，2D/3D 两个 headless Chromium） | — |
| `docs/review/w7/C5/logs/*` | 门禁/走查原始输出 | — |
| `docs/handoff/REPORT_W7-C5.md` | 本报告 | — |
| `deliver/W7-C5/**` | 交付目录（报告副本 + manifest + 证据 JSON/脚本副本） | — |

## 3. 15 个触点逐项结果（证据见 `docs/review/w7/C5/walkthrough-report.json`）

| # | 触点 | 该响的 | 实测（`heard`） | 证据/备注 |
|---:|---|---|---|---|
| T01 | 标题页 | `theme-title-01.ogg`（72 s 循环）+ 菜单 `sfx-btn-click.ogg` | **true**：`loaded=true, duration=72, loop=true, rms=0.035, context=running`；`sfx_kinds=['click']`；`theme-title-01.ogg` HTTP 200 `audio/ogg` | `shots/01-title.png` |
| T02 | 开场·序章（入墟） | `archive`/`fog`/`seal` + 逐句 `bell`/`omen` | **true**：`archive→fog→seal→bell→click`；`ctx=running`；序章 `12500ms / 6 句` | `shots/02-prologue.png`；无独立 BGM（G-03） |
| T03 | 首卡 | 事件卡落入音 + 主游戏 BGM | **true**：首卡 `你从哪儿来`，`sfx_kinds=['seal']`；`bgm-main-01.ogg` `running/loop/rms=0.059` | `shots/03-first-card.png` |
| T04 | 山门全景 | `bgm-gate-01.ogg`（山门） | **true**：`track=gate, loop=true, rms=0.071, loaded=true` | `walkthrough-report.json`；3D 截图未留（见 §6）；入场环境/旁白文件不在包（G-02） |
| T05 | 试炼·斗法·剑冢 | `sword_ring`；出招 + 命中；`victory/defeat/flee` | **true**：拔剑 `['good','sword_ring']`；斗法 `['click','duel_hit','click','slash','duel_hit','click','click','victory']`（结果「胜」） | `shots/05a-sword.png`、`05b-duel.png`；含 C5 修复（force） |
| T06 | 破境（成/败） | `break_ok`/`seal`；`break_fail` | **true**：成 `['click','fog','ascend','break_ok','ascend','seal']`；败 `['click','fog','ascend','break_fail']` | `shots/06-breakthrough.png`、`06b-break-fail.png`；多拍音见 G-04 |
| T07 | 回响 | `echo`（`sfx-echo.ogg`） | **true**：`['echo']`（仅一条） | `shots/07-echo.png` |
| T08 | 账本（因果账） | `ledger_settle`（`sfx-ledger-settle.ogg`） | **true**：`['ledger_settle']` | `shots/08-ledger.png` |
| T09 | 命簿·图鉴 | `archive`（纸页）+ `codex_open` | **true**：`archive=['archive']`；`codex=['codex_open']` | `shots/09-codex.png` |
| T10 | 人物对话 | `talk_tick`（`sfx-talk-tick.ogg`） | **true**：`['talk_tick']` | `shots/10-person.png` |
| T11 | 丹道·制符 | `alchemy_done`（成丹/成符） + 过程音 | **true**：丹 `[...,'seal','alchemy_done']`；符 `[...,'fu_start','seal','click','alchemy_done']` | `shots/11a-alchemy.png`、`11b-fu.png`；含 C5 修复（制符统一 alchemy_done） |
| T12 | 渡劫 | `trib_thunder` + `bgm-tribulation-01.ogg` | **true**：`['trib_thunder']`；BGM `track=tribulation, rms=0.044` | `shots/12-tribulation.png` |
| T13 | 云游（御剑） | 5 技能 + 拾取 + 见闻 7 条文件音 | **true**：`yj_nine/slash/rain/seal/allsword` + `yj_pickup` + `yj_insight` 全部命中；`loaded=8, failed=[]`；探针 `buf 1→9` | 无文件 BGM（G-01）；3D 截图未留 |
| T14 | 后山（hub + 秘境） | 后山曲 + 环境底噪 + 秘境磬/息 | **true**：hub `bgm-backhill` `running/rms=0.073`、探针 `osc=1/buf=2`；秘境 `audio_on=true`、`bgm-backhill rms=0.079`、交互后 `osc 2→7` | 3D 截图未留；缺基线 GLB（G-05） |
| T15 | 结局（大限/离山） | `ending_bell` + 渡劫曲收束 + `brush_write` | **true**：`['open','ending_bell']`；`bgm ending=true, track=tribulation, rms=0.019`；抄录 `['brush_write']` | `shots/15-ending.png` |

- 全部 `/assets/voice/` 响应 **105/105 = HTTP 200 且 `content-type: audio/*`**（`summary.audio_http_non_200=[]`）。
- 证据截图 15 张均为 **1920×1080 PNG**（`01-title`、`02-prologue`、`03-first-card`、`05a-sword`、`05b-duel`、`06-breakthrough`、`06b-break-fail`、`07-echo`、`08-ledger`、`09-codex`、`10-person`、`11a-alchemy`、`11b-fu`、`12-tribulation`、`15-ending`），超过「证据 5 张」要求。

## 4. 「还缺什么」清单（如实记录，供 lead 排 1.0/1.0.1）

| ID | 级别 | 缺口 | 说明 / 建议 |
|---|---|---|---|
| G-01 | P1 | 云游（`yujian.html`）无文件 BGM / 连续环境底声 | 现有 8 条文件音（5 技能 + 破坏 + 拾取 + 见闻）与合成回退正常；`src/yujian` 未接 `bgm.js`。建议 lead 定：复用一首场景曲低音量或明确云游纯音效 |
| G-02 | P1 | 山门入场环境音/旁白文件不在当前仓库包 | `panorama.html` 引 `intro-amb.mp3` / `intro-a-full.mp3` / `intro-b-full.mp3`；当前 `public/assets/voice` 无这些文件（L-02 旁白 BLOCKED/旧台账；`intro-amb` 属历史发布树）。山门 BGM 正常 |
| G-03 | P2 | 序章（W7-A1）无 BGM/连续环境底声 | 12.5 s 只有 `audio.js` 合成点音；是否加铺底由 lead/A1/C2 口径定 |
| G-04 | P2 | 破境演出为多拍音而非单条 | D5 `break-cine` 正常节奏 `fog→ascend→break_ok→ascend→seal`；失败也先 `fog→ascend` 再 `break_fail`。与 C3「单事件一条主音」口径不同，属演出节拍设计；建议 lead 确认是否保留 `ascend` omen |
| G-05 | P2 | 基线缺失素材导致的 404（非本卡音频） | 实测 14 个唯一 404：`hero_face.png`、`npc/b_01.png`、`video/intro-*`、`pano/gate*.jpg`、`cg/s06_zhao.webp`、`cg/trib_stage.webp`、`mega/manifest.json`、多个 `.glb` 等；音频文件 0 缺失。未在本卡补素材 |
| G-06 | P2 | 标题页开场 CG 仍 `muted`/无配音（旧 P-06 P0-4） | `index.html` `opening-video muted`，`playOpening` 仅 `?intro=1` 且当前包内无 intro-a/b.mp4；主界面由 C1《入墟》承担声音 |

## 5. 怎么验（复跑命令 + 本次结果）

```bash
# 0) 走查（针对 dist 构建产物；自动起本地服务 + 两个 headless Chromium）
python3 docs/review/w7/C5/tools/walkthrough.py
# 本次：exit 0；15/15 heard；audio_http 105/105 200；日志 logs/walkthrough.log

# 1) 语法
node --check src/scenes.js && node --check src/audio.js && node --check src/bgm.js \
  && node --check src/title-theme.js && node --check src/prologue.js
# 本次：exit 0（logs/node-check.log）

# 2) 内容/首小时/链
node scripts/validate-content.mjs        # ERROR 0 · WARN 2 · exit 0
node scripts/test-first-hour.mjs         # PASS 88 · FAIL 0 · WARN 1 · exit 0
node scripts/check-chain.mjs             # OK 剑狱账只多一行… · exit 0

# 3) 授权台账（只读，未改）
node scripts/verify-rights-ledger.mjs > docs/review/w7/C5/logs/verify-rights-ledger.json
# 本次：exit 0；pass=true；matched 651/651；consistency 100.00%；missing/extra/hash/size/dup/incomplete 全 0

# 4) 构建与发布检查
npm run build:all                        # exit 0（logs/build-all.log）
node scripts/release-check.mjs           # 全部通过 · exit 0（logs/release-check.log）

# 5) 关联回归（触到 scenes.js）
node scripts/test-duel.mjs               # 199 PASS / 0 FAIL
node scripts/test-alchemy.mjs            # 125 PASS / 0 FAIL
node scripts/test-breaking-cine.mjs      # 135 PASS / 0 FAIL
```

## 6. 已知限制

1. **3D 页截图未保留**：`panorama.html` / `yujian.html` / `backhill.html` / `shijing.html` 在 SwiftShader 无头下 `page.screenshot` 等字体/渲染超时，本卡改用 BGM/音效诊断状态 + WebAudio 节点探针 + HTTP 200 记录证据；「证据 5 张」由 15 张 1920×1080 的 2D 触点截图满足。若需 3D 截图可由 W7-G3/G4 或真实 GPU 环境补。
2. **无头环境音频**：Chromium 无头允许 `--autoplay-policy=no-user-gesture-required`；真实浏览器首次手势解锁/移动端安全音量/静音记忆仍建议 W7-C4/G4 真机复测（本卡未改 C4 范围）。
3. **本地 clone 基线缺素材**：见 G-05；只影响图片/GLB 404，不影响音频请求（105/105 200）。
4. **文档同步范围**：`P-28`/`P-06` 保留历史规划/旧发布树快照并标注「历史快照」，顶部有 W7-C5 现状块；未改 L-02 台账与任何音频文件。
5. **未改代码文件**：`src/audio.js`、`src/bgm.js`、`scenes.html` 未触碰；只改 `src/scenes.js`（顶部标注 + 2 处音效修复）。

## 7. 是否影响既有门禁

- `validate-content`：**ERROR 0 · WARN 2**（与基线一致）。
- `test-first-hour`：**88/0/1**（既有 WARN Ⅲ-7）。
- `check-chain`：exit 0。
- `build:all`：exit 0。
- `release:check`：全部通过（exit 0）。
- `verify-rights-ledger`：**651/651 · 100.00%**（未改台账/音频）。
- 关联测试：`test-duel` 199/0、`test-alchemy` 125/0、`test-breaking-cine` 135/0。
- 未改路由、存档 key；未 push `integration` / `main`；未 force。

## 8. 交付与推送状态

- 本地交付分支：`deliver/W7-C5`（基于 `lingxu/integration @ d769fbb`）；交付内容：`deliver/W7-C5/`（报告副本 + manifest + 证据 JSON/脚本副本）。
- 主提交：`47bfb4b0115f464e24756d152bb5162e5fff47cd`（`feat(W7-C5): 声音走查 15 触点 + 修复斗法收场/制符音 + 同步音频口径文档`）。
- push 状态：**已推送成功** `refs/heads/deliver/W7-C5` → `https://github.com/Hangee-AI/xiuxian-assist.git`（`* [new branch] deliver/W7-C5 -> deliver/W7-C5`，exit 0）；未 push `integration` / `main`；未 force；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`），未写入任何文件/报告/`.git/config`/日志。
- 远端交付分支：`origin/deliver/W7-C5` @ `47bfb4b0115f464e24756d152bb5162e5fff47cd`（本回填提交后为新的 `deliver/W7-C5` HEAD；非 force）。
