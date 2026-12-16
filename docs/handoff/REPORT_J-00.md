# REPORT · J-00「灵墟 · 云游」3D 御剑 slice

基线：`main @ 4f134a1`；交付分支：`deliver/J-00`。
口径：`docs/handoff/PLAN_YUJIAN_FOR_ASSISTANTS.md`（§7 验收 / §9 交付 / §11 待拍板）。
环境：Linux 沙箱，无 GPU（Chromium headless 走 SwiftShader/llvmpipe 软件渲染），有 Node 22 + 系统 Chrome。**真机/GPU 性能类一律如实标 BLOCKED，不用静态图冒充。**

---

## 一、做了什么（改动文件）

**新增**
- `yujian.html` — 独立页面壳：标题/操作条、见闻册、落地 CG 遮罩、HUD（见闻 0/6、破、CD、剑意、技能栏、E 提示）、移动端 390×844 适配；仅引用 `./yujian.js`（与 `shijing.html` 同模式）。
- `src/yujian/main.js` — 入口：renderer / 主循环 / 输入（键盘+鼠标+触控）/ 越肩第三人称与 `V` 第一人称 / 5 技能 / 地形破坏与建筑破坏 / 见闻 6 点 / 落地 CG→`shijing.html?from=yujian` / 存档 `lingxu.yujian.v1` / 调试 API `window.__yujian`。
- `src/yujian/world.js` — **一张连续山图**（320m × 200m，128×96 高度场）+ 三段地标：山门·云阶（z≈+48）、剑冢·万剑（14,-12）、后山·三界门 + 心渊塔（0,-38）、深潭（y=-0.8）+ 北崖瀑布 + 落地法阵；顶点色焦痕/坑、草 InstancedMesh（风摆 + 玩家推开 + 弹坑后贴地/烧焦缩小）、可破坏 48 件、巨构受击震动/裂纹、静态网格按材质合批（draw call 1063→439）。
- `src/yujian/hero.js` — 程序化低模剑修：长袍大袖、高马尾、5 条 verlet 飘带、剑光拖尾、风雷翅（展开/收拢 + 2 道电弧），全部零外部素材。
- `src/yujian/fx.js` — 粒子（additive）/烟尘（normal）/碎块 InstancedMesh/冲击环/闪光/光柱/定向光刃（斩空诀）/剑雨实体 + WebAudio 合成音（斩、爆、雷、落水、印、见闻、落地）。
- `scripts/build-yujian.mjs` — esbuild 打包：根 `yujian.js`（未压缩）+ `dist/yujian.js`（压缩）+ `dist/yujian.html`（同步入口）。
- `docs/review/yujian/01-gate.png`、`02-sword.png`、`03-backhill.png`、`04-fly.png`、`05-destroy.png`、`06-fenglei.png`、`07-cg.png`、`08-mobile.png`。
- `docs/handoff/REPORT_J-00.md`（本文件）。

**修改（只加不删）**
- `scripts/publish.sh` — 加 `node scripts/build-yujian.mjs`；发布目录同步 `dist/yujian.html`、`dist/yujian.js`。
- `scripts/release-check.mjs` — 加 `yujian.html 存在`、`yujian.js 存在` 两项检查（放在 dist 早退之前，缺 dist 也能看到结果）。

**未改**：主游戏任何文件、`src/shijing/*`、`src/data_ledger*.js`、依赖清单（只用仓库已有 `three@0.170` + `esbuild` + `src/shijing/kit|props|fx|tex`）；未写 `lingxu.save.v1`；未推 `main`；未新增 npm 依赖。

---

## 二、内容与操作（对应 PLAN §3/§4）

- 三个可玩段连续在同一张山图上：山门牌坊/石阶/石灯/石狮/立碑/古松 → 剑冢 42m 巨剑/法阵/九柄插剑/8 座剑碑/4 条锁山铁链/枯松 → 后山三界门（心渊/剑狱/烬灯）/心渊塔（三层+塔刹暖光）/潭面/瀑布/落地法阵。
- 御剑：`W/S` 前进减速、`A/D` 转向、`Shift` 风雷冲刺（耗剑意、风雷翅 0.2s 展开/0.3s 收拢）、`Space/C` 升降、鼠标/触控拖动转头；第三人称越肩 + `V` 第一人称观景。
  - 注：PLAN §4 相机条写「C 切换第一人称」而移动条写「C 降」，二者冲突；按飞行操作保留 `C=降`，第一人称改用 `V`（已在 HUD 提示与报告注明）。
