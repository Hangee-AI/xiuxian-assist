# rc.3 验收材料 · 分支 `deliver/R21-H4only`

> 基线：`origin/main` @ `0484be026326c7b404e10212865b026d8585c7db`（含 `d5fd84d` 之后的 R22 文档两提交）
> 内容：H1–H4 从 R21-H5 剥离到最新 main；J1–J4 / petal3d / petal.html / yujian* 改动不带；H5 收敛轮不带；`test-w7-j00` 修绿。

## 目录

| 目录 | 内容 |
|---|---|
| `h2/` | H2 定稿 A（马善政）默认（无 `?title=`）实机截图 1920×1080 / 390×844，及 `h2-default-check.json` |
| `h1/` | H1 十二场景新旧对照：`index.html` 画廊、`compare/` 12 张并排图、`current/` 12 张 1920×1080 现版实机、`old/` 12 张旧 0.3.1/0.4.0 基线图预览、`h1-verify.json` |
| `h3/` | H3 进场 CG 1920 录屏 `videos/h3-flow-1920x1080.mp4`（含旁白 + amb 音轨）、`videos/h3-flow-1920x1080-intro-audio.webm`、`audio-levels.txt`、`h3-flow-audit.json`、7 张分镜截图 `shots/` |
| `h4/` | H4 八首 BGM 对照说明 `bgm-compare.md` / `bgm-compare.html`、本轮 BGM/页面/音效实测 JSON、`audio-audition-manifest.md`（`docs/review/audio-audition/` 清单与本地打开方式）、W7 24 条音效留档试听 `sfx24-audition.html` + `sfx24/` + `sfx24-manifest.json` |
| `walkthrough/` | 30–60s 走查录屏 `walkthrough-rc3-1920x1080.mp4`（30.52s）：标题 → 山门全景 → 叩门 → 身份 → 首卡 → 舆图 → 十二场景；`walkthrough-stages.json` |
| `gates/` | 门禁完整日志：`node-check.log`、`validate-content.log`、`release-check.log`、`build-all.log`、`test-summary.txt`、`tests/*.log`（30 个 test-* 全量）、`test-w7-j00-before.log`、`test-w7-j00-after.log`、H4 实测日志 |

## 快速打开

- H1 新旧对照：浏览器打开 `docs/review/rc3-accept/h1/index.html`
- H4 BGM 对照试听：`docs/review/rc3-accept/h4/bgm-compare.html`（或 `bgm-compare.md`）
- H4 音效候选试听页：`docs/review/audio-audition/index.html`（清单与本地打开方式见 `h4/audio-audition-manifest.md`）
- H4 W7 24 条音效留档试听：`docs/review/rc3-accept/h4/sfx24-audition.html`
- H3 进场 CG 录屏：`docs/review/rc3-accept/h3/videos/h3-flow-1920x1080.mp4`（1920×1080，43.28s，H.264 + AAC；旁白/amb mean −36.9 dB、max −15.2 dB）
- 总走查录屏：`docs/review/rc3-accept/walkthrough/walkthrough-rc3-1920x1080.mp4`（1920×1080，30.52s；为压进 30–60s，进场段用界面「跳过 ›」，完整进场 CG 见 H3 录屏）

## 重要口径与已知点

- **版本号未改**：`package.json` 仍 `1.0.0-rc.2`（由 lead 改）。
- **不含 petal3d**：本分支不含 `bb39dca`（H4 的 petal3d 发布链提交），`sw.js` 无改动；`scripts/{release-check.mjs,pack.mjs,publish.sh}` 不含任何 petal3d 断言/预缓存。`release:check` 66 PASS / 0 FAIL，未硬改断言。
- **H5 收敛轮不带**：`00ead95`（旧图 JPG 404、390 首卡 toast、结算页 HUD、旧用例口径）未带入，导致：
  - 构建后 `dist` 的 4 张旧图主路径 JPG 被 `slim-dist` 转 WebP 并删除，首次进场景有 1 次 404 后由 `oldImg` 兜底到同图 WebP（画面正常，`h1-verify.json` 已逐项记录）；
  - 6 个 `test-*` 仍按旧口径/环境断言失败（详见 `../handoff/REPORT_R21-H4only.md`），非 H1–H4 玩法故障。
- **`src/yujian/fx.js` 的 H4 音频清理未带**：按「yunjian* 相关一律不带」，H4 `aae7cdd` 中仅此文件的 `SFX_FILES = {}` hunk 未带入；`publish.sh` 仍会剔除全部 `sfx-*.ogg`，云游加载到时会走原有 WebAudio 合成兜底。
- **授权状态**：旧 8 首 BGM 与两条 intro 旁白在 `docs/packaging/A-21-rights-ledger.md` 仍标红「待用户确认授权」。
