# REPORT_R23-ACCEPT · 灵墟 R-23 第 1 批：rc.3 验收材料终版汇编

> 日期：2026-12-20
> 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git`
> 基线：`origin/deliver/W8-INT2 @ fb2852fbedc8c7a0f6f6525c2be71b679984fa83`（H1–H4 已在内）
> 交付分支：`deliver/R23-ACCEPT`（从 fb2852f 拉出，仅提交验收材料；未 force、未推 `main` / `lingxu/integration`）
> 版本号：未改（`package.json` 仍 `1.0.0`，由 lead 管）
> 改动范围：仅新增 `docs/handoff/REPORT_R23-ACCEPT.md` 与 `docs/review/r23/accept/**`；**未改任何源码 / 版本号 / 既有旧文件**
> 索引页（离线可看）：`docs/review/r23/accept/index.html`

## 0. 结论（先看结果）

| 项 | 结果 | 关键数字 / 证据 |
|---|---|---|
| H2 标题方案 A 三档截图 | PASS | 1920×1080 / 1366×768（**本轮新拍**）/ 390×844；`data-title=A`、`Lingxu Title A` loaded、无溢出无裁切、page/console error 0 |
| H1 十二场景新旧对照 | PASS | 12 组三栏 HTML + 24 图 + 12 并排图；12/12 实际加载命中旧图，page/console/HTTP≥400 均 0 |
| H3 进场 CG 30–60s 录屏 | PASS（口径待 lead 定） | 1920×1080 **42.76s**、390×844 **34.00s**；旁白+amb 实测可闻（mean −37.0/−36.6 dB，max −14.5/−15.5 dB）；page/console error 0 |
| H4 BGM 对照 + 试听页 | PASS（授权/1 处观测待定） | 旧 8 首映射与 rc.2 W7 5 首对照页 + 试听；试听页 file:// 可开：12 类 / 36 候选 / 36 可加载 / 首条可播；BGM 授权仍标红「待用户确认授权」 |
| 全路径走查录屏（双视口） | PASS | 1920×1080 **119.76s**、390×844 **53.84s**；两视口 pageErrors 0 / consoleErrors 0 / HTTP≥400 0 / requestFailed 0 |
| 门禁 | PASS | `node --check` 238/238 OK；`validate-content` ERROR 0 / WARN 2；`release-check` **66 PASS / 0 FAIL**；`test-*` **30/30 rc=0** |
| 与 R22v2 B6 冲突面 | 已报 | 文本冲突：`scripts/publish.sh`、`scripts/test-title-page.mjs`、`scripts/test-w7-b5.mjs`、`src/main.js`；`pack.mjs`/`release-check.mjs` 自动合并但有语义冲突（详见 §7） |

## 1. 基线与执行环境

- 基线核对：`git rev-parse origin/deliver/W8-INT2` = `fb2852fbedc8c7a0f6f6525c2be71b679984fa83`；交付分支 `deliver/R23-ACCEPT` 从该提交拉出。
- 环境：Linux / Node v22.23.4 / 系统 Chrome 157.0.8103.38（`/opt/google/chrome/chrome`）/ Python Playwright / ffmpeg。
- 依赖与构建：`npm ci --ignore-scripts` → `npm run build:all`（exit 0，日志 `docs/review/r23/accept/gates/build-all.log`）；构建产物 `dist/` 用本地静态服务 `http://127.0.0.1:8791` 拍摄/走查；`dist/`、`node_modules/` 不入库。构建产生的根目录可再生脚本（`abyss.js` 等）已清理，未提交。
- 所有截图、录屏、门禁均在本树 fb2852f 上重拍或重取，未沿用旧分支截图。
- 本轮脚本（可复跑，位于 `docs/review/r23/accept/tools/`）：`capture_h2.py`、`capture_h1.py`、`record_h3.py`、`verify_h4.py`、`walkthrough.py`、`ls-fixture.json`（本地存档夹具）。

## 2. 交付物与证据路径（`docs/review/r23/accept/`）

| 类别 | 路径 |
|---|---|
| 总索引（离线 HTML） | `docs/review/r23/accept/index.html`（`index-verify.json`：图片/链接/视频离线核验） |
| H2 | `h2/H2-default-A-1920x1080.png`、`h2/H2-default-A-1366x768.png`、`h2/H2-default-A-390x844.png`、`h2/h2-check.json` |
| H1 | `h1/index.html`（12 组三栏）、`h1/old/*.jpg`（12）、`h1/current/*.png`（12）、`h1/compare/*.jpg`（12）、`h1/h1-verify.json` |
| H3 | `h3/videos/h3-flow-1920x1080.mp4`、`h3/videos/h3-flow-390x844.mp4`、`h3/videos/*-intro-audio.webm`、`h3/shots/*.png`（14）、`h3/h3-flow-audit.json`、`h3/audio-levels.txt` |
| H4 | `h4/bgm-compare.html`、`h4/bgm-compare.md`、`h4/bgm-assets.json`、`h4/bgm-runtime-probe.json`、`h4/audio-audition-manifest.md`、`h4/audition-verify.json`、`h4/audition-page.png` |
| 走查 | `walkthrough/walkthrough-rc3-1920x1080.mp4`、`walkthrough/walkthrough-rc3-390x844.mp4`、`walkthrough/walkthrough-stages.json`、`walkthrough/shots/*.jpg` |
| 门禁 | `gates/node-check.log`、`gates/validate-content.log`、`gates/release-check.log`、`gates/test-summary.txt`、`gates/tests/*.log`（30 个）、`gates/build-all.log` |

## 3. 分项实机验收

### 3.1 H2 标题方案 A（1920×1080 / 1366×768 / 390×844）

- 打开 `dist/` 根（无 `?title=` 参数），`data-title` 均为 `A`；`Lingxu Title A` 字体 `loaded`；关闭健康忠告条（`lingxu.legal.health.v1=1`）以完整露出页脚。
- 三档均含：标题字标 / 2 主菜单 + 8 副菜单 / 存档条（`#title-save-text`）/ 页脚（快捷键、版本、合规按钮）。
- 不裁切核验：`.title-shell`、`.title-menu`、`.title-save`、`.title-foot`、`.title-legal` 及其全部可见子节点均在视口内；无 `overflow` 隐藏裁切；`documentElement.scrollWidth == innerWidth`。

| 视口 | 字号 | `.title-shell` 上下 | 存档条 bottom | 页脚 bottom / 视口高 | 横向溢出 | 裁切 | page/console err |
|---|---|---|---|---|---|---|---|
| 1920×1080 | 112px | 154.7 / 925.3 | 769.3 | 893.3 / 1080 | false | 无 | 0 / 0 |
| 1366×768 | 98.35px | 5.9 / 762.1 | 606.1 | 730.1 / 768 | false | 无 | 0 / 0 |
| 390×844 | 58.5px | 68.7 / 775.3 | 595.3 | 753.3 / 844 | false | 无 | 0 / 0 |

证据：`docs/review/r23/accept/h2/h2-check.json` 与三张截图；1366×768 为本轮新增拍摄。

### 3.2 H1 十二场景新旧对照（12 组 × 三栏）

- 页面：`docs/review/r23/accept/h1/index.html`。每组三栏 = 左「旧（0.3.1/0.4.0 基线素材）」/ 中「现 rc.3 实机 1920×1080」/ 右「核验与说明」。
- 旧侧：从本树 `public/assets/scenes/*.jpg`、`public/assets/pano/*.jpg` 原样复制到 `h1/old/`（仓库无 0.3.1/0.4.0 十二场景实机截图，页面已注明不伪造）。
- 现侧：fb2852f 构建产物 `scenes.html?scene=<key>` 实拍 1920×1080，逐场景等 `#bg-img` 加载完成后截图；无命格浮层/面板遮挡。
- 12/12 场景实际 `currentSrc` 命中旧图（`sect-map-hi.jpg` / `gate-v2.jpg` / `plaza.jpg` / `pano/{library,forest,alchemy,sword,realm,fu,zhen,shop}.jpg` / `tribulation.jpg`），naturalWidth 2048–2880；`pageErrors` / `consoleErrors` / `httpErrors` 全 0（`h1/h1-verify.json`）。
- 离线核验：`h1/index.html` 24 张图片全部加载、25 条链接无缺失（`index-verify.json`）。

### 3.3 H3 进场 CG 录屏（30–60s，双视口，含旁白 + amb）

- 流程（实际 rc.3 链路）：标题 → 新开一世 → 山门全景（intro-a/b 进场 CG，旁白 `intro-a-full.mp3` / `intro-b-full.mp3` + 环境音 `intro-amb.mp3`）→ 叩门 → 身份 → 首卡。
- 录屏：H.264 + AAC 48k 立体声；音轨为页面内 `MediaRecorder` 对真实播放的 `<audio>`（旁白+amb）混音捕获后按偏移 mux 入 mp4（非声卡采集；入场结束后 BGM 不并入录屏音轨）。

| 视口 | 时长 | 音轨 mean / max | 首卡时刻（自打开页） | 首卡 | page/console err |
|---|---|---|---|---|---|
| 1920×1080 | 42.76 s | −37.0 / −14.5 dB | 41.52 s | 你从哪儿来（出身卡） | 0 / 0 |
| 390×844 | 34.00 s | −36.6 / −15.5 dB | 32.88 s | 你从哪儿来（出身卡） | 0 / 0 |

- 入场音频状态实测（`h3-flow-audit.json`）：A 段 `intro-amb.mp3` loop=true vol=0.126 + `intro-a-full.mp3` vol=0.294 均 playing；B 段 `intro-a-full` paused、`intro-b-full` playing vol=0.294、amb 继续；入场结束三者 paused 后 BGM 起播。`requestFailed` 0。
- **口径说明（待 lead 定）**：dispatch §2 A2 写「新开一世 → 12s 序章（可 Esc 跳）→ 山门全景」，但 rc.3 实际实现中 12.5s 文字序章默认停用（仅 `?prologue=1` 回看；`src/prologue.js` / `src/main.js`），新开一世直接进山门全景播 intro-a/b 进场 CG。本录屏按实际链路录制，未伪造文字序章。

### 3.4 H4 BGM 对照 + 音效试听页

- 对照页（离线）：`docs/review/r23/accept/h4/bgm-compare.html`（含 8 首旧曲 + 5 首 W7 留档试听播放器）；说明：`h4/bgm-compare.md`。
- 旧 8 首映射（`src/bgm.js:22-25`、`:461`、`:475-478`、`:749-765`、`:778`）：主菜单/山门/主游戏/后山日常共用 `bgm-1..6.mp3`（随机洗牌或 `bgmPick` 指定，播完换曲淡出 700ms/淡入 900ms）；战斗/渡劫 → `battle.mp3`；结局/大限 → `ending.mp3`；`audioLevels().music × 0.85`（默认 `level=0.42`）。
- rc.2 之前（W7）映射（`git 30f50cb3^:src/bgm.js:43-53` / `title-theme.js`）：标题 `theme-title-01.ogg`、山门 `bgm-gate-01.ogg`、主游戏 `bgm-main-01.ogg`、后山 `bgm-backhill-01.ogg`、渡劫/结局 `bgm-tribulation-01.ogg`；rc.3 已下线，`src/title-theme.js:8` `TITLE_THEME_URL=''`、`:14` 改走旧日常曲；5 个 `.ogg` 文件保留源树、运行/发布引用 0。
- 构建产物实测（`h4/bgm-runtime-probe.json`，Chrome 157 + autoplay 允许）：

| 段落 | 实测激活曲目 | 备注 |
|---|---|---|
| title | `bgm-2.mp3` | PASS |
| main | `bgm-2.mp3` + `bgm-6.mp3` 同刻 playing（`bgm-5` paused） | 旧曲库已回；**观测到 2 条日常曲同时 playing**（疑似同一次手势两次 `startDaily` 竞态），待 lead 定是否必修 |
| tribulation | `battle.mp3` | PASS（`bgm-6` 已 paused） |
| ending（showDeath → `.lx-final`） | `ending.mp3` | PASS |

- 音效试听页（H4 已交，本轮只引用并核验）：`docs/review/audio-audition/index.html`；清单 `h4/audio-audition-manifest.md`。离线 `file://` 实测（`h4/audition-verify.json`）：12 类 / 36 个音频元素 / 36 文件存在 / 36 元数据加载成功 / 首条 `01-click-confirm-A.mp3` currentTime 0.29s / pageErrors、consoleErrors 0。未选中的候选未上线，运行时仍是旧 WebAudio 合成兜底（`src/audio.js:817-819` 仅保留 `chest_open.mp3`）。
- 授权：旧 8 首 BGM 与两条 intro 旁白仍在 `docs/packaging/A-21-rights-ledger.md:15-28` 标红「待用户确认授权」。

### 3.5 全路径走查录屏（双视口，11 阶段）

- 阶段：标题 → 山门全景 → 叩门 → 首卡 → 舆图 → 12 场景 → 后山 → 斗法 → 渡劫 → 结算 → 图鉴。
- 结果：`walkthrough/walkthrough-stages.json`；页面错误/控制台错误/HTTP≥400/请求失败全部为 0。

| 视口 | 时长 | 视频 | pageErrors | consoleErrors | HTTP≥400 | requestFailed |
|---|---|---|---|---|---|---|
| 1920×1080 | 119.76 s | `walkthrough/walkthrough-rc3-1920x1080.mp4` | 0 | 0 | 0 | 0 |
| 390×844 | 53.84 s | `walkthrough/walkthrough-rc3-390x844.mp4` | 0 | 0 | 0 | 0 |

- 走查说明（如实）：
  - 标题「新开一世」带 `?nointro=1` 跳过进场 CG（完整进场见 H3）；
  - 12 场景用 `scenes.html?scene=<key>` 深链逐场景实拍（与 H1 同法；舆图部分地点快捷点会进全景，2D 场景保留深链）；
  - 后山经 `更多 → 后山秘境` 进入当前 rc.3 主入口 `shijing.html?from=scenes`（`src/scenes.js:6409`；B6 后将改为 `backhill.html`）；
  - 斗法走剑冢试剑真实链路（`#sword-duel` → 斗法 2.0 三回合，3 回合后收场）；
  - 渡劫：以调试口准备门槛状态（道行 600 / 已走完 6 处）后打开渡劫台，展示「第一问」与「登台」两屏；
  - 结算：推进到 80 岁大限，跳过心魔三问，展示 `.lx-final`；图鉴从结算页「翻百册」进入「百册 · 跨世图鉴」。
  - 已知观感点：390 舆图/结算截图中仍有短暂 toast 叠层（视频中为瞬时提示）；1920 录屏因后山 WebGL 场景截图/切换较慢，时长为 119.76s（390 为 53.84s）。

## 4. 门禁记录（原始输出）

以下命令均在 fb2852f（+ 本轮仅 docs 新增）上执行；原始日志在 `docs/review/r23/accept/gates/`。

### 4.1 `node --check`

日志：`docs/review/r23/accept/gates/node-check.log`

```text
=== node --check src/**/*.js ===
src js: total=238 fail=0

