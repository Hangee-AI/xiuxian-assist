# 1.0-rc.2 翻车复盘 + 修复方案（R-20 · 视觉/开场/音频回滚）

> 2026-12-19 · lead 认账 + 立即回滚 1.0-rc.3 · 基线：线上 `1.0.0-rc.2`（发布树 `b0a83c9`，源码 `59085412`）
> 用户指出的问题：① 换了一大堆不相干的背景、原来的没了；② 进场 CG 什么都没了；③ 各种音效不好听。并质问：之前说过这些场景不好，为什么还用；有没有走过一遍游戏流程。

## 0. 一句话

**三个问题全部查实，都是我的责任**：用户之前否决过的 H-03 场景图（`*-v3`）经 `H-03W` 被重新接回主流程，0.4.0 随 integration 首次上线；W7 又用「12.5s 文字序章 + 直跳主游戏」替掉了山门进场视频（intro-a/b + 旁白），用新合成 BGM/音效替掉了旧音频；而发布前**没有任何人按玩家视角完整走一遍**，只跑了自动门禁与抽样截图（真人试玩 0/5），自动 PASS 被当成了体验 PASS。立即回滚到用户认可的 0.3.1 视觉/开场/音频基线（1.0-rc.3，今天），并立「审美否决门 + 黑名单 + 玩家走查」硬制度。

## 1. 查实：三个问题各自的原因

### 1.1 背景被换（地图 / 山门 / 广场 / 藏经阁 / 丹房 / 森林 / 秘境 / 渡劫 / 符山 / 阵眼 / 百宝阁）

- 旧版 `src/scenes.js`（`eda636da~1`）的 12 个场景 `img` 是：
  `gate.jpg`、`sect-map-hi.jpg`（水墨宗门舆图）、`plaza.jpg`、`pano/library.jpg`、`pano/forest.jpg`、`pano/alchemy.jpg`、`pano/sword.jpg`、`pano/realm.jpg`、`tribulation.jpg`、`pano/fu.jpg`、`pano/zhen.jpg`、`pano/shop.jpg`。
- `eda636da`（**H-03W「接入 H-03 场景图」**）把这 12 处 `img` 全部换成 `*-v3`（`gate-v3.jpg` 星空孤亭、`sect-map-v3.jpg` 黑山天梯、`plaza-v3.jpg`、`library-v3.jpg`、`forest-v3.jpg`、`alchemy-v3.jpg`、`realm-v3.jpg`、`tribulation-v3.jpg`、`fu-v3.jpg`、`zhen-v3.jpg`、`shop-v3.jpg`…），旧图只留作 `oldImg` 兜底（v3 加载失败才用）。
- 这批 `*-v3` 正是用户此前明确否掉的 H-03 场景图（「之前做的这些场景不好」）。**否决没有进黑名单**；W5 把 H-03W 经 `LX-INT3` 合入 integration，`0.4.0`（12-18 早）首次随 integration 上线，`1.0-rc.2` 又新增 24 张 `*-v3.webp` 并改为优先引用（`ed32e10d` 里 `public/assets/scenes/*.webp`）。用户上次认可的 0.3.1 线上仍是旧图，所以体感是「被换成不相干的」。
- 好消息：旧图**全在包里**（`public/assets/scenes/*.jpg` 与 `public/assets/pano/*.jpg`，与 0.4.0 发布树逐字节一致），回滚是纯引用切换，不丢素材、不用重画。

### 1.2 进场 CG 没了

