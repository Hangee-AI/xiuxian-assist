# REPORT · R-22 v2 B4 · 后山秘境环境与画质升级

> 分支：`deliver/R22v2-B4`
> 基线：`main = d5fd84d`；已 `git fetch` 并合入 `deliver/R22v2-B5 @ e2e7985`（保留 B5 的三个联动接口，远山参数改为读 `src/yunjian/farmount.js` 的 `BACKHILL_ENV` 并回填 B4 值）。
> 不 force、不推 `main` / `lingxu/integration`、不改版本号。

## 0. 一句话

在旧 `backhill.html` + `src/backhill/main.js` 基座上完成环境升级：三档画质、暗青+暖灯火的主光/天光与 Bloom 调色、体积雾与光柱、雾林石灯道灯串引导、草/树/花/落叶/萤火/星、深潭与心渊塔基平面倒影、塔基/三界门/烬灯阵细部、远山巨构剪影；三界门 hub / 推门进 `abyss`·`secret-realm`·`jindeng` / 归秘境回路与 B5 联动接口都保留。

## 1. 改动文件

| 文件 | 说明 |
|---|---|
| `src/backhill/main.js` | 主体：画质档、光照与天空、体积雾/光柱、水与倒影、灯串/烬灯阵/烛火、远景巨构、档位性能预算、程序化塔兜底、B5 联动接口保留 |
| `backhill.html` | 仅合入 B5 已加好的 `#btn-yunjian` 按钮与 `#yj-transition` 盖层（结构/样式原样保留），基座页面与三界门回路未重做 |
| `src/yunjian/farmount.js` | 共享 `BACKHILL_ENV` 回填 B4 值（暗青雾 `0x18363c / 0.0029`、林线 `72–190m`、`farMega` 巨构坐标与体量）；B4 `main.js` 直接 import 读取 |
| `yujian.html` | 仅调换顶部两行注释顺序，使 `test-w7-j00` 的「顶部 W7-J00 标注」门禁通过；无行为改动 |
| `docs/review/r22v2/B4/**` | 证据（before/after、对照图、流程帧、视频、门禁日志、metrics） |
| `docs/handoff/REPORT_R22v2-B4.md` | 本报告 |

未改：`src/scenes.js`、`petal*`、`scripts/publish.sh`、`scripts/pack.mjs`、`scripts/release-check.mjs`、版本号；未删任何旧文件。B5 的 `src/yunjian/**`、`yunjian.html`、`docs/review/r22v2/B5/**` 通过合并带入。

## 2. 做了什么

### 2.1 画质档位 `?q=high|mid|low`

- `?q=high|mid|low` 显式锁档（`auto=false`）；未带 `q` 时桌面默认高、移动端（宽度 ≤720 或移动 UA）默认中，并保留帧率自动降档兜底（42fps 以下持续 1.8s 降一档，55fps 以上 7s 升一档）。
- 三档都能进、都能走、都能推门；切档只改像素比/泛光/阴影/雾与散布密度/倒影/细节可见性，不重建场景。
- 低档：像素比 0.78、阴影 512、草 0.22、雾/光柱/萤火/星/花瓣 0.4–0.5、关倒影、关装饰性点光（只留人物/塔门/塔阶等核心光），`renderer.shadowMap` 中/低档改为静态阴影缓存（只在首帧/切档/换天气重烘）。

| 项 | 高 | 中 | 低 |
|---|---|---|---|
| pixel（DPR 上限） | 1.6 | 1.15 | 0.78 |
| bloom 倍率 | 1.0 | 0.88 | 0.70 |
| shadow map | 2048 | 1024 | 512 |
| env（PMREM） | 0.55 | 0.35 | 0（不生成） |
| grass 比例 | 1.0 | 0.52 | 0.22 |
| mist / shafts | 1 / 1 | 0.72 / 0.70 | 0.40 / 0.35 |
| 水面倒影 | 开（RT 640） | 开（RT 448，0.55） | 关 |
| petals / fireflies / stars / flowers | 1 / 1 / 1 / 1 | 0.68 / 0.68 / 0.75 / 0.70 | 0.38 / 0.40 / 0.50 / 0.40 |
| detail（远树/远崖/装饰点光/池灯） | 1.0 | 0.70 | 0.40 |

