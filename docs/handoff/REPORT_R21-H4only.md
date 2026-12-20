# REPORT_R21-H4only · 灵墟 1.0-rc.3 收口第一件（H1–H4 剥离到最新 main）

> 日期：2026-12-20 · 分支：`deliver/R21-H4only` · 基线：`origin/main` @ `0484be026326c7b404e10212865b026d8585c7db`（先 `git fetch` 核对；`d5fd84d` 之后为 R22 文档两提交）
> 未 force；未推 `main` / `lingxu/integration`；**未改版本号**（`package.json` 仍 `1.0.0-rc.2`，由 lead 改）。
>
> **2026-12-20 收尾轮**：§5 的 6 个红灯已在本轮补带 H5 收敛修复后清零，最终数字与最终 tip 见文末 **§8**。

## 0. 结论

- 已按 H1 → H2 → H3 → H4 顺序剥离到最新 main，保留 H1–H4 代码/证据/报告；J1–J4、petal3d / petal.html / yujian* 改动、H5 收敛轮均未带。
- `test-w7-j00` 已修绿（仅调整 `yujian.html` 顶部两行注释顺序，未改用例、未降断言）：修前 `PASS 63 · FAIL 1`，修后 `PASS 64 · FAIL 0`。
- 门禁（首轮，详见 §5）：`node --check` 全绿（src 238 个 JS，0 FAIL）；`validate-content` ERROR 0 / WARN 2（exit 0）；`release-check` 66 PASS / 0 FAIL；`build:all` exit 0；首轮 30 个 `test-*` 中 24 通过、6 失败（§5.5）。
- **2026-12-20 收尾轮**已补带 H5 的 6 个测试口径与 3 处显示修复（§8）：30/30 `test-*` 全绿、1920/390 走查 consoleErrors 与 404 均为 0、`release:check` 仍 66/0。
- 验收材料已落在 `docs/review/rc3-accept/`（H2 双视口、H1 十二场景新旧对照、H3 1920 进场录屏带旁白+amb、H4 八首 BGM 对照 + 试听清单 + 24 条音效试听、test-w7-j00 前后记录、30.52s 全流程走查录屏）。

## 1. 基线与分支

| 项 | 值 |
|---|---|
| 仓库 | `https://github.com/Hangee-AI/xiuxian-assist.git` |
| `git fetch` 后基线 | `origin/main = 0484be026326c7b404e10212865b026d8585c7db`（父链含 `d5fd84d`） |
| 交付分支 | `deliver/R21-H4only`（从 `origin/main` 拉出，仅推该分支） |
| 版本号 | 未改（`1.0.0-rc.2`） |
| 变更范围 | 157 files changed, 9267 insertions(+), 916 deletions(-)（相对 `origin/main`，含 H1–H4 证据与本轮 rc3-accept） |

## 2. Cherry-pick 清单与 SHA

| 卡 | 原 commit | 新 commit | 说明 |
|---|---|---|---|
| H1 | `27d1bae` | `5acda2f` | 12 场景回旧图；v3 转画廊候选；ASSET-VETO 与 release-check 门禁 |
| H1 | `9425738` | `c44e6bb` | 回填报告 SHA |
| H2 | `aa77e0d` | `886733e` | 标题文字系统三套试排 + OFL 本地子集 |
| H2 | `a7e8404` | `0ab1e25` | 回执与证据索引 |
| H2 | `efbe0b1` | `054928f` | 选定 A 马善政为默认（缺省 `?title=A`）+ 最终截图 |
| H3 | `9da0ad0` | `b7246d3` | 进场 CG 回旧链路（标题→山门全景 intro-a/b+旁白+amb→叩门→身份→首卡） |
| H3 | `cf6db22` | `db03344` | 回执与证据索引 + 跳过路径首卡计时 |
| H4 | `aae7cdd` | `30f50cb` | BGM 回旧 8 首、W7 音频下线、12 条音效试听页与授权标红（**排除** `src/yujian/fx.js` hunk） |
| H4 | `df09515` | `31f583f` | 回执 REPORT_R21-H4 |
| H4 | `52458ca` | `0e38d94` | 放行两条 intro 旁白（禁音 9 项）+ 同步 H2 字体与 OFL |
| 修绿 | — | `2be5f1a` | 调整 `yujian.html` 顶部 W7-J00/W7-B5 注释顺序 |

### 去重与不带判断（逐条）