- 技能：`1/左键` 九剑（小坑 r2.6 d1.2，回剑意 +8）、`2/右键` 斩空诀（7 段线状坑 + 定向光刃，断链/断碑）、`3` 七十二剑（12 小坑 r4 d2）、`4` 翻天印（印落地 0.55s，坑 r11 d3.5，强震屏）、`5` 万剑归一（需满剑意 100，巨剑 0.6s 落地，主坑 r16 d5 + 3 段裂谷，巨构裂纹）。
- 破坏：地形高度/顶点色实时改；草贴地+坑心烧焦缩小；小件（石灯/石狮/碑/插剑/栏杆/枯松/铁链）碎裂成 InstancedMesh 碎块 + 烟尘 + 环 + 声；巨构（巨剑/三界门/心渊塔）只震动 + 局部碎件 + 裂纹（不整座塌）。
- 场景特效：逐顶点草浪 + 玩家推开半径 8m；深潭水面 + 瀑布；技能命中水面有落水水柱/水花/声；剑光拖尾+飘带。
- 见闻 6 点：`gate_arch / gate_steps / giant_sword / sword_array / three_gates / heart_tower`；靠近出提示，`E`（或点提示）收集 → 淡色字卡 + 音效 + `见闻 n/6`；`J` 开关见闻册；6 个已收集后重进仍在。
- 落地 CG：靠近后山落地法阵出「落地 · 进后山秘境」，`E` 触发俯冲 0.8s → 白场 0.4s → CG（图片 `assets/pano/realm.jpg`，缺失时 SVG/渐变水墨山占位）→ 任意键/点击或 3s → `shijing.html?from=yujian`；`shijing.html` 回舆图链接仍为 `./scenes.html?scene=map`。
- 存档：只写 `lingxu.yujian.v1`：`{v:1, seen:{...}, cgShown:true, routes:[...], best:{...}}`；测试全程给 `lingxu.save.v1` 放假哨兵，所有操作（含落地进 shijing）后逐字节不变。
- 调试 API `window.__yujian`：`ready / state / fps / teleport(zone) / cast(skill) / spot(id) / landNow() / reset()`；另加验收辅助 `firstPerson / pause / journal / interact / setEnergy / look / sim`（`sim(秒,{keys})` 固定步长推进，便于无 GPU 环境确定性测试）；`state` 含位置/朝向/能量/CD/地形破坏数/破坏小件数/剩余可破坏件/见闻/cgShown/phase/loadMs/fps/lastImpact。
- 移动端：`≤760px` 关闭阴影与部分特效粒子；顶部按钮/技能栏网格自适应；支持触控拖动转头、点技能按钮、点 `E` 提示收集/落地。无虚拟摇杆（按 PLAN §11.4 不在 J-00；触屏无法前进飞行，键盘/蓝牙键盘可用）。

---

## 三、验收逐项（PLAN §7）

### 1) 语法 / 构建 / release-check
命令与结果：
```
$ for f in src/yujian/*.js; do node --check "$f" || exit 1; done
CHECK_OK
$ node scripts/build-yujian.mjs
✓ 云游构建完成：yujian.js(1.14 MB) · dist/yujian.js(642 KB) · dist/yujian.html(23 KB)
$ gzip -c dist/yujian.js | wc -c
180884            # gzip 177 KB（≤ 700KB 目标）
```
`node scripts/release-check.mjs`：
```
PASS yujian.html 存在
PASS yujian.js 存在 · 1168 KB
FAIL dist 首页缺失 · 先跑构建（vite build），本检查只读 dist
```
说明：本公开镜像 clone **基线就没有 `dist/` 与 `public/assets/`**；既有检查在基线即失败（我试构建 vite 后，剩余失败仅为镜像缺 `public/assets/scenes/gate-lite.webp` 与 clone 内 index 绝对路径导致的 stale 判断，均与 J-00 无关）。**J-00 新增的两项在此 clone 均 PASS**；完整 release-check 需在含 `public/assets` 的真实工作区构建后复验（标 **部分 BLOCKED：环境基线**）。

