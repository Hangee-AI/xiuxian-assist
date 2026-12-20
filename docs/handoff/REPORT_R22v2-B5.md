# REPORT R22v2-B5 · 灵墟山大世界 + 后山联动（含 B6 出口契约）

> 日期：2026-12-20 · 卡：R-22 v2 B5（大世界）/ B6 联动部分（后山出口）
> 基线：`main` = `d5fd84d`；实际从 `origin/main` tip `0484be0`（d5fd84d + 2 个 docs 提交）拉出
> 分支：`deliver/R22v2-B5`（实现 commit 见分支 tip；未 force、未推 main / `lingxu/integration`、未改版本号）
> 结论：**PASS（B5 交付面）**；本机无硬件 GPU（SwiftShader），帧率/首帧按实测如实标注；入口/舆图/`sw.js`/发布脚本未动（归 B6 入口卡）。

## 1. 改了什么

| 文件 | 改动 |
|---|---|
| `src/yunjian/save.js`（新增） | 唯一新键 `lingxu.yunjian.v1`；旧键 `lingxu.yujian.v1` **只读迁移**：新键不存在且旧键存在时读旧一次→归一→写新键一次（旧键原样保留）；之后只认新键、不读旧键、不双写；新键损坏不回退旧键。含见闻 6、破坏计数、落地记录。 |
| `src/yunjian/terrain.js`（新增） | 灵墟山地形：约 1.2km×0.8km、高差 ≈240m、云海 y≈−20；四锚点坐标 / 南麓山门台地 / 剑冢台地 / 后山宽谷与深潭 / 渡劫台孤峰 240m。 |
| `src/yunjian/fx.js`（新增） | 程序贴图（月/云/光柱/剑纹/匾额/云海/柔雾/天空）与轻量粒子池；不引外部素材。 |
| `src/yunjian/farmount.js`（新增） | **共享远山规格**：`BACKHILL_ENV`（雾色 `0xc8c1aa` / FogExp2 `0.0038` / 林线 r130–230m h12–26m / 中崖 17/15/9.5/8m 与坐标 / 五条云海横雾 / 细瀑 17,6.8,−83）；`buildBackhillBackdrop` 按 backhill 同尺寸重建；`buildFarRing` 远山剪影环（合并为 3 个网格）。 |
| `src/yunjian/world.js`（新增） | 1.2km 地形网格（顶点色）、夜空球/圆月/星、云海、远山环、飞萤落花；后山附近雾色切到 `0xc8c1aa`、雾密度按世界尺度趋近 backhill。 |
| `src/yunjian/anchors.js`（新增，自 `petal3d/anchors.js` 迁入改造） | 四锚点巨构：**山门云阶**（60 级石阶 + 14m 牌坊 + 8 盏石灯 + 石狮 + 古松 + 云带/光柱）；**剑冢**（41m 折剑：断口残锋/锁链/剑纹 + 8 把 8–16m 巨剑 + 碑林 20 + 八卦石台 + 1280 口残剑阵 + 残旗）；**后山**（14m 三界门三匾 心渊/剑狱/烬灯 + 24m 心渊塔 + 深潭倒影/涟漪 + 9 盏烬灯阵 + 古树/灵芝 + 石阵无字碑 + 共用远山）；**渡劫台孤峰**（240m 平台 + 链柱 4 + 天梯 40 级 + 雷云/天光）；另有云海观景石。实例化/合并按材质与几何压缩 draw call。 |
| `src/yunjian/destruction.js`（新增，自 `petal3d/destruction.js` 迁入改造） | 四类可破坏物（树/石/木桩/残剑）：普通档 164 处（44/40/40/40）、`?q=low` 80 处；碎片 InstancedMesh 抛射 + 重力/回弹/旋转 + 浅坑环形缓冲；破坏计数写入新档 `destroyed`。 |
| `src/yunjian/skills.js`（新增，自 `petal3d/skills.js` 迁入改造） | 五技能：九剑 / 斩空诀 / 七十二剑 / 翻天印 / 万剑归一；键位沿用已验收 `Z X V B N`（另加 1–5 别名），触控按钮沿用 `data-skill` 五按钮；改世界坐标（原版沿用渲染空间原点偏移）。 |
| `src/yunjian/hero.js`（新增，自 `petal3d/hero.js` 迁入改造） | 程序建模御剑剑修，改世界坐标；移除随身点光，统一由场景半球光/月光/补光照明。 |
| `src/yunjian/main.js`（新增） | 御剑飞行（起飞/加速/转向/俯冲/升降/借风/风雷翅闪/落地，惯性+0.15s 转向平滑+FOV 70→88+第三人称跟随 6.6–9m+巨构碰撞推离+边界云海回卷）；五技能/破坏/见闻 6/见闻录/暂停/触控；后山落地盖层转场；只读迁移与持久化；`window.__yunjian` 调试/验收 API。 |
| `yunjian.html`（新增） | 1920×1080 与 390×844 响应式 HUD、五技能条、触控按钮（借风/升/降/闪/落风/见闻/录/停）、见闻录、暂停、落地盖层、启动页；1900/390 无溢出无叠压。 |
| `scripts/build-yunjian.mjs`（新增） | 产出根 `yunjian.js`、`dist/yunjian.js`、`dist/yunjian.html`；`package.json` 仅加 `build:yunjian` 脚本（版本号未动）。 |
| `scripts/test-yunjian.mjs`（新增） | 存档迁移单测（旧档只读一次/新档只写一次/不双写/刷新不回退/坏键只认新键/旧键改动忽略）+ 页面/联动契约静态检查；40 PASS / 0 FAIL。 |
| `backhill.html` / `src/backhill/main.js`（最小改动） | 新增 `#btn-yunjian`「回 · 大世界」、`#yj-transition` 盖层（460ms）；识别 `?from=yunjian`（`body.from-yunjian`、落风提示、显示出口；EMBED 时隐藏出口）；**未改后山环境/推门/存档代码**。 |
| `docs/review/r22v2/B5/**`（新增） | 证据册（截图/录屏/性能/双视口验收 JSON/门禁日志/复跑脚本）。 |
| `docs/handoff/REPORT_R22v2-B5.md`（新增） | 本报告。 |