- **H3 重复提交去重**：`deliver/R21-H3@6db8640` 与 `deliver/R21-H2@efbe0b1` 的 `git patch-id --stable` 相同（`5083ec9111a4f8fd547e6801db9783cfb981686c`）；H3 分支历史里还含 H2 的 `aa77e0d` / `a7e8404`，均已在 H2 阶段带入，故 H3 只 cherry-pick `9da0ad0`、`cf6db22`。
- **不带 J1–J4**：未 cherry-pick 任何 J1/J2/J3/J4 提交。
- **不带 `bb39dca`（H4 的 petal3d 发布链）**：其内容为把 petal3d/petal.html 纳入 `pack.mjs` / `publish.sh` / `release-check.mjs` 并加 petal3d 断言，违反「petal3d / petal.html / yunjian* 一律不带」。故 H4 只带到 `52458ca`，不带 `bb39dca`。
- **不带 petal3d 断言/预缓存**：`grep -n 'petal3d' scripts/release-check.mjs scripts/pack.mjs scripts/publish.sh sw.js` 为 **0 命中**；`sw.js` 相对基线无 diff；`petal3d.html` / `petal.html` / `src/petal3d` 无 diff。**明确说明：rc.3 本分支不含 petal3d**；`release:check` 因没有 petal3d 断言而不会因剥离变红（66 PASS / 0 FAIL），没有硬改任何断言。
- **不带 `src/yujian/fx.js` 的 H4 音频清理 hunk**：`aae7cdd` 中该文件把云游 `SFX_FILES` 清空（8 条 `sfx-yj-*.ogg`）。按「yunjian* 相关一律不带」将整文件 hunk 排除；后果见 §7 已知残留（publish 仍剔除 `sfx-*.ogg`，运行时会回退合成音效）。
- **不带 H5 收敛轮 `00ead95`**（默认不带，逐项列清）：
  1. 旧图 JPG 404（`scripts/slim-dist.py` 保留 4 张旧图原 JPG）——**未带**。后果：build 后 4 张旧图主路径 404，随后由 `oldImg` 兜底到同图 WebP，画面正常但首进有 1 次 404（见 `h1-verify.json` / `h3-flow-audit.json`）。
  2. 390 首卡 toast（`src/scenes.js` 首卡/首局清 toast）——**未带**。后果：390 首局首卡卡头可能仍被遗留 toast 压住（H5 才修）。
  3. 结算页 HUD（`scenes.html` + `src/scenes.js` 大限/结算页隐藏本世目标条）——**未带**。后果：大限/结算页「本世目标」条仍可能压在结算内容上方（H5 才修）。
  4. 旧用例口径（`scripts/test-breaking-cine.mjs` / `test-fate-flip.mjs` / `test-first-card.mjs` / `test-sw-nav.mjs` / `test-title-page.mjs` / `test-w7-b5.mjs` 适配新流程/新样式/无头节流）——**未带**。后果：当前 6 个 `test-*` 失败，详见 §5.5；未改用例、未降断言。
- **带 `test-w7-j00` 修绿**：按任务第 4 条单独修 `yujian.html` 注释顺序（`2be5f1a`），未动测试用例。

## 3. `test-w7-j00` 修绿（修前 / 修后运行记录）

- 原因：用例断言 `yujian.html` 顶部为 `<!doctype html>\n<!-- W7-J00 触碰标注`；基线第 2 行是 W7-B5、第 3 行才是 W7-J00。
- 修法：仅交换 `yujian.html` 第 2、3 行两行注释（W7-J00 在前、W7-B5 在后），不改用例、不降断言。

修前（基线 main，`docs/review/rc3-accept/gates/test-w7-j00-before.log`）：

```text


== Ⅰ 三机位定义与镜头参数 ==
PASS 三机位 id 顺序 · got=["gate","sword","backhill"]
PASS 三机位中文标题 · got=["山门 · 云阶","剑冢 · 万剑","后山 · 三界门"]
PASS gate 有专属机位说明
PASS gate 有相机位/目标/fov · fov=48
PASS gate 有 390 竖屏机位 · fov=60
PASS gate 相机在场景边界内
PASS gate 镜头目标与机位不同
PASS sword 有专属机位说明
PASS sword 有相机位/目标/fov · fov=55
PASS sword 有 390 竖屏机位 · fov=60
PASS sword 相机在场景边界内
PASS sword 镜头目标与机位不同
PASS backhill 有专属机位说明
PASS backhill 有相机位/目标/fov · fov=52
PASS backhill 有 390 竖屏机位 · fov=77
PASS backhill 相机在场景边界内
PASS backhill 镜头目标与机位不同
PASS 三机位镜头互不重复
PASS 三机位构图焦段有区分（48 / 55 / 52） · 48/55/52

== Ⅱ 逐机位光照 / 雾 / 粒子 / 色调 ==
PASS gate 有曝光/雾/色调
PASS gate 有日光/半球光
PASS gate 有天空配色
PASS gate 有专属雾层
PASS gate 有专属粒子
PASS gate 有灯位焦点（阴影跟随机位）
PASS sword 有曝光/雾/色调
PASS sword 有日光/半球光
PASS sword 有天空配色
PASS sword 有专属雾层
PASS sword 有专属粒子
PASS sword 有灯位焦点（阴影跟随机位）
PASS backhill 有曝光/雾/色调
PASS backhill 有日光/半球光
PASS backhill 有天空配色
PASS backhill 有专属雾层
PASS backhill 有专属粒子
PASS backhill 有灯位焦点（阴影跟随机位）
PASS 三机位雾浓度各不同（山门薄/剑冢中/后山厚） · 0.0044 < 0.0062 < 0.0072
PASS 三机位曝光基准不同 · 1.16/1.06/1.08
PASS 后山整体最暗（曝光/雾色）

== Ⅲ 入口接线与调试口 ==
PASS 顶栏有「机位 P」按钮
PASS 机位 UI 与三机位按钮存在
PASS 提示栏含 P 机位
PASS main.js 引入三机位模块
PASS 支持 ?shot=gate|sword|backhill 与 ?ui=0
PASS P 键/方向键/退出键接线
PASS 进入机位清空移动输入/拖拽
PASS 调试 API 暴露 shots/shot/shotExit
PASS 三机位不改画质/主循环结构（仅 shotMode 分支）

== Ⅳ 与既有操控 / 落点 / 回山不冲突 ==
PASS 云游落地回主游戏保留
PASS 云游落地进后山保留
PASS 落地 CG 开始会先退出机位
PASS 重置/传送/技能会先退出机位
PASS 机位中输入任意移动键交还操控
PASS 回舆图/回标题路由未改
PASS 只写云游存档 key（未改主存档）
PASS 未改落点/见闻/技能常量
PASS 机位模式不改移动/技能主循环（只在 frame 分支）

== Ⅴ 热点文件标注与边界 ==
PASS main.js 顶部 W7-J00 标注
FAIL yujian.html 顶部 W7-J00 标注
PASS shots.js 顶部 W7-J00 标注
PASS 未新增路由/未改 service worker
PASS 三机位数据可从 getShot 查询
PASS shots.js 不改存档/不写 localStorage

W7-J00 三机位：PASS 63 · FAIL 1
FAILS: yujian.html 顶部 W7-J00 标注
```