=== node --check scripts (key gate files) ===
OK scripts/release-check.mjs
OK scripts/pack.mjs
OK scripts/validate-content.mjs
OK scripts/test-a22f.mjs
OK scripts/test-actions.mjs
OK scripts/test-alchemy-feel.mjs
OK scripts/test-alchemy.mjs
OK scripts/test-annual-cards.mjs
OK scripts/test-breaking-cine.mjs
OK scripts/test-breaking.mjs
OK scripts/test-codex.mjs
OK scripts/test-duel.mjs
OK scripts/test-economy.mjs
OK scripts/test-endings.mjs
OK scripts/test-entry-guides.mjs
OK scripts/test-fate-flip.mjs
OK scripts/test-fates.mjs
OK scripts/test-first-card.mjs
OK scripts/test-first-hour.mjs
OK scripts/test-goals.mjs
OK scripts/test-heartdemon.mjs
OK scripts/test-ledger.mjs
OK scripts/test-probe-html.mjs
OK scripts/test-risk.mjs
OK scripts/test-save.mjs
OK scripts/test-shijing.mjs
OK scripts/test-sw-nav.mjs
OK scripts/test-title-page.mjs
OK scripts/test-w7-b5.mjs
OK scripts/test-w7-j00.mjs
OK scripts/test-way-fallback.mjs
OK scripts/test-yujian-duel.mjs
OK scripts/test-yujian.mjs
TOTAL_FAIL=0
```

### 4.2 `node scripts/validate-content.mjs`

日志：`docs/review/r23/accept/gates/validate-content.log`

```text
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 755 · 心事 265 · 账本开头 68 · 回响链 72 · 人物 44