旧文件保留不删：`src/petal3d/*`、`yujian.html`、`petal*`、`shijing*` 均未删除；新页不 import 旧 petal3d 代码（迁移为 `src/yunjian/*` 副本改造）。未改 `index.html` / `scenes.js` / `scenes.html` / `sw.js` / `scripts/publish.sh` / `scripts/release-check.mjs`。生成的 `yunjian.js`、`dist/` 及根目录其它构建产物不提交。

## 2. 新规格落点

1. **四锚点**：山门云阶（0,332）、剑冢 41m 折剑（0,30）、后山 14m 三界门 + 24m 心渊塔 + 深潭（0,−300）、渡劫台孤峰 240m（300,−460）；远山/林线/中崖/云海/细瀑见 `farmount.js`。世界可飞范围 x∈[−575,575]、z∈[−510,392]，越界云海回卷提示。
2. **御剑飞行**：自动巡航 28 m/s；W 推力至 ~44、S 收风至 ~9、Shift 借风至 ~66（FOV 70→88 实测 84.9）、空格升 / C 降、鼠标或触控拖动转视角（含平滑与轻度自动回平）、Q 风雷翅闪（0.4s 突进/无敌标记，CD 1.2s）；碰撞 10 处巨构柱体推离；地形/水面软垫。
3. **五技能**：`Z/1 九剑`、`X/2 斩空诀`、`V/3 七十二剑`、`B/4 翻天印`、`N/5 万剑归一`；触控五按钮沿用 J4 已验收一套（48×48 @390，冷却数字/冷却态）。
4. **破坏**：普通档 164 处（≥12）；命中走 `hitSphere/hitSegment/ram`；碎片池 240（低配 120）、浅坑 48（低配 24）；破坏计数写 `lingxu.yunjian.v1.destroyed`。
5. **见闻 6**：山门石阶 / 剑冢折剑 / 后山心渊塔 / 烬灯长明 / 渡劫台孤峰 / 云海；靠近按 E（或触控「见闻」）记入新档；J 见闻录 6 条与进度。
6. **存档只读迁移**：见 §1 `save.js`；单测 + 浏览器实测双证。
7. **落地联动**：后山锚点 150m 内且高度 <150m 可按 R/Enter（或触控「落风」）→ 盖层 480ms → `backhill.html?from=yunjian`；实测按钮/按键事件→导航请求 0.489s（桌面）/ 0.493s（390 触控事件），≤1.2s。非后山按 R 不跳转并提示距离。
8. **回大世界**：`backhill.html?from=yunjian` 显示「回 · 大世界」→ `yunjian.html?spawn=backhill`；实测事件→导航请求 0.683s（桌面）/ 0.685s（390 触控事件），≤1.2s。`yunjian.html?spawn=backhill`（或 `from=backhill`）自动起飞于后山锚点前。
9. **后山远景同一套**：`farmount.js` 的 `BACKHILL_ENV` 与 backhill 现值逐项对齐（尺寸/位置/雾色 `0xc8c1aa`）；大世界后山 110m 内雾色切到同色；待 B4 重做环境时可 `import { BACKHILL_ENV }` 作为单一真源。

