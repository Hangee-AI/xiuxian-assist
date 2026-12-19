# R-21 H5 · 新旧对照册（旧版 / 现版 rc.2 / 改后）

> 口径：`旧版` 列只引用仓库现存素材与历史文档；**拿不到 0.3.1 / 0.4.0 实机截图的，明确写「无实机素材，以 XX 为据」，不补画、不伪造**。
> `现版 rc.2` 列优先使用仓库里 2026-12-18 / rc.2 期留存的 ui2 / W5-VF2 / yujian / P-20 截图；无截图的写文档依据。
> `改后` 列全部取自本轮 H5 合并树 `build:all` 产物实机截图（`docs/review/r21/H5/shots/`），附实测数据。
> 六组：场景背景、标题页、开场 CG、BGM/音效、后山、云游。

## 1. 场景背景（2D 场景国画旧图 vs H-03W 夜色 v3）

| 旧版（0.3.1 / 0.4.0） | 现版 rc.2 | 改后（R-21 H5・rc.3 候选） |
|---|---|---|
| **无 0.3.1 / 0.4.0 实机截图**。以 `docs/handoff/FIXPLAN_2026-12-19_VISUAL_AUDIO_ROLLBACK.md` §1.1 记录 + 仓库同源旧图素材为据（0.3.1 线上旧图 `sect-map-hi.jpg` / `gate-v2.jpg` 等仍留在 `public/assets/scenes/`，H1 报告记录「与 0.3.1 逐字节一致」）。<br>旧图舆图素材：`public/assets/scenes/sect-map-hi.jpg`<br>回退后实机（H1，非 0.3.1 实机）：`docs/review/r21/H1/screenshots/1920/01-map-1920x1080.png` | 12 场景全部为 H-03W 夜色 `*-v3.webp`（雪山/黑山天梯）。证据：`docs/review/W5-VF2/shots/vf2-05-scene-hud-1440.png`（山门 v3 夜景）、`docs/art/H-03-scenes-refresh.md`（12 项 v3 清单）。 | 12 场景全部回旧图（收敛轮后 4 张旧图主路径直接命中 `.jpg`，`.webp` 保留兜底；主图 404 = 0）；H5 逐场景实测 `naturalWidth` 正常：<br>舆图 `sect-map-hi.jpg`(2848)、山门 `gate-v2.jpg`(2730)、广场 `plaza.jpg`(2048)、藏经阁 `pano/library.jpg`(2880)、森林 `pano/forest.jpg`(2880)、丹房 `pano/alchemy.jpg`(2176)、剑冢 `pano/sword.jpg`(2880)、秘境 `pano/realm.jpg`(2880)、渡劫台 `tribulation.jpg`(2848)、符山 `pano/fu.jpg`(2680)、阵眼 `pano/zhen.jpg`(2680)、百宝阁 `pano/shop.jpg`(2680)。<br>截图：`../shots/1920x1080/14-map.png` ～ `25-shop.png`（390 同名见 `../shots/390x844/`）。<br>实机图例：![改后舆图](../shots/1920x1080/14-map.png) ![改后山门](../shots/1920x1080/15-gate.png) |

## 2. 标题页（旧主视觉 → rc.2 新主视觉 + 旧宋体 → H2 书法体 A）

| 旧版（0.3.1 / 0.4.0） | 现版 rc.2 | 改后（R-21 H5・rc.3 候选） |
|---|---|---|
| **0.3.1 / 0.4.0 无单独实机截图**；以 P-20 v0.3.0 实机为旧版据：`docs/review/P-20/p20-s01-title-v0.3.0-1440x900.png`（`keyart-v3-a` 雪山主视觉 + 思源宋体标题）；W5 改动前后对照：`docs/review/W5/ui/before-title-1440x900.png`。 | `docs/review/ui2/final-01-title.png`（rc.2 期实机，2026-12-18）：主视觉已换 B1 `keyart-title-16x9`（石牌楼+红绸+云阶），标题仍是思源宋体硬衬线堆叠（H2 报告 §3 描述）。 | 保留 B1 主视觉，标题改 **A 马善政毛笔楷书**（`Lingxu Title A`，本地子集，无外链），暖金 `#e8c98a` + 左侧暗青渐变压底；`data-title=A`、字体 loaded、1920/390 均无横向溢出（H2 验收）。<br>本轮 H5 实测：`document.fonts` 命中 `Lingxu Title A`，`data-title=A`，1920×1080 与 390×844 截图：![改后标题 1920](../shots/1920x1080/01-title.png) ![改后标题 390](../shots/390x844/01-title.png) |