修后（分支 `deliver/R21-H4only` @ `2be5f1a`，`docs/review/rc3-accept/gates/test-w7-j00-after.log`）：

```text


== Ⅰ 三机位定义与镜头参数 ==
PASS 三机位 id 顺序 · got=["gate","sword","backhill"]
PASS 三机位中文标题 · got=["山门 · 云阶","剑冢 · 万剑","后山 · 三界门"]
PASS gate 有专属机位说明
PASS gate 有相机位/目标/fov · fov=48
PASS gate 有 390 竖屏机位 · fov=60
PASS gate 相机在场景边界内
PASS gate 镜头目标与机位不同
PASS sword 有专属机位说明
PASS sword 有相机位/目标/fov · fov=55
PASS sword 有 390 竖屏机位 · fov=60
PASS sword 相机在场景边界内
PASS sword 镜头目标与机位不同
PASS backhill 有专属机位说明
PASS backhill 有相机位/目标/fov · fov=52
PASS backhill 有 390 竖屏机位 · fov=77
PASS backhill 相机在场景边界内
PASS backhill 镜头目标与机位不同
PASS 三机位镜头互不重复
PASS 三机位构图焦段有区分（48 / 55 / 52） · 48/55/52

== Ⅱ 逐机位光照 / 雾 / 粒子 / 色调 ==
PASS gate 有曝光/雾/色调
PASS gate 有日光/半球光
PASS gate 有天空配色
PASS gate 有专属雾层
PASS gate 有专属粒子
PASS gate 有灯位焦点（阴影跟随机位）
PASS sword 有曝光/雾/色调
PASS sword 有日光/半球光
PASS sword 有天空配色
PASS sword 有专属雾层
PASS sword 有专属粒子
PASS sword 有灯位焦点（阴影跟随机位）
PASS backhill 有曝光/雾/色调
PASS backhill 有日光/半球光
PASS backhill 有天空配色
PASS backhill 有专属雾层
PASS backhill 有专属粒子
PASS backhill 有灯位焦点（阴影跟随机位）
PASS 三机位雾浓度各不同（山门薄/剑冢中/后山厚） · 0.0044 < 0.0062 < 0.0072
PASS 三机位曝光基准不同 · 1.16/1.06/1.08
PASS 后山整体最暗（曝光/雾色）

== Ⅲ 入口接线与调试口 ==
PASS 顶栏有「机位 P」按钮
PASS 机位 UI 与三机位按钮存在
PASS 提示栏含 P 机位
PASS main.js 引入三机位模块
PASS 支持 ?shot=gate|sword|backhill 与 ?ui=0
PASS P 键/方向键/退出键接线
PASS 进入机位清空移动输入/拖拽
PASS 调试 API 暴露 shots/shot/shotExit
PASS 三机位不改画质/主循环结构（仅 shotMode 分支）

== Ⅳ 与既有操控 / 落点 / 回山不冲突 ==
PASS 云游落地回主游戏保留
PASS 云游落地进后山保留
PASS 落地 CG 开始会先退出机位
PASS 重置/传送/技能会先退出机位
PASS 机位中输入任意移动键交还操控
PASS 回舆图/回标题路由未改
PASS 只写云游存档 key（未改主存档）
PASS 未改落点/见闻/技能常量
PASS 机位模式不改移动/技能主循环（只在 frame 分支）

== Ⅴ 热点文件标注与边界 ==
PASS main.js 顶部 W7-J00 标注
PASS yujian.html 顶部 W7-J00 标注
PASS shots.js 顶部 W7-J00 标注
PASS 未新增路由/未改 service worker
PASS 三机位数据可从 getShot 查询
PASS shots.js 不改存档/不写 localStorage

W7-J00 三机位：PASS 64 · FAIL 0
```

## 4. 验收材料（`docs/review/rc3-accept/`）