中/低档静态阴影：中/低档把方向光阴影图只烘一次，人物脚下由既有接触影跟随；高/中/低档共享同一套材质与光照参数。

### 2.2 主光 + 天光重构 / Bloom 调色

- 雾：米灰 `0xc8c1aa @0.0038` → 暗青 `0x18363c @0.0029`（读 `BACKHILL_ENV.fogColor/fogDensity`），去掉「灰蒙蒙」。
- 天光：低角度暖阳（`0xffb066`，约 13°）做轮廓与长影；冷青方向补光 `0x7fc0d4`、半球光（`0x6fa7bd / 0x15251f`）、环境光 `0x16323f` 托暗部；天空 shader 改暗青渐变，去掉原来横扫整片天的宽暖光（只保留地平线附近暖霭与窄日晕）。
- Bloom：阈值 0.96→0.74、强度 0.23→0.36、半径 0.72，只让灯芯/灯串/符纸/刀光起晕。
- 调色：S 曲线 0.14→0.22、暗部加青、高光加暖、饱和 1.07→1.16、暗角 0.55→0.62、颗粒 0.028→0.024。

### 2.3 体积雾 + 光柱

- 贴地大雾片 22→26 张（偏青）、低雾带 8→9 条、新增 14 片中景竖向雾幕；都登记在档位表里随档位收放。
- 光柱改为带流动噪声/上下渐变的 Additive Shader，9 根（暖金 + 冷青），集中在塔后/山谷/林缘；中/低档自动降透明度。

### 2.4 雾林石灯道 · 灯串引导

- 新增 `buildMistLanternPath()`：从石坪西缘 `(-5.6, 2.4)` 一路弯到雾林石门 `(-15.6, -3.5)` 的引路石磴 + 四根木桩，桩顶之间拉灯串；主路七对石灯之间加七道横串暖灯；雾林门顶、烬灯门顶各一道（烬灯偏红）。
- 所有灯串合并为 1 组线 + 2 个实例化灯芯 + 1 组光晕点（低 draw call），并给路口一盏暖光。

### 2.5 水与倒影（深潭 / 心渊塔基）

- 水面改为自定义 Shader：水纹贴图 + 法线扰动 + 菲涅尔 + 暖光碎金 + 平面倒影投影采样。
- 全场景共用一个水平面镜像 RT（同 Three Reflector 的斜截近平面做法），只多渲一次镜像场景；高/中档开启（640 / 448），低档关闭。
- 两泓浅水（池塘）接入倒影；新增塔阶两侧两泓「深潭映池」（`±12.4, -19.8`）倒映塔基与暖灯，池沿 8 盏小石灯 + 水面浮灯 + 水草。
- 塔门 glow 收敛（scale 5→4.2、opacity 0.7→0.52），避免暗青场景里中心过曝。

### 2.6 细部与氛围

- **心渊塔**：`tower.glb` 缺失时用程序化九层八角塔（22.5m、暖窗、檐灯、塔刹）兜底，仍优先加载 `tower.glb`；素材存在时不删旧资源。
- **塔基**：外环 8 盏矮石灯 + 阶脚一对火盆 + 既有法阵/台阶/门光；塔基两侧深潭。
- **三界门石阶与门楼**：入口牌坊前加三级低宽石阶与压边、檐下两盏门灯、柱顶两处暖晕；门侧暖光 2.4→4.2。
- **雾林石灯道**：见 2.4；石灯本体、引路石磴、木桩灯串、门顶灯串。
- **烬灯阵**：石门前 7 座实例化火盆灯 + 灯阵符环（`灯`）+ 暖光，烬灯门顶红灯笼串。
- **烛火**：试剑碑/香炉/塔阶/雾林/烬灯共 34 支实例化小烛（1 个蜡烛实例 + 1 个烛焰实例）。
- **萤火 / 星**：萤火 150→240（围着池塘/深潭/雾林灯道/烬灯聚团），新增 900 颗冷白星点。
- **草 / 树 / 花 / 落叶**：草保留近景密铺但按档减量；花 420→900；花瓣 640→840、落叶 360→520；远树按档隐藏并改用实例化针叶林兜地平线（`BACKHILL_ENV.treeline`）。