### 2) `/yujian.html` 1440×900 首屏 / FPS / console
- **console error 0、uncaught 0**：headless CDP 记录 `consoleErrors: []`，`Runtime.exceptionThrown` 0（只有 `GET /assets/pano/realm.jpg 404` 网络项，因镜像无 `assets/`，页面有 onerror 隐藏 + CSS/SVG 水墨占位）。
- **首屏 ≤2.5s / 60fps ≥50：BLOCKED（无 GPU 沙箱）**。本机 Chromium 只能走 SwiftShader/llvmpipe：JS 世界构建 `world.timings` 总耗时 ~1.13s（terrain 62ms / env 707ms / gate 849ms / sword 964ms / backhill 1082ms / grass 1089ms / batch 1129ms），但 `WebGLRenderer` 初始化 + 首帧着色器编译在软件渲染下 14–20s，稳态实测 `__yujian.fps` 约 0.1–2.4；无法代表真机 GPU，**未验证**。已做优化：静态合批（draw calls 1063→439，geometries 987→228，textures 45→22，triangles 185k）、阴影只保留 sun 1024 且按角色移动 2.5m 节流刷新、桌面 pixelRatio 上限 1.5、移动端关阴影、粒子/碎块对象池（900/96）、草 6200 实例。
- 真实 GPU 上请用 DevTools / `__yujian.fps` 复测；若需保底，可加 `?noshadow=1`（已支持）。

### 3) 截图（`docs/review/yujian/`）
| 文件 | 内容 |
|---|---|
| `01-gate.png` | 山门·云阶（牌坊/石阶/石灯/古松/远剑） |
| `02-sword.png` | 剑冢·万剑（42m 巨剑/法阵/剑碑/铁链） |
| `03-backhill.png` | 后山·三界门 + 心渊塔 + 瀑布 + 落地提示 |
| `04-fly.png` | 御剑飞行（速度 20，剑光拖尾/飘带） |
| `05-destroy.png` | 万剑归一后：大坑/裂谷、碎块、烟尘、焦痕、破 7 |
| `06-fenglei.png` | 风雷翅展开（sprint 速度 32.4、剑意 87.5） |
| `07-cg.png` | 落地 CG（标题/诗句/印章/进入提示；图缺时水墨山占位） |
| `08-mobile.png` | 390×844 移动端，E 收集提示 + 技能栏，无横向滚动 |

### 4) 五技能全部能放且能破坏（headless 实测输出摘要）
```
SKILL nine  {"destroyed":1,"broken":0,"impact":{"x":12.24,"z":13.8,"y":4.49,"r":2.6,"depth":1.2},"energy":100}
SKILL slash {"destroyed":7,"broken":7,"cd":1.1}
  chains/steles before: ["gate_stele_l","gate_stele_r","chain_0","chain_1","chain_2","chain_3","sword_stele_0..7","tower_chain_0","tower_chain_1","bh_stele_l","bh_stele_r"]
  broken now: ["chain_0","sword_stele_0","sword_stele_6"]     # 断链 + 断碑
SKILL rain  {"destroyed":12,"broken":8,"cd":4.73}               # 十二坑
SKILL seal  {"destroyed":1,"broken":6,"cd":5.93,"impact":{"r":11,"depth":3.5}}
SKILL allsword {"destroyed":4,"broken":7,"cd":9,"energy":7,
  "giants":[{"id":"giant_sword","alive":true,"hp":12,"cracked":false},
            {"id":"gate_心渊","alive":true,"cracked":true},
            {"id":"gate_剑狱","alive":true,"cracked":true},
            {"id":"gate_烬灯","alive":true,"cracked":true},
            {"id":"heart_tower","alive":true,"hp":0,"cracked":true}]}
```
（另测：飞到剑阵后斩空诀一次断 4 条链；`reset()` 可恢复地形/草/全部可破坏件。）

### 5) 落地 CG → shijing / 存档
- `landNow()` 后 `cgPhase:'show'`、`cgShown:true`、`#cg.show`；按任意键 → `location.href` 为 `shijing.html?from=yujian`（dist 实测同）；`shijing.html` 内回舆图链接 `./scenes.html?scene=map`。
- 预设 `lingxu.save.v1 = {"sentinel":"keep-me",...}`，经过见闻收集、技能破坏、落地 CG、进入 shijing、重载云游后，`lingxu.save.v1` **原样不变**；`lingxu.yujian.v1` 写入 `seen` 6 项、`cgShown:true`、`routes:["gate","sword","backhill"]`、`best`。

### 6) 见闻 6 点 / 见闻册 / 进度保留
```
SEEN {"count":6,"save":{"v":1,"seen":{"gate_arch":true,"gate_steps":true,"giant_sword":true,"sword_array":true,"three_gates":true,"heart_tower":true},"cgShown":false,"routes":["gate","sword","backhill"],"best":{"seen":6,"broken":0,"lastZone":"gate"}}}
```
真实按键 `E` 在牌坊旁收集成功（`seenCount 1`）；`J` 打开/关闭见闻册正常；重进页面 `seenCount`、`cgShown` 保留。