## 3. 开场 CG（旧山门 intro-a/b + 旁白+amb / rc.2 直跳序章 / 改后回旧链路）

| 旧版（0.3.1 / 0.4.0） | 现版 rc.2 | 改后（R-21 H5・rc.3 候选） |
|---|---|---|
| **0.3.1 / 0.4.0 实机版本号未留存**；以历史归档截图 `docs/review/shots/04-pano-tap.png`、`05-intro-a-early.png`、`06-intro-a-mid.png`、`07-intro-later.png`（山门全景「点击·入墟」→ `intro-a`/`intro-b` 视频+字幕），以及 FIXPLAN §1.2 / H3 报告为据。 | 无实机截图。以 `docs/handoff/FIXPLAN_2026-12-19_VISUAL_AUDIO_ROLLBACK.md` §1.2 与 `docs/handoff/REPORT_W7-A1.md` 为据：`新开一世` 直跳 `scenes.html?first=1`，取消山门全景视频/旁白，改 12.5s 文字序章（`src/prologue.js`，`keyart-v3-a` 静图）。 | 恢复旧链路：标题 → `panorama.html?first=1` 山门全景点击门槛（带「跳过 ›」）→ `intro-a.mp4` → `intro-b.mp4` + `intro-a-full.mp3` / `intro-b-full.mp3` 旁白 + `intro-amb.mp3` 环境音 → 叩门 → `scenes.html?first=1` 身份 → 首卡。<br>本轮 H5 实测音频元素：标题 `bgm-1.mp3` 播放；introA 同时 `intro-amb.mp3`(vol 0.126)+`intro-a-full.mp3`(vol 0.294)；introB `intro-a-full` 暂停、`intro-b-full` 播放；intro 结束后三条 intro 音频全暂停、`bgm-1.mp3` 起播（无叠加）。<br>截图：![门槛](../shots/1920x1080/02-pano-tap.png) ![intro-a](../shots/1920x1080/03-intro-a.png) ![intro-b](../shots/1920x1080/04-intro-b.png) |

## 4. BGM / 音效（0.4.0 旧 8 首 mp3 + 合成音效 / rc.2 W7 5 首 ogg + 24 sfx ogg / 改后回旧 + 试听页）

| 旧版（0.3.1 / 0.4.0） | 现版 rc.2 | 改后（R-21 H5・rc.3 候选） |
|---|---|---|
| **无实机音频截图**（仓库未存 0.4.0 音频界面/波形）。以 FIXPLAN §1.3/§2 与 H4 报告为据：0.4.0 旧 8 首 MP3（`public/assets/voice/bgm/bgm-1..6.mp3` + `battle.mp3` + `ending.mp3`）+ 关键音效走 WebAudio 合成；授权台账标红待确认（`docs/packaging/A-21-rights-ledger.md`）。 | 无实机截图。以 FIXPLAN §1.3/§2 与 H4 报告 §2.1–2.2 为据：W7 5 首 `.ogg`（`theme-title-01.ogg` / `bgm-gate-01.ogg` / `bgm-main-01.ogg` / `bgm-backhill-01.ogg` / `bgm-tribulation-01.ogg`）+ 24 条 `sfx-*.ogg`；文件仍在 `public/assets/voice/`（H4 口径「文件保留、代码不引用」）。 | 代码回退旧 8 首 MP3：主菜单/日常 `bgm-1..6.mp3`，战斗/渡劫 `battle.mp3`，结局 `ending.mp3`；W7 ogg 与 24 `sfx-*` 在运行时引用为 0（`release-check` 全 PASS；H4 `grep-evidence.txt`）。<br>实测：H4 `bgm-browser.json` title/main/tribulation/ending 四段均 `ok=true`（rms 0.0607 / 0.0429 / 0.0187 / 0.0370，no_overlap=true）；H4 `sfx-coverage.json` 52 key 均有声、filePlays=0；H5 走查标题 `bgm-1.mp3`（390 为 `bgm-3.mp3`）、intro 旁白+amb、过场后 `bgm-1.mp3` 无重叠。<br>12 条音效 × 3 候选试听页（未接入线上）：![试听页 1920](../shots/audio-audition-1920x1080.png) ![试听页 390](../shots/audio-audition-390x844.png) |