### 2.7 远山巨构剪影（与 B5 大世界同一套）

- `buildFarMegastructure()`：最远一层 5 座巨峰 + 左侧三孔三界门牌坊剪影（ShapeGeometry 挖拱洞 + 重檐）+ 右侧九层心渊塔巨构剪影 + 脚下青色云带 + 远灯；坐标/体量/颜色读 `BACKHILL_ENV.farMega`。
- `export const BACKHILL_MEGA_SILHOUETTES` 也由 `BACKHILL_ENV.farMega` 派生（三界门 14m / 心渊塔 24m / 深潭 / 烬灯 四锚点口径）。
- B5 `farmount.js` 的 `BACKHILL_ENV` 已回填 B4 数值：`fogColor 0x18363c`、`fogDensity 0.0029`、`treeline.rMin/rMax 72/190`、新增 `farMega`。B5 大世界后山一带雾色会同步跟随。

### 2.8 性能与首帧

- 合并实例化：程序化塔（塔身/檐/窗/檐灯各 1 个 InstancedMesh）、烛火、火盆阵、灯串、石灯/花坛保持实例化；远树减量并分层档位隐藏；远崖同样按档隐藏；低档装饰性点光关闭（25 盏 → 保留核心约 9 盏）。
- 阴影：中/低档静态阴影缓存；高/中档水面倒影 RT 限频（33/66ms）。
- 首帧：环境 PMREM 探针（`applyEnv`）原在 boot 内同步生成，软件渲染会阻塞 ~8s；现延后到首帧后的第一帧再生成，先让场景可进可走，下一帧补环境反射（`envDeferred`）。

## 3. 首帧与帧率实测

**测法**：Playwright + `/opt/google/chrome/chrome`（headless new，`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`，本轮环境无 `/dev/dri`，纯 CPU SwiftShader）；本地静态服务 `dist/`（release 构建，`npm run build:all`）。
- `readyMs`：`performance.now()` 从导航到 `__backhill.ready`（含 manifest/GLB 读取、场景搭建、`renderer.compile`；与 W7-B5 loader `first-frame` 口径一致，环境 PMREM 已延后不计入）。
- `firstFrameMs`：首个 `requestAnimationFrame` 里 `renderFrame()` 完成（含 SwiftShader 首次着色器编译/上传）。
- 分段 marks：`window.__backhill.firstFrame().marks`。

| 视口 / 档位 | readyMs（场景就绪） | firstFrameMs（首个渲染帧） | 可见网格 / 三角面 | 说明 |
|---|---|---|---|---|
| 1920×1080 · `?q=high`（桌面默认） | 4.82s（冷；marks: dcl 1.52s / assets 3.50s / props 4.29s / atmosphere 4.69s / compile 4.82s） | 38.64s | 964 / 3,708,679 | 无 GPU 软件着色；`atmosphere` 已扣除延后的 PMREM |
| 390×844 · `?q=mid`（移动默认） | 3.28s（冷）/ 1.92s（热） | 19.62s（冷）/ 19.80s（热） | 945 / 3,012,098 | 冷=新浏览器上下文；热=同上下文已有缓存 |
| 390×844 · `?q=low` | 1.84s | 14.41s | 896 / 1,547,002 | 低配兜底；关倒影/装饰灯/远崖远树 |
| 无 `q` · 1920 | 9.45s（该次 dcl 7.85s）/ 3.0–4.8s（其他次） | 26.67s | 同 high | 已验默认桌面 **高**（tier=0） |
| 无 `q` · 390 | 3.30s（冷） | 20.74s | 同 mid | 已验默认移动 **中**（tier=1） |