- 原来的进场：标题「入墟/启航」→ `panorama.html` 山门全景 → `src/pano.js` 的 **intro-a/intro-b 视频（`assets/video/intro-a.mp4`、`intro-b.mp4`）+ 旁白（`assets/voice/intro-a-full.mp3`、`intro-b-full.mp3`）+ 环境音（`intro-amb.mp3`）**，看完叩门入宗 → 2D 主游戏。
- 现状：W7 改成「新开一世」直接 `scenes.html?first=1` + `src/prologue.js` 12.5 秒文字卷轴（`keyart-v3-a` 静图 + 六句字幕），**不再进山门全景、不播 intro 视频**；`index.html` 的 `<video id="opening-video">` 只在 `?intro=1` 时才走，且 1.0 合规把 `intro-a-full.mp3`/`intro-b-full.mp3` 从发布包移除（W6-15 禁音清单；TTS 条款）→ 山门全景里 intro 也只剩静音视频或直接跳过。
- 旧视频 `intro-a.mp4`/`intro-b.mp4` 仍在发布包（`assets/video/`）；`intro-amb.mp3` 也在；缺的是 `intro-a-full/intro-b-full` 旁白与「新开一世→山门全景」的入口链路。

### 1.3 音效不好听

- 0.4.0 的音频：`src/bgm.js` 播 8 首 mp3（`bgm-1..6`、`battle`、`ending`）+ `src/audio.js` 的 WebAudio 合成音效 + `intro-amb` 环境音。
- rc.2：W7-C1/C2/C3 用 Python 程序化合成《入墟》主题曲（`theme-title-01.ogg`）、4 首场景 BGM（`bgm-gate/main/backhill/tribulation-01.ogg`）、24 条 `sfx-*.ogg`，`src/title-theme.js` + 重写 `src/bgm.js` + `src/audio.js` 文件音效优先，替掉了旧音频；8 首旧 mp3 因合规被移出发布包。
- 自动验收只验了「能响 / 不报错 / 响度 −16 LUFS / 无缝循环 / 无 404」，**没有一条验「好不好听」**；没有人耳评审，我也没听过完整一局。

### 1.4 有没有走过一遍游戏流程？—— 没有

- lead 只做了：门禁（validate / test-* / release-check）、版本与哈希核对、抽样截图（标题/序章/首卡/地图/结局几屏）、线上 HTTP 核对；**没有按玩家路径从标题连续走到结局，也没有对比「上一版看起来/听起来是什么样」**。
- 团队做了大量自动走查（W7-A7/C5/F6 等），但全部是「元素存在/无 JS error/时长/首卡 ≤30s」这类断言，不等于审美与体验；真人试玩 0/5。
- 结果：H-03 被否资产复活、开场 CG 消失、新音频难听，三个问题一路穿到线上。**这是流程设计失误（自动 PASS 当成体验 PASS）+ 我的把关失误，不是单个卡的 bug。**

## 2. 回滚目标：「原来的」= 0.3.1 的视觉 / 开场 / 音频基线

| 层面 | 回滚目标（用户认可版） | 现状（rc.2） | 回滚动作 |
|---|---|---|---|
| 场景背景 | 旧 12 图：`gate.jpg` / `sect-map-hi.jpg` / `plaza.jpg` / `pano/library.jpg` / `pano/forest.jpg` / `pano/alchemy.jpg` / `pano/sword.jpg` / `pano/realm.jpg` / `tribulation.jpg` / `pano/fu.jpg` / `pano/zhen.jpg` / `pano/shop.jpg` | `*-v3.webp`（H-03 图） | `src/scenes.js` 12 处 `img` 改回旧图，删除 v3/webp 引用；v3 只留文件不引用 |
| 进场 CG | 标题 → 山门全景（intro-a/b 视频 + 旁白 + intro-amb）→ 叩门入宗 → 身份 → 首卡 | 直跳 scenes + 12.5s 文字序章；intro 旁白缺失 | 「新开一世/继续命途」都先进 `panorama.html`（带 intro CG，保留跳过）；`src/prologue.js` 默认停用；恢复 `intro-a-full/intro-b-full` 到发布包 |
| 音频 | 8 首旧 BGM（`bgm-1..6/battle/ending`）+ 旧合成 SFX + `intro-amb` | W7 合成《入墟》/4 BGM/24 SFX | `bgm.js` 回 0.4.0 版；`audio.js` 关 `FILE_SFX` 新音效；`title-theme.js` 停用；W7-C1/C2/C3 音频不进发布包（文件保留但默认不加载） |
| 标题页 | 0.3.1 认可的主视觉 + 与之配套的旧排版/文字 | W7-B1/B8F 把主视觉换成 `keyart-title-16x9.webp`（石牌楼+红绸+塔，暗青写实）；标题 2.0 去箱体排版叠在金/宋体文字上，画风不搭 | 主视觉切回 `keyart-v3-a`（山门云阶，`public/assets/scenes/keyart-v3-a.jpg` + `resp/keyart-v3-a-*.{webp,jpg}`，旧文件仍在包内）；标题文字/字色/衬线排版回 0.3.1（与 keyart-v3-a 同一套）；`keyart-title-*` 文件保留不引用 |
| 保留不动 | W7 的内容/玩法/性能：首卡 19.5s、G-01 年度行动、G-02 斗法、G-03 丹道、G-04 寻物、G-05 命格、云游 3D、后山五景、成就/图鉴、存档多档、无障碍 | — | 与视觉/音频解耦，不回滚 |