| 验收项 | 路径 | 关键结果 |
|---|---|---|
| H2 定稿 A（默认无 `?title=`）1920×1080 / 390×844 | `h2/H2-default-A-1920x1080.png`、`h2/H2-default-A-390x844.png`、`h2/h2-default-check.json` | 两视口均 `search=""`、`dataTitle="A"`、字体 `Lingxu Title A`（loaded）、无横向溢出、pageErrors 0 / requestFailed 0 |
| H1 十二场景新旧对照 | `h1/index.html`、`h1/compare/01-map…12-shop-old-vs-now.jpg`、`h1/current/*.png`（12 张 1920×1080）、`h1/old/*.jpg`（12 张旧基线图预览）、`h1/h1-verify.json` | 12/12 场景均为旧图（`gate-v2` / `sect-map-hi` / `plaza` / `pano/library` / `pano/forest` / `pano/alchemy` / `pano/sword` / `pano/realm` / `tribulation` / `pano/fu` / `pano/zhen` / `pano/shop`），naturalWidth 2048–2880，pageErrors 0；旧侧为 0.3.1/0.4.0 基线旧图原素材（仓库无 0.3.1/0.4.0 十二场景实机截图，已在 `index.html` 注明不伪造） |
| H3 进场 CG 1920 录屏（含旁白与 amb） | `h3/videos/h3-flow-1920x1080.mp4`、`h3/videos/h3-flow-1920x1080-intro-audio.webm`、`h3/audio-levels.txt`、`h3/h3-flow-audit.json`、`h3/shots/1920x1080-01…07.png` | 43.28s，1920×1080 H.264 + AAC 48k 立体声；音频 mean −36.9 dB / max −15.2 dB（旁白 0.294 + amb 0.126 实测，入场后三者 paused、BGM 起播）；流程：标题→山门点击门槛→intro-a→intro-b→全景→叩门→身份→首卡 |
| H4 八首 BGM 对照说明 | `h4/bgm-compare.md`、`h4/bgm-compare.html`、`h4/bgm-browser.json`、`h4/pages-browser.json` | 旧 8 首（bgm-1..6 / battle / ending）全部映射/大小/时长/授权标红「待用户确认授权」；W7 5 首 `.ogg` 下线留档；实测 title/main→`bgm-2.mp3`、battle→`battle.mp3`、ending→`ending.mp3`，四段 rms>0、peak<1、活跃音轨 1，无 page error；产物页面 `bad_audio_requests=[]` |
| H4 音效试听页清单与本地打开方式 | `h4/audio-audition-manifest.md`（页面本体 `docs/review/audio-audition/index.html`） | 12 类 × 3 候选 = 36 个 MP3；`audition-browser.json`：12 items / 36 audios / playable 36 / 首条可播 / 勾选与 CSV 导出可用；本地可直接 `file://` 打开或 `python3 -m http.server 8080` |
| H4 24 条音效试听 | `h4/sfx24-audition.html`、`h4/sfx24/*.ogg`（24 个副本）、`h4/sfx24-manifest.json` | W7-C3 24 条 `sfx-*.ogg` 全部留档可播，标注「已下线：运行时引用 0 / 发布树 0」；主流程 `sfx-coverage.json` 52/52 key 有声、filePlays=0 |
| `test-w7-j00` 修绿前后 | `gates/test-w7-j00-before.log`、`gates/test-w7-j00-after.log` | 修前 PASS 63 / FAIL 1；修后 PASS 64 / FAIL 0 |
| 30–60s 走查录屏 | `walkthrough/walkthrough-rc3-1920x1080.mp4`、`walkthrough/walkthrough-stages.json` | 30.52s，1920×1080；标题 → 山门全景（界面跳过进场，完整进场见 H3）→ 叩门 → 身份 → 首卡 → 舆图 → 十二场景；pageErrors 0 |
| 门禁日志 | `gates/` | 下列完整输出与 30 个 test-* 全量日志 |

## 5. 门禁完整输出

### 5.1 `node --check`

```text

=== node --check src/**/*.js ===
```

### 5.2 `node scripts/validate-content.mjs`

```text

=== node --check changed js ===
OK src/scenes.js
OK src/main.js
OK src/pano.js
OK src/prologue.js
OK src/audio.js
OK src/bgm.js
OK src/title-theme.js
OK src/yujian/fx.js
=== validate-content ===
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
exit=0
```

### 5.3 `npm run release:check`（= `node scripts/release-check.mjs`）

> 说明：本分支不含 petal3d（未带 `bb39dca`），因此 `release-check.mjs` 中没有任何 petal3d 断言/预缓存；以下 66 PASS / 0 FAIL 未硬改断言。rc.3 本分支声明：**不含 petal3d**。

```text

PASS scenes.js 场景 img 不再引用 -v3 场景图 · 25 处 img 均为旧图/非场景图
PASS scenes.js 12 场景 img 一一指向旧图 · 12/12 旧图
PASS 被否 W7 音频未被主流程引用 · 3 个主流程文件均无 sfx-* / W7 ogg 引用
PASS yujian.html 存在
PASS yujian.js 存在 · 1246 KB
PASS dist 首页使用 hash JS · index-TkXy8g5e.js
PASS dist 首页使用 hash CSS · index-B-9Cjs8w.css
PASS dist 首页引用轻量动态背景 · gate-lite-CvrmtZB1.webp
PASS hash JS 文件存在
PASS hash CSS 文件存在
PASS hash WebP 文件存在
PASS package.json 版本 = 1.0.0-rc.2 · 1.0.0-rc.2
PASS legal-config 版本读取 package.json
PASS THIRD_PARTY_LICENSES 版本与 package.json 一致 · 版本：1.0.0-rc.2（2026-12-19）
PASS app-version.json Web 口径与 package.json 一致 · webVersion=1.0.0-rc.2 / Android 旧包序号=10
PASS 构建入口内嵌当前版本 · index-TkXy8g5e.js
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
PASS 1920×1080 截图数 ≥10 · 35 张（实际 1920×1080，不含 contact-sheet/keyart/watermark）· 目标 ≥10
PASS metrics:gate 按 R-18-08（322,508 字 / 实读门槛 / R-18-08 标注） · scripts/metrics-content.mjs 含 R-18-08 / 322508 / 实读门槛

全部通过
exit=0
```