> **重要说明**：本环境没有 GPU（`/dev/dri` 不存在），WebGL 全程 SwiftShader CPU 渲染，且 `DOMContentLoaded` 波动很大（0.3–7.8s，受 headless CPU 解析共享 chunk 影响）。`firstFrameMs` 14.4–38.6s 主要是 SwiftShader 首次编译大量着色器的耗时（后续单帧 JS 侧已很快），**不能代表真实 GPU 首帧**。`readyMs` 是本卡可复现的装载指标：低档 **1.84s**、移动中档热启 **1.92s** 达到 ≤2.5s；移动中档冷启 3.28s、桌面高档冷启 3.0–4.8s，其中约 1.5s 是 headless CPU 解析共享 JS，2.0s 是并行解析 20 个 mega GLB，真实 GPU/缓存机上需复核高档 ≤2.5s。首帧前已把环境 PMREM（原本同步阻塞 ~8s）延后到首帧后生成。

**帧率**：同样受无 GPU 限制，SwiftShader 下 rAF 实测约 0.1–1 fps（随分辨率/档位），无法在本环境验证 30fps 目标；本轮已把可量化的 GPU 负担压下来（见 2.1/2.8 与 `metrics.json` 的 `activeInstances`、`visibleMeshes/visibleTriangles`）。

## 4. 门禁

命令与日志均在 `docs/review/r22v2/B4/gates/`：

| 门禁 | 结果 |
|---|---|
| `node --check src/backhill/main.js` / `src/yunjian/farmount.js` | exit 0 |
| `node scripts/validate-content.mjs` | ERROR 0 · WARN 2 · exit 0 |
| `node scripts/test-shijing.mjs` | PASS 125 / FAIL 0 |
| `node scripts/test-w7-b5.mjs` | PASS 25 / FAIL 0 |
| `node scripts/test-yujian.mjs` | PASS 39 / FAIL 0 |
| `node scripts/test-yujian-duel.mjs` | PASS 63 / FAIL 0 |
| `node scripts/test-w7-j00.mjs` | PASS 64 / FAIL 0（含顶部标注修正） |
| `node scripts/test-yunjian.mjs`（B5 合并后） | PASS 40 / FAIL 0 |
| `node scripts/test-entry-guides.mjs` | PASS 30 / FAIL 0 |
| `node scripts/release-check.mjs` | 60 PASS / 0 FAIL · 全部通过（先跑 `npm run build:all`） |

## 5. 证据（`docs/review/r22v2/B4/`）

- `before/`：改前 1920×1080（hub / lantern-path / mist-grove / jindeng）+ 390×844（hub / mist-grove）。
- `after/`：改后 1920×1080（hub / lantern-path / mist-grove / jindeng / tower-water 深潭倒影）+ 390×844（hub / mist-grove）。
- `compare/`：6 张带「原图 BEFORE / 改后 AFTER」标注的对照图（1920 hub、lantern-path、mist-grove、jindeng；390 hub、mist-grove）。
- `flow390/`、`flow1920/`：`hub → 推门 → 秘境 → 回 hub` 实机帧。
- `video/backhill-b4-flow-390x844.mp4`（390×844，36s）、`video/backhill-b4-flow-1920x1080.mp4`（1920×1080，36s，h264/30fps）：由上述实机帧合成的 30–60s 流程片（带步骤字幕与轻微推近/淡入淡出；因无 GPU 无法实时 30fps 录屏）。
- `gates/`：各门禁日志（含 `test-w7-b5.log` 25/0、`release-check.log` 60/0）。
- `metrics.json`：档位、首帧/分段 marks、可见网格/三角面等机器可读记录。

## 6. 已知残留 / 边界

1. **克隆缺大件 GLB**：`.gitignore` 忽略 `public/assets/*.glb`，克隆里没有 `tower.glb`、`hero-v1.glb`、`hero.prev.glb`、`hero-char1.glb`、`beast-bone.glb`（`MISSING-ASSETS.md` 已记）。baseline 后山因此无塔、无三位旧影 NPC，并有 404 控制台日志。
   - 本轮给心渊塔加了程序化九层塔兜底（有 `tower.glb` 时仍优先用真模型）；
   - 人物模型按约定留给 B2/B3，未改；旧影 NPC 仍要到 B2/B3 资产补齐后出现。