### 与 B4 的 query / DOM 契约（冲突对齐）

- 入口契约：`backhill.html?from=yunjian`（B5 侧固定跳转此 URL）。B4 改 backhill 时保留 `FROM_QUERY === 'yunjian'` 判定与 `body.from-yunjian` 即可。
- 出口契约：保留 `#btn-yunjian`（「回 · 大世界」）、`#yj-transition` 盖层与 `goYunjian()` → `./yunjian.html?spawn=backhill`；`window.__backhill.fromYunjian()/query()/yunjianOut()` 供走查。
- B5 侧只加了上述局部 HTML/CSS/JS；未改后山地形/灯光/材质/推门/存档。若 B4 重写 `backhill.html` 或 `boot()`，请按上面三项保留（或在本报告基础上回填冲突处理）。

## 3. 证据（`docs/review/r22v2/B5/`）

| 证据 | 路径 |
|---|---|
| 1920×1080 三锚点实机图（必需） | `shots/1920/anchor-gate-1920x1080.png`、`anchor-swordtomb-1920x1080.png`、`anchor-backhill-1920x1080.png` |
| 1920×1080 附加实机图 | `anchor-trib-1920x1080.png`、`skill-seal-1920x1080.png`、`landing-transition-1920x1080.png` |
| 390×844 实机图 | `shots/390/anchor-{gate,swordtomb,backhill}-390x844.png`、`skill-seal-390x844.png` |
| 后山联动实机图（含「回 · 大世界」） | `shots/backhill-from-yunjian-960x540.png` |
| 30s 录屏 | `video/walkthrough-30s.mp4`（30.00s，960×540，180 个真实渲染帧按 6fps 采样、30fps 封装，2.2MB） |
| 录屏元数据 | `video/walkthrough-30s.json`（含 3 次技能施放、5 处破坏：树 2 / 残剑 3；阶段帧区间；真实渲染器） |
| 首帧 / 帧率实测 | `perf/first-frame-fps.json` |
| 双视口验收流水 | `flows/acceptance.json`（1920 与 390：飞行/五技能/破坏/见闻/存档/落地/返回/触控热区） |
| 截图状态 | `flows/shots.json` |
| 门禁日志 | `gates/node-check.log`、`validate-content.log`、`release-check.log`、`test-yunjian-b5.log`、`test-yujian.log`、`test-yujian-duel.log`、`test-sw-nav.log`、`test-save.log`、`build-yunjian.log` |
| 复跑脚本 | `tools/capture_b5.py`（`--only shots|perf|flow1920|flow390|video`） |

## 4. 实测数据

### 4.1 验收流水（`flows/acceptance.json`）

