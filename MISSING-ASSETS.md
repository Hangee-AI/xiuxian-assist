# MISSING-ASSETS · 《灵墟》缺失素材与源文件清单（K-19S）

> 基线：`deliver/K-19R` @ `2ee0c4a`（基于 `46e25cf`）→ 本分支 `deliver/K-19S`
> 盘点方式：仓库文件实际存在性 + `scripts/build-*.mjs` 清单 + `dist/` 静态引用扫描 + 16 页 CDP 探针 404 实测（2026-12-17）。
> 大小均为**估算**，用于判断是漏拷文件还是整目录没带；实际以主工作区为准。
> **K-19T 更新（2026-12-17）**：`gate-lite.webp` 已补程序化动态占位（`scripts/gen-gate-lite.py`，720×405 / 24 帧 / 163,728 B，源 `public/assets/scenes/gate-v3.jpg`），正式美术仍待替换；`release-check` 已 exit 0。各项「已有兜底」确认见 `docs/handoff/REPORT_K-19T.md` §4。

## 0. 一句话现状

- **根 `assets/`：整个目录不存在（0 文件）。** 标题页、主游戏、后山、云游、剑狱、心渊、3DGS 等页面全部从 `./assets/...` 或 `./public/assets/...` 取图，因此大量 404。
- **`public/assets/`：只有 `scenes/*-v3.{jpg,png}` 共 30 个文件（25.92 MiB）**，其余子目录（`npc/ hero/ pano/ video/ fonts/ beasts/ cg/ voice/ music/ dungeon/ mega/ abyss/ world/ anim/ models/`）全部缺失；这 30 张 `*-v3` 图在当前 `dist` HTML/JS/CSS 中**引用数为 0**（H-03 资产尚未接线，纯死重）。
- **字体 `assets/fonts/NotoSerifSC-subset.woff2` 缺失**；K-19S 已移除运行时/页内 `@font-face` 声明，各页走系统衬线兜底（不再每页 404）。
- **剑狱 `assets/dungeon/xianxia/manifest.json` 及全部图集缺失**；K-19S 已在 `dungeon.html` 加程序化占位画面兜底，页面可出画面/可操作，但正式美术仍需补齐。
- 构建源文件缺口：`jindeng.html`（62MB 归档）、`petal3d.html`、根 `assets/manifest.js` 仍缺；对应页面已从 `build:all` 移出并列为「已知不含」（见 §5）。

---

## 1. 必须有（缺失会直接阻断发布或核心页面不可看）

### 1.1 标题页 / 序章 / 字体（index.html）

| 路径 | 用途 | 优先级 | 期望大小（估算） | 缺了会怎样 |
|---|---|---|---|---|
| `assets/scenes/gate-v2.jpg` | 标题页主背景（`index.html:179`；`release-check` 也查它） | 必须有 | 0.3–1 MB | 标题页破图（K-19S 探针仍 404 + 破图 1）；`build-standalone` 校验失败 |
| `assets/scenes/gate-lite.webp` | 标题页轻量动态背景（`index.html:180`；`release-check` 查 `gate-lite-<hash>.webp` / `public/assets/scenes/gate-lite.webp`） | 必须有（K-19T 已有程序化占位，正式美术待替换） | 80–200 KB | 标题页第二层背景破图；`release-check` 2 项 FAIL；`publish.sh` 无条件 `cp` 会中止。**K-19T**：已由 `scripts/gen-gate-lite.py` 从 `gate-v3.jpg` 生成 24 帧 WebP 占位（163,728 B），Vite 已输出 hash 并接入首页 |
| `assets/video/intro-a.mp4` | 序章视频 A（`src/main.js` / `src/pano.js`） | 必须有 | 5–15 MB | 开场视频无法播放/黑屏（仅剩静态背景） |
| `assets/video/intro-b.mp4` | 序章视频 B（`src/main.js` / `src/pano.js`） | 必须有 | 5–15 MB | 序章后半段无法播放 |
| `assets/video/intro-a-poster.jpg` | 序章视频封面（`index.html` / `panorama.html`） | 必须有 | 100–300 KB | 视频未播前 404、破图（探针 index/panorama 均命中） |
| `assets/fonts/NotoSerifSC-subset.woff2` | 统一衬线字体子集（OFL 1.1；`src/fonts.js`、`shijing.html`、SW 预缓存） | 必须有（缺失不阻断，系统衬线兜底） | 2–4 MB | K-19S 前每页 404；现回退 `Songti SC / STSong / SimSun / serif`，观感与设计稿有差异 |