2. `jindeng.html` 源页在克隆中缺失（构建脚本既有跳过，未新增）；推门 `court` → `jindeng.html` 需完整发布包含该页后验证。
3. 秘境 `secret-realm` 在无 GPU 下加载/首帧很慢，流程片中表现为「后山秘境 · 雾林」入山/加载过场；`归 · 秘境` 回到后山已验证。
4. 无 GPU 的 SwiftShader 下 300 实例圆锥林线在 390 竖屏特定机位曾触发整屏黑帧，`buildTreeLine` 收到 298 株规避（共享口径仍 300，B5 大世界不受影响）；真机 GPU 未复现。
5. 录屏：因无 GPU 实时帧率不可用，交付的是**实机帧合成的 30–60s 流程片**（非实时 30fps 录屏）；每个画面都是实际游戏/iframe 截图，未用旧素材替代。
6. `tower-water` 只有改后图（改前基线没有深潭映池），未做 before 对照；其余 6 组均有 before/after。
7. B5 联动接口已保留并冒烟：`#btn-yunjian`、`#yj-transition`、`?from=yunjian`（`body.from-yunjian`、`__backhill.fromYunjian()/query()/yunjianOut()`），点击后盖层 `show`、`window.__backhillYunjianLeaveAt` 记录并向 `./yunjian.html?spawn=backhill` 跳转；`backhill.html` 的 B5 CSS/节点未改结构。

---

## 7. 追加返修：阴冷幽森（第二版，2026-12-20）

> 用户看第一版后反馈：「后山秘境怎么搞得和夜市一样，一点也没有秘境那种神秘和阴气缭绕的感觉」。
> 本轮只重做氛围，保留：三档画质（`?q=high|mid|low` 与默认规则）、三界门/推门/归秘境回路、B5 联动接口（`#btn-yunjian`/`#yj-transition`/`?from=yunjian`）、水面倒影、远山巨构剪影与 `BACKHILL_ENV` 共享口径。

### 7.1 「夜市感」去掉了哪些具体元素

| 第一版（夜市感来源） | 第二版（阴冷幽森） |
|---|---|
| 主路 6 道横串 + 引路 4 段木桩灯串 + 石门/烬灯门顶 2 道灯串（共 12 道、约 76 颗灯芯） | **全部撤掉**（`window.__garlands=0`），只留引路石磴 + 两根无灯木桩做雾中指向 |
| 7 座实例化火盆灯 + 「灯」符环 + 14 强度暖点光 | **7 → 1 座将熄灰烬火盆**（`__embers=1`，2.2 强度、保留一点余温对比） |
| 34 支散落烛火（8 处烛群） | **全部撤掉**（`__candles=0`；只留雾林灵龛供案两支残烛） |
| 14 盏石灯暖黄灯箱 + 14 个暖光晕 Sprite + 2 盏 9 强度点光 | **全部改成未点亮冷石色**（无光晕、无点光，`__stoneLanterns=14` 只做石径轮廓） |
| 4 支火炬 + 4 盏 18 强度暖点光 + 4 片火焰 | **熄灭灯架**，无火无光 |
| 入口 9 盏排灯 + 牌坊/塔前门灯 + 柱顶暖晕 + 门侧 2 盏 4.2 点光 + 塔前 6.5 点光 + 4 个檐下光晕 | **全部撤掉**，门楼只靠背光剪影和雾中轮廓 |
| 塔基外环 8 盏暖石灯 + 2 座阶脚火盆 + 全部暖光晕；塔窗/檐灯 `emissiveIntensity 2.1` | 石灯改冷灰微光（0.35），光晕 0.1，塔窗/檐灯改灰绿 0.55；仅塔门保留 **1 处** 6.5 强度的低暖光 |
| 9 根光柱（5 暖金 + 4 冷青，0.05/0.03） | **3 根冷青**（0.032），全部调冷 |
| 暖黄萤火 240 只，围着 9 个点团簇 | **22 只冷青绿**，只在雾林西侧一处；新增 110 颗冷灰「怨气/湿尘」贴地颗粒 |
| 900 颗较亮星点、暖色 mote 420 | 星 520 颗压暗（0.45）；mote 260 冷灰（0.28） |
| 雾 `0x18363c @0.0029`，雾片 26/9/14 张 | 雾 `0x0a1c20 @0.0064`（同步回填 `BACKHILL_ENV`）；贴地雾片 **24/10/12** 张（更大更厚、透明度提高） |
| 暖金主光 4.6 + 青色补光 1.55；Bloom 0.36@0.74；饱和 1.16 | 冷背光 2.6（`0x9ab6c8`）+ 冷补光 1.1；Bloom **0.20@0.92**；饱和 **0.86**、暗角 0.86、曝光 1.0；太阳/月亮光斑改冷白缩小到 95 |
| 两座门内雾门/剑门是亮白/亮蓝大光斑，把远景打成亮块 | 雾门 `uMist/uLamp` 压暗、alpha 上限 0.5→0.4；剑门蓝光压暗、alpha 上限 0.62→0.46；额外三界门光面 opacity 0.72→0.24；远山巨构星灯 0.8→0.28 冷灰 |
| 水面倒影/水纹偏亮、暖金碎金 0.32 | 水色更深（池塘 `0x183a3c/0x02080a`，深潭 `0x142e34/0x010507`），倒影采样 ×0.46、菲涅尔权重 0.46+0.34→0.30+0.22，碎金改冷灰 0.12 |
| 牌坊/门楼漆木/金边高自发光偏暖 | 梁/瓦/斗拱/匾额改冷灰绿低自发光；幡面/符纸降透明度；地面石色去暖改冷灰绿 |