### 5.4 `npm run build:all`

```text


> lingxu-xianxia@1.0.0-rc.2 build:all
> npm run build && npm run clean:dist && npm run build:shijing && npm run build:petal && npm run build:petal2d && npm run build:yujian && npm run build:viewer && node scripts/build-split.mjs && node scripts/slim-dist.mjs


> lingxu-xianxia@1.0.0-rc.2 build
> vite build --emptyOutDir false && node scripts/build-pixelfx.mjs && node scripts/build-abyss.mjs && node scripts/build-backhill.mjs && node scripts/build-secret-realm.mjs && node scripts/prune-dist.mjs

[36mvite v5.4.21 [32mbuilding for production...[36m[39m
transforming...

./assets/fonts/MaShanZheng-subset.woff2 referenced in ./assets/fonts/MaShanZheng-subset.woff2 didn't resolve at build time, it will remain unchanged to be resolved at runtime

./assets/fonts/ZCOOLXiaoWei-subset.woff2 referenced in ./assets/fonts/ZCOOLXiaoWei-subset.woff2 didn't resolve at build time, it will remain unchanged to be resolved at runtime

./assets/fonts/LXGWWenKai-subset.woff2 referenced in ./assets/fonts/LXGWWenKai-subset.woff2 didn't resolve at build time, it will remain unchanged to be resolved at runtime
[32m✓[39m 121 modules transformed.
rendering chunks...
computing gzip size...
[2mdist/[22m[32mindex.html                           [39m[1m[2m 39.60 kB[22m[1m[22m[2m │ gzip:  11.02 kB[22m
[2mdist/[22m[2massets/[22m[32mgate-lite-CvrmtZB1.webp       [39m[1m[2m163.73 kB[22m[1m[22m
[2mdist/[22m[2massets/[22m[35mindex-B-9Cjs8w.css            [39m[1m[2m 56.12 kB[22m[1m[22m[2m │ gzip:  11.82 kB[22m
[2mdist/[22m[2massets/[22m[36mshare-card-DKqUF-0a.js        [39m[1m[2m 22.18 kB[22m[1m[22m[2m │ gzip:   8.33 kB[22m
[2mdist/[22m[2massets/[22m[36mindex-TkXy8g5e.js             [39m[1m[2m111.36 kB[22m[1m[22m[2m │ gzip:  42.61 kB[22m
[2mdist/[22m[2massets/[22m[36mshare-card-model-Z-U9NLed.js  [39m[1m[33m995.56 kB[39m[22m[2m │ gzip: 658.72 kB[22m
[33m
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rollupOptions.output.manualChunks to improve chunking: https://rollupjs.org/configuration-options/#output-manualchunks
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.[39m
[32m✓ built in 5.03s[39m
✓ pfx-lite.js 打包完成：244 个特效 / 21 个分类
✓ dist/abyss.html + dist/abyss.js (846 KB)
! 跳过烬灯（jindeng.html）：根 jindeng.html 缺失，烬灯页面不在本次发布包内
✓ dist/backhill.html + backhill.js (873 KB)
✓ dist/dungeon.html
· dist/jindeng.html 未生成（已知不含：缺根 jindeng.html）
missing asset: lantern-stone.glb
missing asset: tower-low.glb
missing asset: wolf.glb
missing asset: gate-ruin.glb
missing asset: stele.glb
missing asset: pillar-broken.glb
missing asset: pillar-fallen.glb
missing asset: pillar-tall.glb
missing asset: rubble-pile.glb
missing asset: wall-niche.glb
missing asset: wall.glb
missing asset: banner.glb
missing asset: statue-hand.glb
✓ dist/secret-realm.html + secret-realm.js (0.93 MB)
- assets/scenes/alchemy-v3.png (1345 KB)
- assets/scenes/cave-v3.png (1231 KB)
- assets/scenes/forest-v3.png (1336 KB)
- assets/scenes/fu-v3.png (951 KB)
- assets/scenes/gate-v3.png (1285 KB)
- assets/scenes/keyart-v3-a.png (2116 KB)
- assets/scenes/keyart-v3-b.png (2105 KB)
- assets/scenes/keyart-v3-c.png (2071 KB)
- assets/scenes/library-v3.png (1452 KB)
- assets/scenes/plaza-v3.png (1210 KB)
- assets/scenes/realm-v3.png (1364 KB)
- assets/scenes/sect-map-v3.png (1269 KB)
- assets/scenes/shop-v3.png (1439 KB)
- assets/scenes/tribulation-v3.png (1182 KB)
- assets/scenes/zhen-v3.png (1533 KB)
清理未引用场景 PNG：15 个 · 21.38 MB

> lingxu-xianxia@1.0.0-rc.2 clean:dist
> node scripts/clean-dist-hashes.mjs

清理历史 hash 产物：0 个 · 0.0 KB

> lingxu-xianxia@1.0.0-rc.2 build:shijing
> node scripts/build-shijing.mjs

✓ 后山秘境构建完成：shijing.js(3786 KB) · dist/shijing.js(2526 KB) · dist/shijing.html(52 KB)

> lingxu-xianxia@1.0.0-rc.2 build:petal
> node scripts/build-petal.mjs

✓ dist/petal-2d.js (121 KB) · 2D 版仅保留 JS，入口跳 3D

> lingxu-xianxia@1.0.0-rc.2 build:petal2d
> node scripts/build-petal2d.mjs

✓ dist/petal2d.html + dist/petal2d.js (74 KB) · 根 petal2d.js (118 KB)

> lingxu-xianxia@1.0.0-rc.2 build:yujian
> node scripts/build-yujian.mjs

✓ 云游构建完成：yujian.js(1.22 MB) · dist/yujian.js(689 KB) · dist/yujian.html(49 KB)

> lingxu-xianxia@1.0.0-rc.2 build:viewer
> node scripts/build-viewer-test.mjs

✓ 清理未引用场景 PNG 15 个 · 21.38 MB
✓ dist/viewer.html(1888 KB) + dist/walk.html(1912 KB) + dist/model.js(565 KB) + workers
✓ 共享 chunk 构建：7 入口 + 15 chunk · 共 4.76 MB
    2178 KB  chunks/chunk-XW6XNVGM.js
     715 KB  scenes.js
     689 KB  chunks/chunk-CPQGRCOT.js
     236 KB  abyss.js
     235 KB  backhill.js
     216 KB  secret-realm.js
     119 KB  shijing.js
     112 KB  yujian.js
W7-K1 slim-dist：
  dist = /workspace/xiuxian-assist/dist
  cg_dedupe                  58    12.58 ->    0.00 MiB  (- 12.58)
  art_w7_dedupe               6     2.26 ->    0.00 MiB  (-  2.26)
  icons_runtime             404     0.55 ->    0.00 MiB  (-  0.55)
  unused_derivatives         21     6.61 ->    0.00 MiB  (-  6.61)
  scenes_root_webp           22    10.01 ->    4.30 MiB  (-  5.71)
  scenes_resp_webp           52     3.22 ->    1.67 MiB  (-  1.55)
  endings_webp                8     2.43 ->    0.51 MiB  (-  1.91)
  h04r_webp                  15     0.49 ->    0.20 MiB  (-  0.29)
  npc_w7_webp                16     2.55 ->    2.25 MiB  (-  0.31)
  stale_hash_assets           0     0.00 ->    0.00 MiB  (-  0.00)
  bgm_reencode                5     7.32 ->    3.99 MiB  (-  3.33)
  合计 -35.11 MiB（48.04 -> 12.93 MiB）
npm error A complete log of this run can be found in: /home/trae/.npm/_logs/2026-12-20T03_46_00_030Z-debug-0.log
exit=0
```