## 5. 后山（J1 未合入，本轮只记录现状）

| 旧版（0.3.1 / 0.4.0） | 现版 rc.2 | 改后（R-21 H5・rc.3 候选） |
|---|---|---|
| **0.3.1 / 0.4.0 无单独实机截图**；以 P-20 v0.3.0 实机为旧版据：`docs/review/P-20/p20-s10-backhill-v0.3.0-1440x900.png`（后山·山坳，同 3D 场景）；12-14 基线参考：`docs/review/shijing/hs-01-back.png`（1024×576）。 | `docs/review/ui2/final2-shijing-back.png`、`docs/review/ui2/final2-shijing-deep.png`（rc 期实机，后山·山坳 3D）。 | 现状与 rc.2 相同（J1 尚在做，未合入）；本轮实机：`shijing.html?from=scenes#back`，标题 `灵墟 · 后山秘境`，1 个 WebGL canvas，HUD 正常（入山寻物/观景录 0/20/音息/回舆图/回标题），双视口截图：![后山 1920](../shots/1920x1080/26-backhill.png) ![后山 390](../shots/390x844/26-backhill.png)<br>已知问题见 H5 报告「走查发现」与「待 J1 合入后复走项」。 |

## 6. 云游（J2 未合入，本轮只记录现状）

| 旧版（0.3.1 / 0.4.0） | 现版 rc.2 | 改后（R-21 H5・rc.3 候选） |
|---|---|---|
| **0.3.1 / 0.4.0 无单独实机截图**；以仓库旧 3D 云游截图 `docs/review/shots/old-petal3d.png`（`petal3d.html` 风回原）与 FIXPLAN §2「云游回旧/优化 J2」为据。 | `docs/review/yujian/01-gate.png`、`04-fly.png`、`07-cg.png`（当前 `yujian.html` 灵墟山门云游，见闻 0/6 / 三机位）。 | 现状与 rc.2 相同（J2 尚在做，未合入）；本轮实机：`yujian.html?from=more`，标题 `灵墟 · 云游`，1 个 WebGL canvas；1920 正常进入山门云阶，390×844 先弹「请横屏游玩 · 云游」提示，点「仍要竖屏游玩」后可进入（见 `27a-yujian-portrait-guard.png` / `27-yujian.png`）：![云游 1920](../shots/1920x1080/27-yujian.png) ![云游 390 提示](../shots/390x844/27a-yujian-portrait-guard.png) ![云游 390 继续](../shots/390x844/27-yujian.png)<br>已知问题见 H5 报告「走查发现」与「待 J2 合入后复走项」。 |

---

### 证据索引
- 本轮走查全量数据：`docs/review/r21/H5/walkthrough.json`
- 本轮录屏：`docs/review/r21/H5/videos/flow-1920x1080.mp4`（59.88s，H.264+AAC）、`flow-390x844.mp4`（46.48s，H.264+AAC）
- 本轮截图：`docs/review/r21/H5/shots/1920x1080/`、`docs/review/r21/H5/shots/390x844/`（各 36 张）
- 历史素材：`docs/review/P-20/`（v0.3.0 实机）、`docs/review/ui2/`（rc.2 期界面）、`docs/review/W5-VF2/`（H-03W 后 v3 场景）、`docs/review/shots/`（历史开场/petal3d）、`docs/review/yujian/`、`docs/review/shijing/`