**保留的 3 处关键暖光**（做冷暖对比，不再成片）：① 雾林灵龛供案两支残烛（点光 18→4.2）；② 心渊塔门内一点将熄暖光（32→6.5、光斑 0.52→0.26 且缩小）；③ 烬灯门前 1 座余烬火盆（2.2）。其余全部降亮度或去掉。

### 7.2 真塔模型 / 现有素材核查（按用户要求逐项列）

**找塔过程（结论：本克隆镜像与全部 git 历史里没有 `tower.glb`）**

1. 本地目录全量列 `*.glb`：
   - `find . -path ./.git -prune -o -iname "*.glb" -print` → 仅 20 个路径（`public/assets/abyss/*.glb` 9 个、`public/assets/models/{char1-model,heromask-lite}.glb`、`public/assets/mega/glb/{beech,grass,rocks}.glb`、`public/assets/anim/**.glb` 6 个、`dist/assets` 同步副本）；去重后唯一 GLB 共 12 个：`abyss/{gate,shade,stele,boss,sword,banner,lantern,pillar-a,spider}.glb`、`models/{char1-model,heromask-lite}.glb`、`mega/glb/{beech,grass,rocks}.glb`、`anim/baked*/{run,walk,calm}.glb`。无 `tower*.glb`，也无 `pagoda*.glb`。大小核对：最大的是 `mega/glb/rocks.glb` 6.98MB、`abyss/sword.glb` 5.92MB、`abyss/boss.glb` 5.76MB，没有任何 20m+ 塔级模型。
   - 检查 `assets/`、`public/assets/`（含 `realm/`、`mega/`）、`dist*/`：`assets/` 仅有 0 个模型文件；`public/assets/` 共 49 个 `.gltf`（`mega/`、`realm/`、`world/`、`scenes/`）用 `grep -rilE 'tower|pagoda|stupa|塔' --include='*.gltf'` 命中 0；`realm` 36 个目录为 `Ancient_Temple_* / Roman_Capital / Granite_* / Stone_Pillar / Old_Gravestone / Dead_Tree / Medieval_Sword / Tundra_Rocky_Ground` 等场景件；GLB 内节点字符串检索无 tower/pagoda/stupa/roof（`tier` 仅命中草叶 LOD 属性）。