> 合规备注：旧 8 首 BGM 与 intro 旁白（TTS）在 1.0 合规审计里被标 BLOCKED；回滚把它们放回发布包需用户确认版权/条款（见 §6）。若不能放回：BGM 用旧合成兜底，intro 保留视频 + 字幕。

## 3. 立即执行：1.0-rc.3 热修（今天，lead 亲自做，不等 W8）

- **H1 场景图 + 标题页回滚**：
  - `src/scenes.js` 12 场景 `img` → 旧图（见 §2 表）；删 `*-v3.webp` / `*-v3.jpg` 引用；`oldImg` 可按需保留指旧图；grep 断言 `scenes.js` 不再出现 `-v3.`。
  - `index.html` 标题主视觉切回 `keyart-v3-a`（srcset：`resp/keyart-v3-a-960/1600.{webp,jpg}` + `keyart-v3-a.jpg`；`gate-lite.webp` 作底层占位）；去掉 `keyart-title-16x9` 三帧；标题文字/字色/排版回 0.3.1（旧 CSS 从 `d73fd8cf:index.html` 取回），不再用去箱体排版叠金/宋体。`keyart-title-*`、`keyart-yujian-*`、`keyart-backhill-*` 文件保留不引用。
- **H2 开场 CG 恢复**：`index.html` + `src/main.js`：`startFirstRun`/`enter` 改为进 `panorama.html`（或 `panorama.html?first=1`），恢复「山门全景 + intro-a/b 视频 + 旁白 + intro-amb」链路；`src/prologue.js` 保留但默认不启动；`assets/voice/intro-a-full.mp3`、`intro-b-full.mp3` 从 0.4.0 发布树/本地 `assets` 恢复到发布包；`skipIntro` 默认 `false`、`?nointro=1` 可用。
- **H3 音频回滚**：`src/bgm.js` 回 0.4.0 版本（8 首 mp3）；`src/audio.js` 默认 `FILE_SFX = {}`（或加开关默认关）；`src/title-theme.js` 不 import/不播放；`scripts/publish.sh` 发布清单剔除 W7-C1/C2/C3 音频；`intro-amb` 保留。
- **H4 构建 + 发布**：`build:all` → `release-check` → `publish.sh` → 发布树 → 线上验证（`/`、`/scenes.js`、`/assets/scenes/gate.jpg`、`/assets/pano/library.jpg`、`/assets/video/intro-a.mp4`、`/assets/voice/intro-a-full.mp3` 均 200；hash 与本地一致）。
- **H5 玩家视角完整走查（硬闸）**：lead 亲自在线上按玩家路径走一遍 1440×900 + 390×844：标题 → 山门全景（intro CG 播放、旁白、跳过）→ 叩门入宗 → 身份 → 首卡 → 命簿 → 账本 → 人物 → 舆图 → 藏经阁/炼丹房/剑冢/后山/渡劫 → 结局；每步截图（≥12 张），旧/新对照（0.3.1 截图 vs rc.3）；任何一处「像换了个游戏」即打回。
- **H6 回滚回执**：`R-20` 回执 + 新 `LEAD_NOTES` 条目 + 推远端。

## 4. 防复发（写进团队规则与门禁）