### 1.2 主游戏 / 命簿（scenes.html & panorama.html）

| 路径 | 用途 | 优先级 | 期望大小（估算） | 缺了会怎样 |
|---|---|---|---|---|
| `assets/scenes/gate.jpg` | 山门场景图（`src/scenes.js`，`gate.jpg?v=14`） | 必须有 | 0.3–0.8 MB | 山门页无底图（探针 scenes 404） |
| `assets/scenes/plaza.jpg` | 宗门广场场景图 | 必须有 | 0.3–0.8 MB | 广场页无底图 |
| `assets/scenes/sect-map-hi.jpg` | 舆图高清底图 | 必须有 | 0.5–1.5 MB | 舆图无底图/糊图 |
| `assets/scenes/tribulation.jpg` | 渡劫台场景图 | 必须有 | 0.3–0.8 MB | 渡劫台页无底图 |
| `assets/pano/gate.jpg` | 山门全景内景（`panorama.html?v=13`） | 必须有 | 0.8–2 MB | 全景页 404、黑底 |
| `assets/pano/gate-sphere.jpg` | 山门 360 全景球图（`panorama.html?v=13`、`src/realm_map.js`） | 必须有 | 1–3 MB | 全景页 404、无法环视（探针 panorama 3 个 404 中 2 个来自 pano） |
| `assets/pano/alchemy.jpg`、`backhill.jpg`、`cave.jpg`、`forest.jpg`、`fu.jpg`、`library.jpg`、`realm.jpg`、`shop.jpg`、`sword.jpg`、`zhen.jpg` | 各地点全景/立绘背景（`src/scenes.js`、`src/realm_battle.js`、`yujian.html` 用 `realm.jpg`） | 必须有 | 每张 0.6–2 MB（共约 8–18 MB） | 对应地点无全景底图；云游落地 CG `assets/pano/realm.jpg` 404（有水墨占位退路） |
| `assets/hero/hero_face.png` | 主角头像（`src/scenes.js`、`src/realm_map.js`） | 必须有 | 100–400 KB | 人物面板破图（探针 scenes 破图 1） |
| `assets/hero/hero_idle.png`、`hero_run.png`、`hero_idle_hd.png` | 主角 2D 立绘/行走/高清帧（`src/realm_map.js`、`src/realm_battle.js`） | 必须有 | 每张 200–800 KB | 对应界面人物缺失 |
| `assets/npc/a_01.png`、`a_09.png`、`b_01.png`、`b_06.png`、`b_09.png`、`b_10.png`、`c_01.png`、`c_03.png`、`c_04.png`、`c_07.png`、`c_08.png`、`d_01.png`、`e_01.png`、`elder_danfeng.png`、`sword_keeper.png`、`w_herb_girl.png`、`zongzhu.png` | 17 位 NPC 立绘（探针 scenes.html 逐个 404） | 必须有 | 每个 80–400 KB（共约 2–6 MB） | 事件卡/人物栏无头像，共 17 个 404 |
| `assets/cg/s01_gate.jpg` | 第一章 CG（`src/scenes.js`） | 必须有 | 0.3–1 MB | 第一章过场无 CG |
| `assets/voice/bgm/bgm-1.mp3` … `bgm-6.mp3` | 日常/舆图 BGM 6 首（`src/bgm.js`） | 必须有（可静音兜底） | 每首 1–3 MB（共 6–18 MB） | 无背景音乐（不报错，但体验缺失） |
| `assets/voice/bgm/battle.mp3` | 斗法 BGM（`src/abyss/audio.js`、`scripts/build-abyss.mjs`） | 必须有 | 1–3 MB | 斗法无声 |
| `assets/voice/bgm/ending.mp3` | 大限结算 BGM（`src/bgm.js` 注释） | 最好有 | 1–3 MB | 结算无声 |
| `assets/voice/intro-amb.mp3`、`intro-*.mp3` | 山门环境音 + 序章配音（`src/pano.js`） | 最好有 | 50 KB–2 MB 每条 | 无声/无配音 |

### 1.3 剑狱（dungeon.html）