- **1920×1080**：起始页→起飞；W 28.02→36.55 m/s；Shift 60.46 m/s、boosting 1、FOV 84.95；升 +8.0m / 降 −6.69m；A 转向 yaw +0.785 / D −1.569；俯冲速度 32.84；收风 13.04；Q 闪避 dashT 0.35 / cd 1.15；拖动 dyaw −0.403 / dpitch −0.054。五技能真实按键各 `castDelta=1`（hits 2/2/2/3/4）；世界破坏物 164 处；本次技能破坏 5 处、总计数 12（含迁移旧档 broken 7），碎片 40、浅坑 5，新档 `destroyed` 同步；见闻 6/6 全部靠近并 E 记录（gate/sword/tower 由旧档迁移，lamps/trib/cloud 新记），见闻录 6 行 6 已见；迁移 `source=legacy`、旧键逐字节未动、新键写入；刷新（新上下文恢复落盘值）`source=new`、见闻 6、破坏 19、新旧键不变；改旧键后新键/见闻不变（只认新键）；落地 `requestMs=0.489s` → `backhill.html?from=yunjian`；后山 `fromYunjian=true`、`body=from-yunjian`、按钮 110×44；点「回 · 大世界」`requestMs=0.683s` → `yunjian.html?spawn=backhill`，自动 fly，位置 (0,26.2,−235.4)，trips 3。页面错误 `[]`（后山控制台 5 条 404 为仓库基线缺 gitignored 根 GLB 的降级加载，非本次改动）。
- **390×844**：13 个热区最小 48px，overlaps `[]`，所有按钮在视口内，`scroll=[390,844]`；触控升 +8.2m / 降 −6.52m / 借风 56.65 m/s boosting 1 / 闪 0.35·1.15 / 拖动 yaw +0.14；五技能按钮点按各成功（casts 1、hits 4、冷却 1.4/2.3/9.4/6.3/22.6）；触控见闻成功；摸到 4 处破坏；落地事件→请求 493ms、返回事件→请求 685ms（≤1.2s）；`screen.tap` 原始调用到请求 1.62s/1.39s 含 Playwright 移动端 CDP 注入延迟，非页面转场耗时；触控「回 · 大世界」→ `yunjian.html?spawn=backhill` 自动 fly。
- **迁移单测**：`test-yunjian.mjs` 40 PASS / 0 FAIL（含旧档读一次、只写新键一次、二次进入不读旧键不回退、坏新键不回退旧键、旧键改动忽略）。

### 4.2 首帧 / 帧率（`perf/first-frame-fps.json`，渲染器实测 SwiftShader）

实测渲染器：`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`，`software=true`，**无硬件 GPU**。

| 视口 | 墙钟 ready（3 次） | 页内首帧（3 次） | FCP | 无头 rAF 3s 采样 | gl.finish 单帧渲染 | drawCalls / triangles |
|---|---|---|---|---|---|---|
| 1920×1080 | 3859 / 3458 / 3393 ms | 3773 / 3378 / 3324 ms | 无 paint 条目（无头 SwiftShader） | 0.45 fps（2 帧/4.46s，最差 2.90s） | 2.4 ms | 315 / 141,442 |
| 390×844 | 2013 / 2054 / 1946 ms | 1947 / 1960 / 1876 ms | 276 ms | 1.96 fps（6 帧/3.07s，最差 1.03s） | 1.7 ms | 205 / 139,860 |
| 960×540 | 2191 / 2225 / 2165 ms | 2116 / 2150 / 2093 ms | 296 ms | 1.48 fps（5 帧/3.38s，最差 1.20s） | 2.4 ms | 315 / 141,442 |

- 说明：本机无硬件 GPU，**1920/390 墙钟首帧 1.9–3.9s 为 SwiftShader 软件光栅化数字**（非真机 GPU 表现）；无头 rAF 帧率受 Chromium 合成器节流，与 `gl.finish` 单帧 1.7–2.4ms 明显不一致；**真机 30/60fps 未测，标 BLOCKED（需真机 GPU 复测）**，不拿软件/页内数字冒充真机数据。
- 已做减负：`?q=low` 破坏容量减半；无阴影贴图、无后处理、无点光源（仅 hemisphere + 2 directional + ambient）；巨构按材质合并/实例化（drawCalls 589→315）；延迟加载 3D 包，启动页先出首帧。
- 包体：`yunjian.js` 1.02 MB（未压缩）/ `dist/yunjian.js` 599 KB（压缩）/ gzip 约 162 KB（≤2.5MB / gzip ≤700KB）。