### 5.5 `test-*` 全跑（30 个脚本）

完整汇总（`gates/test-summary.txt`）：

```text

test-a22f rc=0
test-actions rc=0
test-alchemy-feel rc=0
test-alchemy rc=0
test-annual-cards rc=0
test-breaking-cine rc=1
test-breaking rc=0
test-codex rc=0
test-duel rc=0
test-economy rc=0
test-endings rc=0
test-entry-guides rc=0
test-fate-flip rc=1
test-fates rc=0
test-first-card rc=1
test-first-hour rc=0
test-goals rc=0
test-heartdemon rc=0
test-ledger rc=0
test-probe-html rc=0
test-risk rc=0
test-save rc=0
test-shijing rc=0
test-sw-nav rc=1
test-title-page rc=1
test-w7-b5 rc=1
test-w7-j00 rc=0
test-way-fallback rc=0
test-yujian-duel rc=0
test-yujian rc=0
DONE
```

逐项完整输出在 `docs/review/rc3-accept/gates/tests/<name>.log`（30 个文件全部留存）。

**6 个失败项（如实列出，未改用例）**：

| 脚本 | 结果 | 原因 / 是否 H1–H4 导致 | 完整日志 |
|---|---|---|---|
| `test-breaking-cine` | 131 PASS / 4 FAIL（Ⅰ-8 四境背景） | 基线既有口径：用例要求 `src/break-cine.js` 背景为 `.jpg`，实际为 H-03 v3 `.webp`（dist 由 slim-dist 生成 webp，可显示）；H5 `00ead95` 改口径为「允许 v3 事件 CG」未带 | `gates/tests/test-breaking-cine.log` |
| `test-fate-flip` | FAIL 运行异常：`1440x900: 首局身份层未出现` | H3 恢复「新开一世 → 山门全景 → 叩门」后用例仍等直进 scenes；H5 已改用例导航未带 | `gates/tests/test-fate-flip.log` |
| `test-first-card` | FAIL 运行异常：`not visible: [data-fr-gender]` | 同上，H3 链路变化；H5 已改用例未带 | `gates/tests/test-first-card.log` |
| `test-sw-nav` | 8 PASS / 2 FAIL（首访/刷新「启航」） | H3 后 `menu-new` 落 `panorama.html?first=1`，旧用例等 `scenes`；H5 已改口径未带 | `gates/tests/test-sw-nav.log` |
| `test-title-page` | 29 PASS / 2 FAIL（390 主按钮对比度、menu-new 路由） | H2 定稿 A 改主按钮字色/底色（`rgb(247,239,225)`）；H3 改 `menu-new` 路由到 panorama；均为 H5 旧用例口径未带 | `gates/tests/test-title-page.log` |
| `test-w7-b5` | 24 PASS / 1 FAIL（场景过场收束 6327ms） | 无头环境定时器节流导致 760ms 过场量到 6327ms；H5 加无头防节流 flag 与事件采样未带；非玩法逻辑变更 | `gates/tests/test-w7-b5.log` |