1. **否决资产黑名单 `docs/handoff/ASSET-VETO.md`**：用户否掉过的资产登记（`*-v3` 场景图 / W7 合成音乐与音效 / 其他后续否决）；`release-check` 增加断言：`src/scenes.js` 与发布树不得引用黑名单；违者 FAIL。被否资产永远不再进主流程，想复用必须用户重新确认。
2. **审美门（先看/先听，再上线）**：任何背景、立绘、CG、标题主视觉、音乐、音效、开场视频的改动，必须先把「旧 vs 新」拼图/10 秒试听给用户过目；用户点头前不进主流程。AI 只交候选，不替用户做审美判断。
3. **发布前「玩家视角」硬闸**：每次 publish 前 lead 必须完整走一遍主流程（≥10 分钟）并留录屏 + ≥6 组旧新对照截图；未留记录不许发布。**自动断言 PASS ≠ 体验 PASS**；报告必须单列「体验自查（旧/新对照 + 审美取舍）」。
4. **真人试玩前置**：1.0.0 前用户 5 人试玩仍是硬门槛；在此之前上线只发「候选版」且必须用户先过目关键画面。
5. **W8 重排**：暂停 B 轨（预告片/商店图/海报）与 I 轨美术的「新图」使用——全部改用回滚后的旧美术或用户确认的新图；W8 主体顺延到 rc.3 用户确认后；先做 **W8-H 紧急包 6 卡**（H1–H6 可由 lead 直接做，团队同步只做验收/复核）。

## 5. W8-H 紧急包（6 卡，lead 直接执行，团队复核）

| ID | 内容 | 验收 |
|---|---|---|
| W8-H1 | 场景图回滚（12 场景 → 旧图；去 v3/webp 引用） | 截图与 0.3.1 一致；grep `-v3.` 在 scenes.js 为 0 |
| W8-H2 | 开场 CG 恢复（panorama + intro-a/b + 旁白 + amb；prologue 默认关） | 线上 `?` 新开一世→ 视频播放、旁白出声、可跳过 |
| W8-H3 | 音频回滚（8 首旧 BGM + 旧合成 SFX；W7 音频下线） | 线上 `bgm-1.mp3` 等 200；无 W7 合成音频请求；听感与 0.3.1 一致 |
| W8-H4 | 1.0-rc.3 构建/发布/线上核对 | release-check、哈希、200 清单、截图 |
| W8-H5 | 玩家视角完整走查（1440/390，录屏 + 旧新对照） | ≥12 截图、≥1 录屏、问题清单清零 |
| W8-H6 | 回执 + 黑名单/门禁 + 团队通知 | `ASSET-VETO.md`、`release-check` 黑名单断言、`LEAD_NOTES` |

## 6. 需要你拍板（4 项）

1. **旧音频授权**：旧 8 首 BGM（`bgm-1..6/battle/ending`）与两条 intro 旁白（TTS）在 1.0 合规里是 BLOCKED；要原样听回旧版，需要你确认这些素材可用/可公开（否则我用旧合成兜底 + 字幕，声音会不如原 mp3）。
2. **W7 新美术怎么处理**：24 张 `*-v3.webp` 场景图 + 新 keyart + 30 张 CG（`w7-e*`）——我默认**全下主流程**（场景/开场/标题回旧图），文件保留在包里不引用；CG 30 张如你想保留作事件插画，可以先看图再定。
3. **标题页文字**：默认整体回 0.3.1 的标题排版/字色/字体（与 `keyart-v3-a` 同一套，文字与背景画风不再打架）；若你想保留新标题布局、只改字体/字色，也可以——告诉我倾向即可。
4. **以后美术/音乐上线前都先给你看/听再进流程**（建议默认是）——你点头才上。

## 7. 执行顺序

现在开始：H1 → H2 → H3 → 构建 → 发布 1.0-rc.3 → H5 走查截图/录屏 → 回执/推远端 → 给你「旧 vs rc.3」对照。W8 原 28 卡在 rc.3 你确认后恢复；B 轨与美术类全部改用旧图或你确认的新图。