2. 历史提交与全部分支：
   - 仓库非浅克隆：`git rev-list --all --count = 1020`、`git branch -a | wc -l = 324`；`git rev-list --all --objects | grep -iE 'tower|pagoda|stupa|ta_|塔'` 命中的都是源码/文档（`docs/30-tower-and-realm-prompts.md`、`scripts/gen-tower-low.mjs`、`src/abyss/tower.js`、`docs/art/character-sheets/02-tower-keeper.png` 等），无任何 `tower.glb` 对象。
   - `git log --all --pretty=format: --name-only | grep -iE 'tower|pagoda|stupa' | sort -u` 同上；`git log --all --full-history --name-only -- "*tower*"` 只有上述文档/脚本/立绘；`git ls-tree -r --name-only` 遍历 `origin/main`、`origin/deliver/R22v2-B1/B4/B5/B6`、`origin/deliver/R21-H4only`、`origin/deliver/W8-INT2` 等远端分支均无 `tower.glb`；无 tags；`git fsck --full --unreachable` 仅 4 个小对象（非模型）。
   - 其他位置：`/workspace /data /home /opt /tmp /mnt /srv /var` 等目录全量搜索无 `tower*.glb`；`.trae-html-share-packages` zip 内也没有；`/workspace/.uploads` 不存在；`/trae/shared` 各助手目录也没有 `tower*` 文件。
   - 备注：`docs/30-tower-and-realm-prompts.md:48` 记录塔资产生成后存于 lead 本机 `C:\古风\assets3d\tower-main.glb`（未提交），第 157 行写「塔的概念图 → 图生 3D（tower-main.glb）——地标，缺它整片区域没有规模感」；`docs/handoff/LEAD_NOTES.md:53` 写明「素材全在 lead 完整工作区（public/assets 1.19GB）——镜像 clone 故意不带」；当前 clone 只能拿到公开镜像里约 671MB 资产。尝试访问私有 `Hangee-AI/xiuxian-src.git` 返回 403（无权限），已按约定停手，未重试。若 lead 侧有 `tower-main.glb`，放到 `public/assets/tower.glb`（或 `public/assets/mega/glb/` 后在 `loadTower()` 改路径）即可零改代码自动替换兜底塔，不需要再动本轮代码。
3. **结论 / 处理**：
   - 未找到可用的真 `tower.glb`，无法在本环境把默认塔切换为真模型；`loadTower()` 仍**优先**加载 `public/assets/tower.glb`（拿到真模型后零改代码自动生效），程序化九层塔 `buildTowerFallback()` 只保留为「加载失败才走」的兜底；本轮按用户「塔不要暖色块」要求把它压成冷灰剪影。
   - **本轮未新建任何磁盘美术/模型/贴图资产文件（新增素材 0 项）**。全部复用仓库现成内容：
     - 「树、石、门楼构件、石阶、地面、火盆/火炬架」：沿用后山原有对 `public/assets/mega/` 的 26 个包加载（`Realistic_Beech_Tree_3D_Vegetation`、`Dead_Tree`、`Dead_Tree_Stump`、`Ancient_Temple_Wall×2/Lintel/Stairs/Jungle_Roots`、`Stone_Pillar`、`Old_Gravestone`、`Granite_Cliff`、`Granite_Rock_Face`、`Cliff_Rock_Boulder_Field`、`Huge_Nordic_Coastal_Cliff`、`Massive_Nordic_Coastal_Cliff`、`Medieval_Torch`、`Medieval_Sword`、`Forest_Floor`、`Tundra_Rocky_Ground`、`Sandstone_Rocky_Ground`、`Autumn_Leaves__free_`、`Grass×2`、`Grass_Clumps`、`Nordic_Forest_Ledge_Moss_Small_02`、`Wild_Grass`），见加载任务里 26 个 `pkg:`。
     - 「角色/旧影」：`public/assets/models/heromask-lite.glb`、`public/assets/abyss/{shade,boss,spider}.glb` 等既有 GLB + 既有角色模型。
     - 「灯笼/石灯/牌坊/祭坛/雾片/水面/光晕/火焰/贴图」：沿用后山原有代码内的程序化几何与 `canvasTexture()` 程序贴图（`stoneTexture`、`mistTexture`、`glowTexture`、`flameTex`、水面 shader 等）；第二版的怨气颗粒（110 点）与贴地薄雾直接复用 `glowTexture()` / `mistTexture()`，只改参数与颜色，不新建素材文件。仓库里的 `public/assets/abyss/{lantern,gate,banner,pillar-a}.glb` 是心渊试炼塔场景件，后山原有石灯/牌坊是按后山体量/碰撞写死的程序化件，换用会改变体量与交互，本轮按「只重做氛围、不重做页面」保留现成实现。
     - 船体：仓库 `public/assets/` 下未找到任何 `*boat*/*ship*` 模型或贴图（`find public/assets -iname '*boat*' -o -iname '*ship*'` 为空），故无法复用；本轮没有新增船体。
     - 唯一「缺」的塔模型 `tower.glb` 见上，镜像取不到，保留程序化兜底并在 `loadTower()` 保留真模型优先位。