其余 24 个 `test-*` 全部 exit 0。H4 实测（`bgm-browser.json` / `pages-browser.json` / `audition-browser.json` / `sfx-coverage.json`）均 `ok=true`。

## 6. 证据路径汇总

- `docs/review/rc3-accept/README.md`
- `docs/review/rc3-accept/h2/`
- `docs/review/rc3-accept/h1/`
- `docs/review/rc3-accept/h3/`
- `docs/review/rc3-accept/h4/`
- `docs/review/rc3-accept/walkthrough/`
- `docs/review/rc3-accept/gates/`（含 `tests/` 30 个全量日志）

## 7. 已知残留 / 未做

1. **H5 收敛轮未带**（按任务默认）：旧图 JPG 404（4 场景首进 404 后 WebP 兜底）、390 首卡 toast、结算页 HUD、6 个旧用例口径测试失败（§5.5）。这些是 `00ead95` 的范围，等 lead 决定是否单独合入。
2. **`src/yujian/fx.js` 未清理**：按 yunjian* 不带，云游 `SFX_FILES` 仍映射 8 条 `sfx-yj-*.ogg`；`publish.sh` 会剔除 `sfx-*.ogg`，届时云游音效走原有合成兜底。
3. **旧图 JPG 404 在录屏/实测中的痕迹**：`h1-verify.json` 中 map/gate/plaza/tribulation 首进各 1 次 404（后续 scene 页仍有 `gate-v2.jpg?v=14` 404）；H3 `h3-flow-audit.json` 的 `pageErrors` 也记录了 1 条 console 404；画面与声音正常。
4. **授权**：旧 8 首 BGM 与两条 intro 旁白仍标红「待用户确认授权」；`L-02-rights-ledger.json` 仍是旧口径（`release-check` 的 BGM 授权项因 5 首 W7 `.ogg` 台账条目仍在而通过），需 lead 统一更新。
5. **H4 录屏采集说明**：H4 原卡四段 16s 录屏沿用 `docs/review/r21/H4/recordings/`（无头环境无音轨，音轨为同曲旧 mp3 mux）；本轮 H3 录屏已用页面内 MediaRecorder 真实捕获旁白+amb；走查录屏为无声画面（30.52s）。
6. **未做**：未改版本号；未推 `main` / `lingxu/integration`；未 force；未跑 `publish.sh` 做线上发布/部署；dist 不入库；未修改 `src/data_ledger*.js`。

## 8. 收尾补丁（2026-12-20 第二轮）：红灯清零

### 8.1 补带了哪几处、为什么

| 项 | 来源（`deliver/R21-H5` `00ead95`） | 补带内容 | 为什么非带不可 / 不带会坏在哪 |
|---|---|---|---|
| 6 个测试口径 | `scripts/test-breaking-cine.mjs`、`test-fate-flip.mjs`、`test-first-card.mjs`、`test-sw-nav.mjs`、`test-title-page.mjs`、`test-w7-b5.mjs` | 取 **`00ead95` 版本**（不是 H5 tip）：H3 新开场链路（先山门全景再叩门/首局）、H2 定稿 A 主按钮字色、破境事件 CG 允许 v3 口径、无头防节流与事件原子采样。**已核对 6 个文件均无 `petal3d` / `raw=1` / `风回原` 等 J2 入口改动**（H5 tip 中 `6a9fb8a` 混入的 J2/petal3d 入口改动未取） | 不带则 6 个 `test-*` 红灯（修前 24/30 通过）；它们是 H2/H3 合法行为变化后的正当代口径，不是放宽断言 |
| 旧图 JPG 404 | `scripts/slim-dist.py` | `KEEP_ORIG_SCENE_JPG = {gate-v2.jpg, plaza.jpg, sect-map-hi.jpg, tribulation.jpg}`，`slim-dist` 转 WebP 后保留这 4 张原 JPG（同时仍产出 WebP 供 `oldImg` 兜底） | 不带则 4 个场景主图 `img` 先 404 再回落 WebP（修前 H1 审计 4 个 HTTP 404、H3 录屏 1 条 console 404）；画面虽能兜底，但网络面板 404 与首进闪烁属于明显缺陷 |
| 390 首卡 toast 压住卡头 | `src/scenes.js`（`showEventCard` + `_openFirstRun`） | 首局首卡出现/进首局时 `clearTimeout(toast._t); toastEl.classList.remove('show')` | 不带则 390×844 首卡卡头被遗留场景引子 toast 压住（H5 收敛证据 `first-card-390-before/after.png`）；修后实测两视口 `toastVisible=false`、`overlap=false` |
| 结算页残留本世目标 HUD | `scenes.html`（`body:has(#panel-root.open .lx-final) #life-goal`）+ `src/scenes.js`（`updateLifeGoalBar` 的 `finalOpen` 排除，`showDeparture` / `showDeath` 后刷新） | 结算/大限 `.lx-final` 时隐藏并刷新本世目标条 | 不带则大限/结算页「本世目标」条仍压在结算内容上方（H5 证据 `ending-1920-before/after.png`）；修后浏览器探针实测 `hasFinal=true`、`#life-goal` `hidden=true`、`display=none`、`opacity=0` |

