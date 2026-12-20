# rc.3 验收材料 · 分支 `deliver/R21-H4only`

> 基线：`origin/main` @ `0484be026326c7b404e10212865b026d8585c7db`
> 内容：H1–H4 从 R21-H5 剥离到最新 main；J1–J4 / petal3d / petal.html / yujian* 改动不带；H5 收敛轮的 **6 个测试口径 + 3 处显示修复** 已在收尾轮补带（见 `docs/handoff/REPORT_R21-H4only.md` §8）；`test-w7-j00` 已修绿。

## 目录

| 目录 | 内容 |
|---|---|
| `h2/` | H2 定稿 A（马善政）默认（无 `?title=`）实机截图 1920×1080 / 390×844，及 `h2-default-check.json`（两视口均 `data-title=A`、字体 loaded、0 error） |
| `h1/` | H1 十二场景新旧对照：`index.html` 画廊、`compare/` 12 张并排图、`current/` 12 张 1920×1080 现版实机、`old/` 12 张旧 0.3.1/0.4.0 基线图预览、`h1-verify.json`（12/12 主路径直接命中旧图 JPG，HTTP≥400 = 0、pageErrors = 0） |
| `h3/` | H3 进场 CG 1920 录屏 `videos/h3-flow-1920x1080.mp4`（41.48s，含旁白 + amb 音轨）、`videos/h3-flow-1920x1080-intro-audio.webm`、`audio-levels.txt`（mean −36.7 dB / max −15.4 dB）、`h3-flow-audit.json`（pageErrors 0 / requestFailed 0）、7 张分镜截图 `shots/` |
| `h4/` | H4 八首 BGM 对照说明 `bgm-compare.md` / `bgm-compare.html`、本轮 BGM/页面/音效实测 JSON、`audio-audition-manifest.md`（`docs/review/audio-audition/` 清单与本地打开方式）、W7 24 条音效留档试听 `sfx24-audition.html` + `sfx24/` + `sfx24-manifest.json` |
| `walkthrough/` | 新走查录屏 `walkthrough-rc3-1920x1080.mp4`（32.0s）：标题 → 山门全景 → 叩门 → 身份 → 首卡 → 舆图 → 十二场景；`walkthrough-stages.json`；1920/390 双视口审计 `walkthrough-audit-r2.json`（两视口 consoleErrors 0 / pageErrors 0 / HTTP≥400 0；首卡 toast 不可见、不重叠） |
| `gates/` | 首轮门禁日志；`gates/round2/` 为收尾轮最终门禁全量日志：`node-check.log`、`validate-content.log`、`release-check.log`（66 PASS / 0 FAIL）、`build-all.log`（exit 0）、`test-summary.txt`（30/30 rc=0）、`tests/*.log`（30 个全量）、`test-w7-j00-before.log`、`test-w7-j00-after.log`、H4 实测日志 |

## 快速打开

- H1 新旧对照：`docs/review/rc3-accept/h1/index.html`
- H4 BGM 对照试听：`docs/review/rc3-accept/h4/bgm-compare.html`（或 `bgm-compare.md`）
- H4 音效候选试听页：`docs/review/audio-audition/index.html`（清单与打开方式见 `h4/audio-audition-manifest.md`）
- H4 W7 24 条音效留档试听：`docs/review/rc3-accept/h4/sfx24-audition.html`
- H3 进场 CG 录屏：`docs/review/rc3-accept/h3/videos/h3-flow-1920x1080.mp4`（1920×1080，41.48s，H.264 + AAC）
- 总走查录屏：`docs/review/rc3-accept/walkthrough/walkthrough-rc3-1920x1080.mp4`（1920×1080，32.0s；进场段用界面「跳过 ›」，完整进场见 H3 录屏）

## 口径与已知点

- **版本号未改**：`package.json` 仍 `1.0.0-rc.2`（由 lead 改）。
- **不含 petal3d**：本分支不含 `bb39dca`；`sw.js` 无改动；`scripts/{release-check.mjs,pack.mjs,publish.sh}` 无任何 petal3d 断言/预缓存；`release:check` 66 PASS / 0 FAIL，未硬改断言。
- **最终门禁**：30/30 `test-*` 全绿（含 `test-w7-j00` PASS 64 / FAIL 0）；`release:check` 66/0；`build:all` exit 0；`validate-content` ERROR 0 / WARN 2；1920 与 390 走查 consoleErrors / pageErrors / 404 均为 0。
- **授权状态**：旧 8 首 BGM 与两条 intro 旁白在 `docs/packaging/A-21-rights-ledger.md` 仍标红「待用户确认授权」。
- **`src/yujian/fx.js` 未清理**：按 yunjian* 不带，云游 `SFX_FILES` 仍映射 8 条 `sfx-yj-*.ogg`；`publish.sh` 会剔除 `sfx-*.ogg`，届时云游音效走原有 WebAudio 合成兜底。