### 7.3 验收证据（`docs/review/r22v2/B4/round2/`）

- `before/`：第一版（夜市感）同机位 1920×1080（hub / lantern-path / mist-grove / jindeng / tower-water）+ 390×844（hub / mist-grove）。
- `after/`：第二版阴冷幽森，同机位同参数重拍。
- `compare/`：7 张带「前版（夜市感）BEFORE / 阴冷幽森版 AFTER」标注对照图。
- `flow390/`、`flow1920/`：第二版 `hub → 推门 → 秘境 → 回 hub` 实机帧。
- `video/backhill-b4-round2-flow-390x844.mp4`、`video/backhill-b4-round2-flow-1920x1080.mp4`：第二版 36s 流程片（实机帧合成，无 GPU 环境说明同第 3/6 节）。
- `gates/`：第二版门禁日志（见 7.4）。

### 7.4 第二版门禁与实测

**门禁（全部绿，日志在 `docs/review/r22v2/B4/round2/gates/`）**

| 命令 | 结果 |
|---|---|
| `node --check src/backhill/main.js` | exit 0 |
| `node scripts/validate-content.mjs` | exit 0（全绿） |
| `node scripts/test-shijing.mjs` | 125 PASS / 0 FAIL |
| `node scripts/test-entry-guides.mjs` | 30 PASS / 0 FAIL |
| `node scripts/test-w7-j00.mjs` | 64 PASS / 0 FAIL |
| `node scripts/test-yujian.mjs` | 39 PASS / 0 FAIL |
| `node scripts/test-yujian-duel.mjs` | 63 PASS / 0 FAIL |
| `node scripts/test-yunjian.mjs` | 40 PASS / 0 FAIL |
| `node scripts/test-w7-b5.mjs` | 25 PASS / 0 FAIL（`SUMMARY viewport=1440x900 pass=25 fail=0`；与 1920 截图并发跑时无 GPU 争抢导致主游戏段超时，单独重跑通过） |
| `node scripts/release-check.mjs`（先 `node scripts/build-yujian.mjs`） | 60 PASS / 0 FAIL（全部通过） |

**第二版画质实测（`round2/metrics.json`，headless Chrome + SwiftShader，无 GPU 环境，口径同第 3/6 节）**

| 视口 / 档位 | `readyMs` | `firstFrameMs` | 启动等待（wall） | 氛围计数 |
|---|---|---|---|---|
| 1920×1080 / `?q=high`（高） | 1825 | 23160 | 58.4s | embers 1 · candles 0 · garlands 0 · stoneLanterns 14 · fireflies 22 · grudge 110 · stars 520 |
| 390×844 / `?q=mid`（自动中） | 3589 | 21744 | 36.1s | 同上（实例/雾/光柱按中档系数） |

- 两档截图均 0 条 `pageerror`；`firstFrameMs` 仍是 SwiftShader 无 GPU 的着色器编译耗时，不能代表真机帧率（真机 30fps/首帧≤2.5s 仍需 lead 实机确认，见第 6 节）。
- 对照图 7 张在 `round2/compare/`（1920 五机位 + 390 两机位，标签「前版（夜市感）BEFORE / 阴冷幽森版 AFTER」）；流程片 2 段 36s（1920×1080 与 390×844，h264/yuv420p/30fps）在 `round2/video/`。
- 代码改动仍只落在：`src/backhill/main.js`、`src/yunjian/farmount.js`（仅雾色/密度与 `farMega` 等远山共享参数）、`docs/handoff/REPORT_R22v2-B4.md`、`docs/review/r22v2/B4/round2/**`；未碰红线文件/版本号。