| 路径 | 用途 | 优先级 | 期望大小（估算） | 缺了会怎样 |
|---|---|---|---|---|
| `assets/dungeon/xianxia/manifest.json`（或 `public/assets/dungeon/xianxia/manifest.json`） | 剑狱素材索引：hero / heroClasses / heroes / portraits / enemies / boss / fx / backgrounds / terrain / criticalAtlas | 必须有 | 5–30 KB | K-19R 首屏 console error 空白；K-19S 已用程序化占位兜底，可出画面但非正式美术 |
| `assets/dungeon/xianxia/**`（hero3_graded/{sword,blade,spear}/* 共 36 张、xianxia/hero3/**、enemies/*、boss/*、fx/*、backgrounds/*、portraits/*、cg/cg_prologue.jpg、bgart/stage_0.jpg、xianxia/bossbg_0..3.jpg 等） | 剑狱全部角色/敌人/Boss/特效/背景/立绘图集 | 必须有（正式美术） | 合计约 20–60 MB | 现为占位色块画面；正式发布必须补齐 |
| `assets/dungeon/cg/**`（`cg_prologue.jpg` 等、可选 `cg_*.mp4`） | 章节过场 CG | 最好有 | 每张 0.3–1 MB | 旁白会自己画一幅，不影响运行 |

### 1.4 后山 / 心渊 / 秘境（backhill / abyss / secret-realm）

> 这三页在 `dist/` 中但 `publish.sh` 当前不发布；桌面版若打包 `dist/**` 会带上，建议发布前补齐或从发布白名单排除（待 lead 定）。

| 路径 | 用途 | 优先级 | 期望大小（估算） | 缺了会怎样 |
|---|---|---|---|---|
| `assets/hero.glb` | 主角 3D 模型（abyss、`scripts/build-abyss.mjs`、`build-standalone`） | 必须有（若含这些页） | 1–5 MB | abyss 404、3D 主角缺失 |
| `assets/beast-bone.glb`、`assets/tower.glb`、`assets/hero-v1.glb`、`assets/hero-char1.glb`、`assets/hero.prev.glb`、`assets/sword-giant.glb`、`assets/hero-ink.glb` | 后山/秘境/剑狱 3D 模型（`backhill.html`、`build-backhill.mjs` 清单） | 必须有（若含这些页） | 每个 0.5–5 MB（共约 5–20 MB） | backhill 多个 GLB 404（探针 10 个 404） |
| `assets/abyss/shade.glb`、`sword.glb`、`spider.glb`、`boss.glb`、`banner.glb`、`pillar-a.glb`、`gate.glb`、`stele.glb`、`lantern.glb` | 心渊场景/敌人/陈设模型 | 必须有（若含 abyss） | 每个 0.3–3 MB（共约 4–15 MB） | abyss 404（探针 10 个 404 中 9 个来自这里） |
| `assets/models/heromask-lite.glb` | 后山/秘境轻量主角头模（backhill、secret-realm） | 必须有（若含这两页） | 0.2–1 MB | 两页各 404 |
| `assets/models/char1-model.glb`、`lantern-stone.glb`、`tower-low.glb`、`wolf.glb`、`gate-ruin.glb`、`stele.glb`、`pillar-broken.glb`、`pillar-fallen.glb`、`pillar-tall.glb`、`rubble-pile.glb`、`wall-niche.glb`、`wall.glb`、`banner.glb`、`statue-hand.glb` | secret-realm 秘境四图 GLB（`scripts/build-secret-realm.mjs` 显式清单） | 必须有（若含 secret-realm） | 合计约 10–40 MB | 秘境场景缺件；`build-secret-realm` 每次构建都会打印 missing 警告 |
| `assets/anim/baked-char1/run.glb`、`assets/anim/ualanim.json` | 角色动画（`build-backhill` / `src/abyss/hero.js`） | 最好有 | 0.2–2 MB | 动画退化为静态/缺失 |
| `assets/voice/bgm/bgm-1.mp3` … `bgm-4.mp3`（`public/assets/voice/bgm/`） | secret-realm 配乐（`build-secret-realm` 清单） | 最好有 | 每首 1–3 MB | 秘境无声 |
| `assets/mega/manifest.json` + 15 个 `assets/mega/<Pack>-<hash>/` 目录（见 §4.3） | 后山/秘境/烬灯 Megascans 植被岩石（`backhill`、`secret-realm`、`build-jindeng`） | 必须有（若含着 3 页） | 每目录 2–30 MB（合计可达 100+ MB） | `backhill` 404 `/assets/mega/manifest.json`；secret-realm/烬灯缺场景模型 |

### 1.5 3DGS 检视页（viewer / walk / model）

| 路径 | 用途 | 优先级 | 期望大小（估算） | 缺了会怎样 |
|---|---|---|---|---|
| `assets/world/3FO4K4RLFN2C/3FO4K4RLFN2C.ply` | viewer.html 高斯点云（**被 `.gitignore` 忽略**） | 最好有 / 不进包（待 lead 定） | 100–500 MB | viewer 控制台报 `Stream ended unexpectedly`，页面显示「失败」 |
| `assets/world/3FO4K4RLFN2C/3FO4K4RLFN2C.spz` | walk.html 压缩点云（**被 `.gitignore` 忽略**） | 最好有 / 不进包 | 50–300 MB | walk 控制台报 `incorrect header check`，页面显示「失败」 |
| `assets/world/3FO4K4RLFN2C/3FO4K4RLFN2C-pano.jpg` | 点云全景贴图（`scripts/pack.mjs`） | 最好有 | 2–8 MB | 该页面背景缺失 |

---

## 2. 最好有（不阻断核心流程，但影响完整度/被引用）

| 路径 | 用途 | 优先级 | 期望大小（估算） | 缺了会怎样 |
|---|---|---|---|---|
| `assets/art/hero-run.png` | 美术生成参考（`scripts/gen-art.mjs`） | 最好有 | 0.2–1 MB | 仅生成脚本引用，线上无影响 |
| `assets/new/*.glb`、`assets/new/hero-anim.json`（`banner-red`、`boss-sixarm`、`gate-ruin-small`、`hero-ink`、`lantern-abyss`、`pillar-dark`、`shade-abyss`、`skull-lite`、`spider-abyss`、`wolf-mist`） | 烬灯新旧版 3D 资源（`src/jindeng/main.js`） | 最好有（烬灯当前已知不含） | 每个 0.5–3 MB | 烬灯补齐后仍需这些资源才能完整显示 |
| `assets/cg/story/intro.jpg`、`boss.jpg`、`end.jpg`；`assets/cg/s01_gate.jpg` 之外的剧情 CG | 烬灯/主线剧情 CG | 最好有 | 每张 0.3–1 MB | 对应过场无图 |
| `assets/ue/**`（`capital/*.fbx`、`moss/*.fbx`、`grass-clumps/*.gltf`、`wild-grass/*.gltf`、`stump/*.gltf`） | 场景制作源文件 / 烬灯 glTF 依赖（`src/jindeng/main.js`、`scripts/build-jindeng.mjs`） | 最好有（源工程） | 每项 1–50 MB | 烬灯 glTF 依赖缺失时 `build-jindeng` 会报错；不影响当前主包 |
| `assets/ktx2/`、`assets/realm/` | 压缩纹理/领域贴图目录（源码引用） | 最好有 | 视资源 | 对应 3D 页贴图缺失 |
| `assets/scenes/*-v3.{jpg,png}`（30 张，**已在 `public/assets/scenes/`**） | H-03 新版场景图 | 最好有 / 待接线 | 25.92 MiB（当前已存在） | 当前代码 0 引用（纯死重）；要么接线，要么从发布包移除 |
| `public/assets/hero-flow.glb` | 角色生成脚本产物（`scripts/gen-character-flow.mjs`） | 最好有 | 1–5 MB | 仅生成脚本依赖 |
| `public/assets/hero.glb`、`sword-giant.glb`、`tower.glb` 等 `public/assets/*.glb` | 见 §1.4；注意 `.gitignore` 忽略 `public/assets/*.glb` | 必须/最好有见 §1.4 | 见 §1.4 | 大件 GLB 容易被 Git 忽略，需单独核验是否进包 |

---

## 3. 根 `assets/` 与 `public/assets/` 差异（全列）

### 3.1 根 `assets/`（当前仓库：目录不存在，0 文件）

应补齐的路径（按引用来源去重）：

```text
assets/manifest.js                                   # build-standalone 资源清单（须与下述 GLB/全景一致）
assets/scenes/gate-v2.jpg
assets/scenes/gate-lite.webp
assets/scenes/gate.jpg
assets/scenes/plaza.jpg
assets/scenes/sect-map-hi.jpg
assets/scenes/tribulation.jpg
assets/hero/hero_face.png
assets/hero/hero_idle.png
assets/hero/hero_idle_hd.png
assets/hero/hero_run.png
assets/npc/a_01.png a_09.png b_01.png b_06.png b_09.png b_10.png c_01.png c_03.png c_04.png c_07.png
assets/npc/c_08.png d_01.png e_01.png elder_danfeng.png sword_keeper.png w_herb_girl.png zongzhu.png
assets/pano/alchemy.jpg backhill.jpg cave.jpg forest.jpg fu.jpg gate.jpg gate-sphere.jpg
assets/pano/library.jpg realm.jpg shop.jpg sword.jpg zhen.jpg
assets/video/intro-a.mp4 intro-b.mp4 intro-a-poster.jpg
assets/fonts/NotoSerifSC-subset.woff2
assets/voice/bgm/bgm-1.mp3 .. bgm-6.mp3 battle.mp3 ending.mp3
assets/voice/intro-amb.mp3 intro-*.mp3
assets/cg/s01_gate.jpg
assets/cg/story/intro.jpg boss.jpg end.jpg
assets/hero.glb beast-bone.glb tower.glb hero-v1.glb hero-char1.glb hero.prev.glb sword-giant.glb hero-ink.glb
assets/models/heromask-lite.glb char1-model.glb
assets/abyss/shade.glb sword.glb spider.glb boss.glb banner.glb pillar-a.glb gate.glb stele.glb lantern.glb
assets/anim/ualanim.json anim/baked-char1/run.glb
assets/dungeon/xianxia/manifest.json + 图集（见 §1.3）
assets/dungeon/cg/* assets/dungeon/bgart/stage_N.jpg
assets/mega/manifest.json + 15 个 mega 目录
assets/new/*.glb assets/new/hero-anim.json
assets/ue/** assets/ktx2/** assets/realm/** assets/art/hero-run.png
assets/world/3FO4K4RLFN2C/3FO4K4RLFN2C.{ply,spz} + -pano.jpg
```

### 3.2 `public/assets/`（当前仓库：仅 scenes 30 文件，25.92 MiB）

**已存在（全部 30 个，均为 H-03 v3 图，当前 dist 代码 0 引用）：**

```text
public/assets/scenes/alchemy-v3.jpg      alchemy-v3.png
public/assets/scenes/cave-v3.jpg         cave-v3.png
public/assets/scenes/forest-v3.jpg       forest-v3.png
public/assets/scenes/fu-v3.jpg           fu-v3.png
public/assets/scenes/gate-v3.jpg         gate-v3.png
public/assets/scenes/keyart-v3-a.jpg     keyart-v3-a.png
public/assets/scenes/keyart-v3-b.jpg     keyart-v3-b.png
public/assets/scenes/keyart-v3-c.jpg     keyart-v3-c.png
public/assets/scenes/library-v3.jpg      library-v3.png
public/assets/scenes/plaza-v3.jpg        plaza-v3.png
public/assets/scenes/realm-v3.jpg        realm-v3.png
public/assets/scenes/sect-map-v3.jpg     sect-map-v3.png
public/assets/scenes/shop-v3.jpg         shop-v3.png
public/assets/scenes/tribulation-v3.jpg  tribulation-v3.png
public/assets/scenes/zhen-v3.jpg         zhen-v3.png
```

**`public/assets/` 缺失的子目录/文件（按构建脚本与页面引用）：**

```text
public/assets/scenes/gate-lite.webp                 # release-check + publish.sh 显式检查
public/assets/scenes/gate.jpg gate-v2.jpg ...       # 页面实际引用原图名，不是 *-v3
public/assets/npc/**                                # 0 文件
public/assets/hero/**（hero_face/hero_idle/hero_run/hero_idle_hd.png）  # 0 文件
public/assets/pano/**                               # 0 文件
public/assets/video/**                              # 0 文件
public/assets/fonts/**                              # 0 文件
public/assets/dungeon/**（xianxia/manifest.json + 全部图集） # 0 文件
public/assets/mega/**（manifest.json + 15 目录）     # 0 文件
public/assets/abyss/**                              # 0 文件
public/assets/models/**                             # 0 文件
public/assets/anim/**                               # 0 文件
public/assets/world/**                              # 0 文件（且 .ply/.spz 被 .gitignore 忽略）
public/assets/beasts/**、cg/**、voice/**、music/**   # 0 文件
public/assets/*.glb（hero/beast-bone/tower/sword-giant/hero-char1/hero-ink/...） # 0 文件（且 .gitignore 忽略 public/assets/*.glb）
```

### 3.3 差异结论

1. **根 `assets/` = 空（目录都不存在）**；`public/assets/` 只有 `scenes/*-v3` 30 张，**目录结构同名但内容完全不对应**：页面引用的是 `gate.jpg / gate-v2.jpg / gate-lite.webp` 等旧名，而仓库里是未接线的 `gate-v3.*`。
2. `build-standalone` 的规则是「`public/assets` 同步后，再用根 `assets/` 补 `public` 里没有的」；现在根 `assets/` 全空，所以 `dist/assets/` 只有 `scenes/*-v3`，其余全缺。
3. **不要把 `scenes/*-v3` 当成已补齐**：它们与 `release-check`、页面路径都对不上；要么把代码改接 `*-v3`（会动 `src/`/`index.html`，需 lead 定），要么把正式素材按旧路径补齐。
4. `.gitignore` 目前忽略 `public/assets/world/**/*.ply`、`public/assets/world/**/*.spz`、`public/assets/*.glb`、`/assets/*.glb`；这些大件即使放进工作区也不会自动提交，需要 `git add -f` 或改用发布素材仓/网盘分发。

---

## 4. 构建源文件 / 清单缺口（非素材，但阻塞对应页面进包）

| 路径 | 用途 | 优先级 | 期望大小（估算） | 缺了会怎样 |
|---|---|---|---|---|
| `jindeng.html`（根） | 62 MB 历史单文件归档；`scripts/build-jindeng.mjs` 从中拆 `jindeng.js` / `jindeng-loader.js` / 55 个 base64 资源 | 必须有（若发布烬灯） | ~62 MB | 烬灯无法构建；K-19S 已从 `build:all` 跳过并标为「已知不含」 |
| `petal3d.html`（根） | 旧 3D 风回原入口 HTML；`scripts/build-petal3d.mjs` 读取它产 `dist/petal3d.html` | 最好有（历史页） | 30–80 KB | `build-petal3d` 报错；K-19S 已移出 `build:all`，正式 2D 入口 `petal2d.html` 已可构建 |
| `assets/manifest.js`（根，同 §1.1/§3.1） | 单文件构建资源校验清单；列出所有节点 GLB 与 `world.pano` | 必须有（若发布单文件版） | 10–50 KB | `build-standalone` 无法启动；K-19S 已移出 `build:all` 并标为「已知不含」 |
| `public/assets/mega/Grass_Clumps-e6d0a66a/standard/**`、`public/assets/mega/Wild_Grass-50d9a417/standard/**` | `build-jindeng` 解内嵌 glTF 时补齐 bin/贴图依赖 | 必须有（若发布烬灯） | 视目录 | 烬灯 glTF 依赖缺失时报错 |
| `vendor/pixelfx/**` | 剑狱像素特效库（真实特效 244 个） | 已由 K-19S 补齐 | — | K-19S 已 vendor MIT 源码并用 `build-pixelfx` 产出真实 `pfx-lite.js`（244 特效/21 分类），不再是空回退 |

---

## 5. 一次补齐建议顺序（给用户 / lead）

1. **P0 发布阻断**：`assets/scenes/gate-v2.jpg`、`gate-lite.webp`（`public/assets/scenes/` 同步一份）、`assets/video/intro-a/b.mp4 + poster`、`assets/fonts/NotoSerifSC-subset.woff2`。
2. **P0 主游戏可见**：`assets/scenes/{gate,plaza,sect-map-hi,tribulation}.jpg`、`assets/pano/*.jpg`、`assets/hero/*`、`assets/npc/` 17 张、`assets/cg/s01_gate.jpg`。
3. **P0 剑狱正式美术**：`assets/dungeon/xianxia/manifest.json` + 全量图集（当前占位兜底可先验收逻辑，正式包前替换）。
4. **P1 后山/心渊/秘境**：按 §1.4 的 GLB 与 mega 清单补齐；若本期不发布这三页，建议在 `publish.sh` / 桌面打包白名单明确排除。
5. **单文件 / 烬灯 / petal3d**：补 `assets/manifest.js`、`jindeng.html`、`petal3d.html` 后再分别跑 `npm run standalone` / `build:jindeng` / `build:petal3d`；未补齐前它们不在 `build:all` 发布包内。
6. **H-03 `*-v3` 图**：决定接线还是从 `dist` 移除（25.92 MiB 死重），需要 lead 定。