## 5. 命令结果

```text
$ node --check src/yunjian/*.js scripts/build-yunjian.mjs scripts/test-yunjian.mjs src/backhill/main.js
NODE_CHECK_OK

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2（基线旧账）· 全绿

$ node scripts/test-yunjian.mjs
R22v2-B5 灵墟山存档/契约：PASS 40 · FAIL 0

$ node scripts/test-yujian.mjs
J-01 云游接入：PASS 39 · FAIL 0

$ node scripts/test-yujian-duel.mjs
W7-D2 云游斗法：PASS 63 · FAIL 0

$ node scripts/test-sw-nav.mjs
SW 导航回归：10 PASS / 0 FAIL

$ node scripts/test-save.mjs
15 PASS / 0 FAIL

$ node scripts/build-yunjian.mjs
✓ 灵墟山云游构建完成：yunjian.js(1.02 MB) · dist/yunjian.js(598 KB) · dist/yunjian.html

$ node scripts/release-check.mjs
60 PASS / 0 FAIL · 全部通过（退出码 0）
# 说明：干净 clone 无 dist；本地按既有链路 `npm run build:all` 生成 dist 后复跑（dist 与根构建产物未提交）。

$ python3 docs/review/r22v2/B5/tools/capture_b5.py --only <shots|perf|flow1920|flow390|video>
# 见 §3 证据文件；录制/截图/验收均在本机 SwiftShader 下实测。
```

## 6. 残留 / 未做 / 待 lead 定

1. **性能判定**：本机 SwiftShader，真机 GPU 的 FPS/首帧未测（BLOCKED）；1920 墙钟首帧 3.3–3.9s 未达 ≤3s（软件光栅化口径），建议真机复测。
2. **录屏形态**：无头 SwiftShader 下连续 60fps 采集会卡死；`walkthrough-30s.mp4` 为 180 个真实渲染帧按 6fps 采样、30fps 封装（30.0s），含御剑飞行、3 次技能（九剑/斩空诀/翻天印）、5 处破坏（树 2/残剑 3）与后山锚点；非连续真机录制。
3. **后山性能/资产**：`backhill.html` 现有环境在 SwiftShader 下单帧极慢且本 clone 缺根 `.glb`（404 降级），验收中用 rAF 暂停仅用于测量「回大世界」盖层契约；环境性能归 B4。后山截图见 `shots/backhill-from-yunjian-960x540.png`（正常 rAF）。
4. **e2e 计时**：桌面/移动转场以「按钮事件→导航请求」计为 0.489/0.683s 与 0.493/0.685s；Playwright 移动端 `touchscreen.tap` 自身注入延迟约 1s，已拆分写入 JSON。
5. **B6 入口卡未做（按红线）**：`index.html` 标题/舆图入口、`scenes.js`、`sw.js` 缓存清理、`publish.sh` / `release-check` 纳入 `yunjian.html` 与 `dist/yunjian.*` 仍待 B6 入口卡接入；当前 `yunjian.html` 以 `./yunjian.js` 入口，需 `node scripts/build-yunjian.mjs` 生成（发布链需补拷 `dist/yunjian.*`）。
6. **B4 联动契约**：后山环境未动；若 B4 重写 `backhill.html`/`boot()`，须保留 `?from=yunjian` 识别、`#btn-yunjian`、`#yj-transition`、`goYunjian()`；远山参数以 `src/yunjian/farmount.js` 的 `BACKHILL_ENV` 为准（若 B4 改了 backhill 远山参数，以 B4 为准并回填本模块）。
7. **云游旧键/旧页**：`lingxu.yujian.v1` 不再被写入/删除；`src/petal3d/*`、`yujian.html` 等旧文件保留，入口摘除归 B6。
8. 旧档见闻映射：旧 6 条（gate_arch/gate_steps/giant_sword/sword_array/three_gates/heart_tower）归并为新 3 条（gate/sword/tower）；旧 `landing.broken` 迁到新 `destroyed.total`（如旧档有值会显示为累计破坏数）。