-- 1. 事件卡 EVENTS --
   [PASS] 755 项 · id 唯一 755 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 265 项 · id 唯一 265 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 44 项 · PEOPLE_ORDER 27 人 / NPCS 11 人 · 错误 0 · 提示 0
-- 4. 因果链 · 结构 --
   [PASS] 72 项 · 开头 68 张 / 回响 72 链 · three-act 61 · legacy-single 4 · branched 7 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 68 项 · 模拟 68 条 / 125 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 120 项 · ext 开头 60 / ext 链 60 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 2578 项 · 扫描 2578 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）

-- 因果链一览 --
   med        新格式  回响 2 张
   night      新格式  回响 2 张
   lend       新格式  回响 2 张
   save       新格式  回响 2 张
   grudge     新格式  回响 2 张
   coal       旧链·单幕  回响 1 张  开头在章节/事件卡
   rub        旧链·单幕  回响 1 张  开头在章节/事件卡
   boy        旧链·单幕  回响 1 张  开头在章节/事件卡
   tea        旧链·单幕  回响 1 张  开头在章节/事件卡
   swordlend  旧链·分岔  回响 5 张
   herbhelp   旧链·分岔  回响 5 张
   jiangdan   旧链·分岔  回响 5 张
   swordkeep  新格式  回响 2 张
   taikeep    新格式  回响 2 张
   shenquit   新格式  回响 2 张
   duelstand  新格式  回响 2 张
   parcel     新格式  回响 2 张
   sweep      新格式  回响 2 张
   shicheng   新格式  回响 2 张
   daihua     新格式  回响 2 张
   qizhi      新格式  回响 2 张
   fuzhang    新格式  回响 2 张
   baoshu     新格式  回响 2 张
   jiuan      新格式  回响 2 张
   yajian     新格式  回响 2 张
   liudeng    新格式  回响 2 张
   huaben     新格式  回响 2 张
   yifan      新格式  回响 2 张
   fuxu       新格式  回响 2 张
   dongshou   新格式  回响 2 张
   dingming   新格式  回响 2 张
   yazhang    旧链·分岔  回响 3 张
   pojie      旧链·分岔  回响 3 张
   gaikou     新格式  回响 2 张
   liuhua     新格式  回响 2 张
   wailu      新格式  回响 2 张
   baishi     新格式  回响 2 张
   oldblade   新格式  回响 2 张
   roomkey    新格式  回响 2 张
   inkcopy    新格式  回响 2 张
   lingce     新格式  回响 2 张
   yaopu      新格式  回响 2 张
   libscribe  新格式  回响 2 张
   taimu      新格式  回响 2 张
   tongmen    新格式  回响 2 张
   chatan     新格式  回响 2 张
   jiezhi     新格式  回响 2 张
   tiepeng    新格式  回响 2 张
   yusan      新格式  回响 2 张
   zhiye      旧链·分岔  回响 3 张
   mingtie    新格式  回响 2 张
   biaogi     新格式  回响 2 张
   shiqing    旧链·分岔  回响 3 张
   muxia      新格式  回响 2 张
   zhusha     新格式  回响 2 张
   duanyu     新格式  回响 2 张
   luhui      新格式  回响 2 张
   shaishu    新格式  回响 2 张
   muchi      新格式  回响 2 张
   fenli      新格式  回响 2 张
   e5shen     新格式  回响 2 张
   e5qingwu   新格式  回响 2 张
   e5baitang  新格式  回响 2 张
   e5xiao     新格式  回响 2 张
   e5peiqi    新格式  回响 2 张
   e5zhouyan  新格式  回响 2 张
   e5zhao     新格式  回响 2 张
   e5jiangyi  新格式  回响 2 张
   e5swordmaid 新格式  回响 2 张
   e5libclerk 新格式  回响 2 张
   e5zongzhu  新格式  回响 2 张
   e5jiangheng 新格式  回响 2 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