**明确未带**：`bb39dca` 的 petal3d 发布链与断言（`grep -n 'petal3d' scripts/release-check.mjs scripts/pack.mjs scripts/publish.sh sw.js` 仍 0 命中）、J1–J4 入口改动、H5 tip `6a9fb8a` 在 3 个测试文件里混入的 J2/petal3d 入口；版本号仍 `1.0.0-rc.2`。

### 8.2 修前 / 修后数字

| 项 | 修前（§5） | 修后（本轮） |
|---|---|---|
| 30 个 `test-*` | 24 通过 / 6 失败 | **30 / 30 全绿**（全部 rc=0；`test-w7-j00` 仍 PASS 64 / FAIL 0） |
| `release:check` | 66 PASS / 0 FAIL | **66 PASS / 0 FAIL**（未改断言；仍无 petal3d 断言） |
| `build:all` | exit 0 | **exit 0**（4 张旧图 JPG 保留在 dist） |
| `node --check` | 238 src JS 0 FAIL | **238 src JS 0 FAIL** + 3 scripts OK |
| `validate-content` | ERROR 0 / WARN 2 | **ERROR 0 / WARN 2**（exit 0） |
| H1 十二场景审计 | `httpErrors` 4（map/gate/plaza/tribulation 各 1 次 404）；实际加载 `.webp` 兜底 | **12/12 主路径直接命中旧图 `.jpg`（`gate-v2.jpg`/`sect-map-hi.jpg`/`plaza.jpg`/`tribulation.jpg` + 其余 8 张旧图），`httpErrors=0`、`pageErrors=0`** |
| H3 1920 进场录屏 | 43.28s；`pageErrors` 1（console 404）；音频 mean −36.9 / max −15.2 dB | **41.48s；`pageErrors=[]`、`requestFailed=[]`；音频 mean −36.7 / max −15.4 dB**（旁白 + amb 实测） |
| 新走查录屏 1920 | 上一版 30.52s | **32.0s**（标题→山门全景→叩门→身份→首卡→舆图→12 场景；`consoleErrors=0`、`pageErrors=0`、`httpErrors=0`） |
| 390×844 走查 | 上一版未做 console/404 审计 | **`consoleErrors=0`、`pageErrors=0`、`httpErrors=0`**；首卡 `toastVisible=false` / `overlap=false`；全程走完 12 场景 |
| 首卡 toast（390/1920） | 390 卡头可能被 toast 压住 | 两视口实测 `toastVisible=false`、`overlap=false` |
| 结算页目标条 | 结算页 `.lx-final` 时仍可能显示 | 浏览器探针：`.lx-final` 打开后 `#life-goal` `hidden=true`、`display=none`、`opacity=0` |

补充说明：走查中 `requestFailed` 仅有切换页面时正在播放的 `bgm-*.mp3` / `intro-amb.mp3` 被浏览器 `net::ERR_ABORTED`（整页跳转主动中止媒体请求），**404 / HTTP≥400 为 0、consoleErrors 为 0**；H4 `test_bgm.py` 工具本身因测试页无 favicon 会打 1–2 条 favicon 404 console，但 `pages-browser.json`（构建产物页）`console_errors_sample=[]`、`bad_audio_requests=[]`。

本轮收尾门禁完整日志：`docs/review/rc3-accept/gates/round2/`（含 `tests/` 30 个全量日志、`shots_h1_h2.log`、`h3-record.log`、`walkthrough.log`）。收官 `test-summary`：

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

`node --check`：

```text
=== node --check src/**/*.js ===
src js: total=238 fail=0

=== node --check scripts/release-check.mjs scripts/pack.mjs scripts/test-w7-j00.mjs ===
OK scripts/release-check.mjs
OK scripts/pack.mjs
OK scripts/test-w7-j00.mjs
```

### 8.3 本轮提交与最终 tip

- 补带显示修复：`7922dd2`（`scenes.html`、`scripts/slim-dist.py`、`src/scenes.js`）
- 补带 6 个测试口径：`811f7b9`（仅 H3/H2 相关口径，不含 J2/petal3d）
- 验收材料与报告更新：本轮最终 docs 提交（其父提交为 `811f7b9`）
- **最终 tip**：`deliver/R21-H4only` 远端分支 tip（本次推送后的最终提交，交付回复同步给出；以 `git rev-parse origin/deliver/R21-H4only` 为准）