### 7) 回归 4 页
在本地 `dist`（临时构建，未入库）跑 1440×900：
```
/index.html      title/主界面加载，无 JS console error / uncaught
/scenes.html     正常加载，无 JS console error / uncaught
/shijing.html    正常加载（回舆图链接保留），无 JS console error / uncaught
/panorama.html   正常加载，无 JS console error / uncaught
/yujian.html (dist) ready，无 JS console error / uncaught
```
仅出现基线素材缺失的 404（镜像无 `public/assets/*` 图/视频/字体），无 JS 异常；四页标题/主界面文本正常。

### 8) 移动端 390×844
```
MOBILE {"innerW":390,"scrollW":390,"bodyScrollW":390,"skillBtns":5,
        "promptShow":true,"promptText":"E收集见闻 · 山门牌坊","seen":0,
        "links":["./scenes.html?scene=map","./index.html"]}
MOBILE ACTIONS {"yaw0":0,"yaw1":0.21,           # 触控拖动转向
                "afterSkill":{"destroyed":1},   # 点技能按钮施放
                "promptBefore":true,"seenAfter":1}  # 点 E 提示收集见闻
```
无横向滚动；能返回（回舆图/回标题按钮均在首屏顶栏第二行可见可点）。移动端无虚拟摇杆（按 §11.4，不在 J-00）。

---

## 四、已知限制 / 未完成

1. **性能与首屏（§7.2）BLOCKED**：无 GPU 环境无法验证 60fps≥50 与首屏 ≤2.5s；软件渲染下首帧 14–20s、fps<3。真实 GPU/中端机需 lead 复测；若仍偏重，优先可调项：关闭阴影（已有 `?noshadow=1`）、降低草实例数、减少点光（现 5 盏）、进一步拆/减少可破坏件材质桶。
2. **落地 CG 图片**：clone 无 `assets/pano/realm.jpg`，现以 CSS+SVG 三层水墨山作退路（`<img onerror>` 自动隐藏）；把图放到该路径即自动替换，无需改代码。网络面板会有一条 404（非 console error）。
3. **`C` 键歧义**：按 PLAN 内部冲突处理为 `C=降`、`V=第一人称`；如需严格保留 `C=第一人称`，只需改 `main.js` 两处 key 映射。
4. **移动端无触屏前进**：只做拖动转向/点技能/点 E 提示；飞行前进需外接键盘。若 J-00 要求纯触屏可飞，需追加虚拟摇杆/前进按钮（§11.4 建议 1.x）。
5. **巨构不整座塌**：按 PLAN 只震动+局部碎块+裂纹；`cracked` 后重复命中仍只震动/碎件，不隐藏。
6. **release-check 整脚本**：本 clone 缺 `public/assets` 与 `dist` 基线产物，无法全绿；yujian 两项已 PASS（见 §7.1）。完整通过需在完整仓库构建后复验。
7. 旧三区剑链会从剑冢横过后山上空（连续山图的一体化结果，截图 03 左上可见）；如觉得影响构图可缩短第四锚点。

---

## 五、§11 待拍板（不阻塞 J-00，原样承接）

1. 入口：验收后把「云游 · 御剑」放到标题页/更多菜单（推荐：标题页次要链接 + 更多菜单），还是只保留独立 URL？
2. 是否用云游替换主游戏 2D 舆图里点地标的全景（`pano`）？建议先并存，验收后再议。
3. 入场 CG 图：用户已恢复生图能力（12-16 23:31），图像由用户/团队侧负责；J-00 用 `assets/pano/realm.jpg` 占位（当前镜像无图，已做水墨退路），出图后替换。
4. 手诀/移动端摇杆：不在 J-00；若要，1.x 加。
5. 后山旧四图（`secret-realm`）/ `backhill` hub 是否 1.0 启用 —— 建议仅保留链接、不主推。
6. （本轮新增待确认）`C` 键冲突按 `C=降 / V=第一人称` 处理是否认可；若坚持 `C=第一人称`，降落可改 `Q/Ctrl`。

---

## 六、测试方式说明（可复现）

- 本地静态服务器：`node scripts/serve-root.mjs`（5191，根目录）；dist 回归用临时 `dist`（未入库）。
- 浏览器：系统 Chrome headless + CDP（脚本在仓库外 `/tmp`，不随交付）；无 GPU，仅软件 WebGL。
- 主要命令：`node scripts/build-yujian.mjs` 后打开 `http://127.0.0.1:5191/yujian.html`；或 `__yujian` API 逐项调用（`teleport('gate'|'sword'|'backhill')`、`cast(...)`、`spot(id)`、`landNow()`、`reset()`）。
- 截图 8 张均来自真实 headless 页面渲染（非合成/非静态拼图），技能/破坏截图用 `__yujian.pause(true)` + `sim(秒)` 定格同一运行时状态后抓取。