EXIT=0
```

### 4.3 `node scripts/release-check.mjs`（= `npm run release:check`）

日志：`docs/review/r23/accept/gates/release-check.log`

```text
PASS scenes.js 场景 img 不再引用 -v3 场景图 · 25 处 img 均为旧图/非场景图
PASS scenes.js 12 场景 img 一一指向旧图 · 12/12 旧图
PASS 被否 W7 音频未被主流程引用 · 3 个主流程文件均无 sfx-* / W7 ogg 引用
PASS yujian.html 存在
PASS yujian.js 存在 · 1246 KB
PASS dist 首页使用 hash JS · index-JdC4Cz-i.js
PASS dist 首页使用 hash CSS · index-DSYPYhXB.css
PASS dist 首页引用轻量动态背景 · gate-lite-CvrmtZB1.webp
PASS hash JS 文件存在
PASS hash CSS 文件存在
PASS hash WebP 文件存在
PASS package.json 版本 = 1.0.0 · 1.0.0
PASS legal-config 版本读取 package.json
PASS THIRD_PARTY_LICENSES 版本与 package.json 一致 · 版本：1.0.0（2026-12-19）
PASS app-version.json Web 口径与 package.json 一致 · webVersion=1.0.0 / Android 旧包序号=10
PASS 构建入口内嵌当前版本 · index-JdC4Cz-i.js
PASS 构建入口无旧版本 0.4.0 残留
PASS 主游戏 scenes.js 内嵌当前版本
PASS 主游戏 scenes.js 无旧版本 0.4.0 残留
PASS public gate-lite 存在且为 WebP · 163728 B
PASS publish.sh 显式覆盖同步 gate-lite
PASS 发布目录 gate-lite 与 public 同步 · dist-share 未生成（发布阶段显式覆盖同步）
PASS dist 首页引用主视觉 keyart · 2 项（WebP 2 / JPG 0）
PASS 首页主视觉文件存在（防 404） · 2 项均在 dist 落盘
PASS public 主视觉源文件完整且为有效图片 · 17 项
PASS dist 无历史 hash 产物
PASS publish.sh 复制 dist 首页
PASS publish.sh 不同步 dist-share 首页
PASS publish.sh 按 index 引用同步资源
PASS publish.sh 不拷贝历史 hash 通配
PASS publish.sh 显式覆盖同步 keyart · 17 项
PASS 发布目录 keyart 与 public 同步 · dist-share 未生成（发布阶段显式覆盖同步）
PASS dist/assets/endings 结局 CG 齐全（8 webp + jpg 源图） · 8 个
PASS publish.sh dist-share 白名单含 endings
PASS publish.sh 第 5 步发布树白名单含 endings（dist 的 8 张结局 CG 必须被拷贝）
PASS pack.mjs 打包目录包含 endings
PASS pack.mjs 与 publish.sh 禁止音频清单一致（9 个，intro 旁白已放行） · 9 个路径一致；intro-a-full.mp3 / intro-b-full.mp3 不在禁音名单
PASS public 字体与 OFL 许可齐全（4 woff2 + 4 LICENSE） · 8 个文件 / 2086474 B
PASS publish.sh 同步全部标题字体与 OFL 许可到 dist-share 与发布树 · R21_FONT_FILES 覆盖 4 woff2 + 4 LICENSE
PASS 发布目录字体与 OFL 覆盖 public 清单（文件数 / 体积） · dist-share 未生成（发布阶段显式同步）
PASS 构建含 命簿总览
PASS 构建含 命簿记忆点
PASS 构建含 命簿多账显示
PASS 构建含 裴七欠一夜因果链
PASS 构建含 灵根金光层
PASS 构建含 拔剑字卡
PASS 构建含 剑狱回山字卡
PASS 构建含 精通礼字卡
PASS 构建含 系统卡四年保底
PASS 构建含 因果账可操作
PASS 构建含 账本问心
PASS 构建含 因果操作按钮
PASS 首卡 ≤30s 测试脚本存在
PASS 首卡 ≤30s 验收结果（1440/390 两视口） · PASS 10 / FAIL 0 · 1440x900 首卡 ≤30s=19.5s / 390x844 首卡 ≤30s=19.5s
PASS 分享卡生成（模块 + 3 版式/3 样本/3 尺寸 PNG） · modules=true · cards=27 · 1080x1350=true
PASS 60s 预告片成片（横 1920×1080 + 竖 1080×1920，各 ≤40MB） · deliver/W7-F1/lingxu-trailer-60s-1920x1080.mp4 + deliver/W7-F1/lingxu-trailer-60s-1080x1920.mp4
PASS 预告片封面（横 1920×1080 + 竖 1080×1920） · deliver/W7-F1/cover-1920x1080.jpg + deliver/W7-F1/cover-1080x1920.jpg
PASS 对外图库 ≥30 张（含 ≥3 张竖图） · jpg/png=33（竖图 3）· 目标 ≥30 张（W7-B8 30 张，当前 W7-gallery 仅 B1 主视觉）
PASS BGM 授权登记（主题曲 1 + 场景 BGM 4 全 CLEAR） · ledger=5 / CLEAR=5 · src/bgm.js=true
PASS 40/300 世节奏证据（空档年 0、重复 ≤2%、含 40/300 两档） · 40世中位 119 卡/重复 0.21% · 300世中位 118 卡/重复 0.29%
PASS 12 结局（test-endings + 280 世 7 seed 12/12） · 280 世 12/12
PASS D1 试炼斗法 2.0 测试（test-duel） · scripts/test-duel.mjs + src/duel_v2.js
PASS D3 丹道/制符手感测试（test-alchemy-feel + test-alchemy） · feel=true · alchemy=true
PASS D5 破境试炼演出测试（test-breaking-cine + test-breaking） · cine=true · breaking=true
PASS 1920×1080 截图数 ≥10 · 36 张（实际 1920×1080，不含 contact-sheet/keyart/watermark）· 目标 ≥10
PASS metrics:gate 按 R-18-08（322,508 字 / 实读门槛 / R-18-08 标注） · scripts/metrics-content.mjs 含 R-18-08 / 322508 / 实读门槛

全部通过
EXIT=0
```

### 4.4 全部 `test-*`（30 个）

汇总日志：`docs/review/r23/accept/gates/test-summary.txt`；每个脚本完整输出：`docs/review/r23/accept/gates/tests/<name>.log`

```text
test-a22f rc=0
test-actions rc=0
test-alchemy-feel rc=0
test-alchemy rc=0
test-annual-cards rc=0
test-breaking-cine rc=0
test-breaking rc=0
test-codex rc=0
test-duel rc=0
test-economy rc=0
test-endings rc=0
test-entry-guides rc=0
test-fate-flip rc=0
test-fates rc=0
test-first-card rc=0
test-first-hour rc=0
test-goals rc=0
test-heartdemon rc=0
test-ledger rc=0
test-probe-html rc=0
test-risk rc=0
test-save rc=0
test-shijing rc=0
test-sw-nav rc=0
test-title-page rc=0
test-w7-b5 rc=0
test-w7-j00 rc=0
test-way-fallback rc=0
test-yujian-duel rc=0
test-yujian rc=0
DONE
```

### 4.5 构建

`npm run build:all` exit 0（`gates/build-all.log`，末尾：`合计 -35.11 MiB（48.04 -> 12.93 MiB）` + `EXIT=0`）。

## 5. 已知残留 / 未做 / 待 lead 定

1. **H3 口径（待 lead 定）**：dispatch A2 写的 12s 文字序章在 rc.3 默认停用（仅 `?prologue=1` 回看），实际链路是 intro-a/b 进场 CG + 旁白 + amb；录屏按实际链路交付。
2. **H4 运行观测（待 lead 定）**：main 段实测同时有 `bgm-2.mp3` 与 `bgm-6.mp3` 两条日常曲 playing（同刻起播），疑似同一次手势内两次 `startDaily` 竞态；其余 title/tribulation/ending 映射正确。
3. **BGM/旁白授权**：旧 8 首 BGM 与两条 intro 旁白仍标红「待用户确认授权」（`docs/packaging/A-21-rights-ledger.md:15-28`），未替用户拍板。
4. **H3 音轨采集**：为页面内 `<audio>` 真实混音（旁白+amb）经 MediaRecorder 捕获后 mux，非声卡采集；入场后 BGM 未并入录屏音轨；建议真机再补一次带声卡复验。
5. **H1 旧侧素材**：仓库无 0.3.1/0.4.0 十二场景实机截图，旧侧使用基线旧图原素材（已在 `h1/index.html` 注明）。
6. **走查观感**：390 的舆图/结算截图中仍有瞬时 toast 叠层；1920 走查录屏 119.76s（后山 WebGL 场景截图/切换导致），390 为 53.84s；渡劫段用调试口准备门槛状态，斗法/后山/首卡为真实链路。
7. **未做**：未改版本号；未跑 `scripts/publish.sh` / 未部署；未 force、未推 `main` / `lingxu/integration`；未修改任何源码与旧文件；未删除 W7 `.ogg`/`sfx-*.ogg` 源文件；未接入选定音效。

## 6. 与 R22v2 B6 的冲突面

> B6 分支：`origin/deliver/R22v2-B6`（tip `e26842e4`，基于 `d5fd84da`，早于 R-21 H1–H4 合入）；W8-INT2 基线：`fb2852f`。
> 模拟合入命令：`git merge-tree --write-tree --messages fb2852f origin/deliver/R22v2-B6`（exit 1）。

### 6.1 文本冲突（实际冲突文件）

```text
100644 ... 1  scripts/publish.sh
100644 ... 2  scripts/publish.sh
100644 ... 3  scripts/publish.sh
100644 ... 1  scripts/test-title-page.mjs
...
100644 ... 1  scripts/test-w7-b5.mjs
...
100644 ... 1  src/main.js
...
冲突（内容）：合并冲突于 scripts/publish.sh
冲突（内容）：合并冲突于 scripts/test-title-page.mjs
冲突（内容）：合并冲突于 scripts/test-w7-b5.mjs
冲突（内容）：合并冲突于 src/main.js
自动合并 scripts/pack.mjs
自动合并 scripts/release-check.mjs
```

- `scripts/publish.sh` 仅 1 处内容冲突（约 L76–L86）：W8-INT2 侧保留「云游页 yujian.html/yujian.js 进 dist-share」与 H2/H4 字体注释；B6 侧改为 `find "$ROOT/dist-share" ... -name 'petal*' -o -name 'yujian.*' -delete` + 旧注释。B6 的 `build-backhill` / 删除 `build-yujian`、`build-petal2d` / 发布树 `find "$PORT" ... -delete` / backhill 硬断言与 W8-INT2 的 `R21_FORBIDDEN_AUDIO` / `R21_REQUIRED_AUDIO` / `R21_FONT_FILES` 段落**不重叠，可自动合并**。
- 其余文本冲突（非发布链三件套，但同批会撞）：`src/main.js`（B6 基于旧树，改 `startFirstRun`/入口文案/credits 等，与 H2/H3 改动直接撞）、`scripts/test-title-page.mjs`、`scripts/test-w7-b5.mjs`。

### 6.2 三件套逐项判断与「以谁为准」

| 文件 | 文本冲突 | 语义冲突 | 合入时以谁为准（建议） |
|---|---|---|---|
| `scripts/publish.sh` | 1 处（L76–86：yujian 拷贝 vs 删除 petal*/yujian.*） | B6 要求删 `build-yujian.mjs`/`build-petal2d.mjs`、发布树强制 backhill 且禁 petal*；W8-INT2 仍需 H4 的音频/字体同步 | **保留 W8-INT2 的 H4 音频/字体块（9 项禁音、intro 旁白放行、4 woff2 + 4 LICENSE）**；入口/旧页清理按 B6 方向裁决：若确认 1.0 走后山=backhill，则取 B6 的删除/backhill 块，丢弃 yujian 拷贝；否则暂不合 B6 |
| `scripts/pack.mjs` | 无（自动合并） | B6 加 `build-backhill`、`backhill.html/js` 进包、禁 petal*；W8-INT2/H4 改 `FORBIDDEN_AUDIO` 为 9 项、打包目录加 `fonts` | **两边都保留**：自动合并结果同时含 B6 的 backhill/petal 断言与 H4 的 9 项禁音+fonts；不得用旧版覆盖（否则 release-check 的 9 项禁音/字体断言会红） |
| `scripts/release-check.mjs` | 无（B6 在文件顶部插入 R-22v2 断言块；W8-INT2 在版本/H1/H4 处改动） | **语义冲突**：B6 断言要求主入口切 `backhill.html`（`'标题页「后山秘境」入口指向 backhill.html'`、`舆图/秘境...`、`shijing.html 五景不再是后山入口`、`sw.js CORE_PAGES/CORE_ASSETS 含 backhill 清 yujian/petal`、`主流程页面/入口不再引用 petal 或 yujian.html`、`publish.sh 不再构建/拷贝 petal 与 yujian`），而当前 W8-INT2 仍是 `shijing.html` 入口（`src/main.js:1188`、`src/scenes.js:1423,6408-6409,6708`），且 `index.html`/`scenes.html`/`src/main.js`/`src/scenes.js` 仍有 `petal`/`yujian.html` 引用、`sw.js` 仍含 `yujian`/`petal2d`；`dist` 也会含 `petal*`（若构建仍产） | **rc.3 验收基线以 W8-INT2 为准**：保留 W8-INT2 的 `EXPECTED_VERSION=1.0.0`、H1 旧图断言、H4 9 项禁音/字体断言（不可被 B6 旧口径覆盖）。B6 的 R-22v2 断言只能在**整套合入 B6 入口切换**（`src/main.js`/`src/scenes.js`/`index.html`/`scenes.html`/`sw.js` + `build-backhill.mjs` + B6 的 `src/main.js` 非 H2/H3 冲突 hunk）后启用；否则合入后 `release-check` 会新增多条 FAIL（不能只合脚本） |

### 6.3 合入注意（补充）

- B6 分支的 `src/main.js` 基于 H1–H4 之前：直接取 B6 版本会把 H3 的「新开一世 → 山门全景」链路、H2/H3 设置入口说明等改回旧口径；冲突解决时**H1–H4 部分以 W8-INT2 为准**，只 cherry-pick B6 的入口切换/文案删减 hunk。
- `index.html`、`scenes.html`、`package.json` 可自动合并，但 B6 仍带旧版本口径（`1.0.0-rc.2`）与旧入口文案；合入后需复核 `package.json` 保持 lead 决定版本（当前 `1.0.0`）与 B6 的入口文案是否保留。
- 合入后必须重跑：`node --check`、`validate-content`、`release-check`、全部 `test-*`；`test-title-page` / `test-w7-b5` / `test-sw-nav` 等可能与入口切换相关，需一并复核。
