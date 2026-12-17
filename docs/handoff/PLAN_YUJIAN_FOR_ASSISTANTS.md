# 云游（3D 御剑）外部助手实施包 · J-00

2026-12-16 23:40 · 给「别的 AI 助手」直接照做的方案。lead 已停止写代码；本文件是唯一执行口径；设计依据见同目录 `DESIGN_YUJIAN_YUNYOU.md`（v3）与 `PROPOSAL_YUJIAN_3D.md`。

> **状态（23:31 更新）**：用户已明确「先不要 lead 改代码，给方案让别的 AI 助手先做」→ lead 代码冻结在 `wip/yujian-draft`（参考草稿，见 `WIP_YUJIAN_NOTES.md`，不合并/不发布）。生图能力已恢复（用户 23:31）——入场 CG / 美术图由用户/团队侧出图，lead 不参与、不阻塞；`/yujian` 页面内先用 `assets/pano/realm.jpg` 占位即可。

## 0. 一句话

用**纯代码 three.js**（不用 Blender/GLB/外部模型）做灵墟的「外景层」：一张连续山图 + 三个可玩段（山门·云阶 → 剑冢·万剑 → 后山·三界门），能御剑飞、能放术法、**攻击能毁地形和建筑**、有水面草浪尾迹、风雷翅、落地 CG 进后山秘境；独立页面 `/yujian`，不改主游戏任何行为。

对标参考：《一剑山海》（B 站 Toy 单页，4.76MB 单文件、9 航线、10 技能、3D 破坏、手诀、多画风、B 站解锁）。**只对标它的外景/飞行/破坏/演出手感，不抄它的 IP、鲸城、手诀、B 站解锁**。实话：它「一天做完」= 一天出单页 demo；我们 J-00 一天出 slice demo，3–5 天产品化，2 周做全。

## 1. 红线（先看）

- **不碰主游戏**：`src/life.js`、`src/scenes.js`、`src/scenes.html`、`src/pano.js`、`index.html`、`src/main.js`、`src/data_*.js`、`src/save-keys.js`、`src/items.js` 一律不改（除 `src/save-keys.js` 加 `YUJIAN_SAVE_KEY` 一行，若需要；由 lead 批）。`publish.sh` 只加 yujian 的拷贝行。
- **独立页面**：`yujian.html` + `src/yujian/*` + `scripts/build-yujian.mjs`；入口暂不进标题页/更多菜单，验收后才加（避免「点进去 404」）。页面内自带「回舆图 → `./scenes.html?scene=map`」「回标题 → `./index.html`」。
- **不新增依赖**：只用仓库已有 `three@0.170.0`（`node_modules/three`）与 `esbuild`；音效用 **WebAudio 合成**（`src/yujian/fx.js` 的 `Sound`），不引入外部音频/图片/模型。
- **不写主存档**：云游进度只写 `lingxu.yujian.v1`（`/^lingxu\./` 前缀会被主存档备份逻辑忽略，安全）。见闻/破坏可另写 `lingxu.yujian.v1` 内；**不得**直接改 `lingxu.save.v1` 的寿元/道行/灵石。要发奖励 → 走 `lingxu.petal.reward.v1`（周上限 灵石 24/药 6/符 2 的既有协议，见 `src/petal/schema.js`、`src/scenes.js` 的 reward 结算）或干脆 J-00 不发经济奖励。
- **独立 `/yujian` 页面不动别的**：不替换 2D 舆图；不改后山五景；不删任何旧页面。
- **不推 main**：推 `deliver/J-00`（或 `deliver/J-00A`…）分支，lead 合并验收。若 push 403（token 无写权限）→ 见 §9。
- **只加不删**：不改现有 `docs/` 以外已交付文件的行为；新增文件独立。

## 2. 现有底子（都能直接复用）

仓库：`https://github.com/Hangee-AI/xiuxian-assist`（公开镜像，clone 后 `npm ci`；`src/shijing/`、`src/petal3d/`、`scripts/build-shijing.mjs` 都在里面）。
- `src/shijing/kit.js`：地形/石材/木/瓦/金/铁材质、`addRoof`、`addPlaque`、`addBanner`、`addStoneLamp`、`addLantern`、`addPine`、`addBroadTree`、`addRock`、`addStepFlight`、`addRailing`、`addSword`、`addChain`、`addGlowSprite`、`mergeGeoms`、`xf`、`put`。
- `src/shijing/props.js`：`addLion`、`addStele`（碑文/剑名/无字碑）。
- `src/shijing/fx.js`：`addSky`（天穹/日/云/星）、`addMountainRing`（远山剪影）、`addMist`、`addCloudSea`、`addMotes`、`addWater`、`addWaterfall`、`addPoint`、`addBaguaArray`。
- `src/shijing/backmount.js` 的 `waygate` 是「后山·三界门」的现成拼装（三界门楼/石阶/心渊塔/深潭/链/松/远山）；可参考或直接改写。
- `src/petal3d/`：**旧的 3D 风回原**（已下线，`petal3d.js` 1.58MB）：低模御剑侠 `hero.js`、飞行手感/相机、航线/区域、trail 尾迹、风场；`src/petal3d/assets.js` 里有可复用的天空/云/花海 shader 思路。**注意**：旧 3D 风回原用户评为「效果又不好」——只借工，不照搬观感。
- `scripts/build-shijing.mjs` 是 esbuild 单入口 → 根 `shijing.js`（未压缩，供 `shijing.html` 本地）+ `dist/shijing.js`（压缩）+ `dist/shijing.html` 的模板；`build-yujian.mjs` 照抄改。
- lead 的**半成品草稿**（可选参考，未构建、未实机验证）：镜像分支 `wip/yujian-draft` 的 `src/yujian/fx.js`（粒子/碎块池/震屏/闪电 + WebAudio 合成音效）、`hero.js`（低模剑修 + 5 飘带 + 风雷翅 + 拖尾）、`world.js`（山门/剑冢/后山三段 + 可变形地形 + 水面/草/云海草稿）。已知待修点见 `docs/handoff/WIP_YUJIAN_NOTES.md`。可从头写，也可基于草稿改。

## 3. 世界：一图三程（slice）

坐标：y 向上；米；山门在 z 南（+z），后山在三界门 z≈-38。
- **山门·云阶**（起点，spawn `(0, 地形+1.5, 48)`，朝 -z）：30 丈牌坊（`addRoof`/`addPlaque`「灵墟」/`addLion`/`addStoneLamp` 两列/`addStepFlight` 石阶）、古松、云海、远山环；视觉纵深 100m+。
- **剑冢·万剑**（中段，中心约 `(14, -, -12)`）：3 把巨剑（最大 42m 折剑，`addSword`）、剑阵石台（`addBaguaArray` 贴地）、百剑碑林（`addStele`）、四条粗铁链（`addChain`，可被斩断）、枯树；这是「巨构」主场。可破坏小件：剑碑/石灯/石栏杆/枯树/石狮。
- **后山·三界门**（终点，约 `(0, -, -38)`）：三界门楼（心渊/剑狱/烬灯 三匾）、石阶、深潭（水面）、心渊塔（约 24m 高三层塔 + 铁索 + 塔顶暖光，远景地标）、瀑布、巨松。靠近落点提示「E 落地 · 进后山秘境」。
- **地形**：一块 `320m × 200m` 高度场，`128 × 96` 格（2.5m 格距），自写 `terrain` 模块（位移/顶点色/草密度的采样与更新）。**三处地标+草地水面同在这块地形上**。
- **可破坏**：高度场可砸坑（半径/深度见 §4），顶点色焦痕（`uScorch`）；破坏以「本次拜访内存中的 delta」保存；离页/重开不持久（持久只记计数/见闻）。
- **水**：深潭（心渊塔前）+ 一条溪流/瀑布；水面用 shader（流动法线/菲涅尔/深浅色/泡沫边，参考 `addWater` 或自写）；剑/术法落水 → 波纹/水柱/白沫（J-00 至少：技能命中点触发扩散环 + 粒子）；人物/御剑掠水低空 → 拖尾水花（可选）。
- **草**：实例化草片（约 4000–8000 株），顶点着色器按 `uPlayer`（半径 2–4m）弯折；被砸/烧的格不生成或染焦。
- **天/雾**：复用 `addSky`（黄昏/青绿+暗金）或新写；云海/雾用 `addCloudSea`/`addMist`/FogExp2；远山 `addMountainRing` 三层；星点 `addMotes`。

## 4. 玩法与操作

- 相机：第三人称跟随（默认，距离 ~7m，轻微滞回）；`C` 切换第一人称视点（仅观景，不切打斗）；桌面键鼠为主，390 至少能拖动+点按钮。
- 移动：`W/S` 前进/减速，`A/D` 横移转向，鼠标拖动转头（指针锁定可选）；`Shift` 御剑冲刺（消耗「剑意/风雷」条，空中加速，风雷翅展开）；`Space` 升 / `C` 降；`E` 靠近光点/落点交互。
- 技能（左键/数字键；每个都有 CD、伤害、地形破坏半径/深度、建筑破坏）：
  | 技能 | 键 | CD | 形态 | 地形破坏 | 备注 |
  |---|---|---|---|---|---|
  | 九剑 | 1 / 左键 | 0 | 点/小范围剑气 | 小坑 r2–3m d1.2m | 连发、回剑意 |
  | 斩空诀·一线 | 2 / 右键 | 1.5s | 直线剑气 | 线性裂痕 r1.5m d1.5m | 可断链/断碑/切崖 |
  | 七十二剑·雨 | 3 | 6s | 12 道剑雨落点 | 12 个小坑 r4 d2 | 面伤、清小件 |
  | 翻天印 | 4 | 7s | 天降巨印 | 大坑 r11 d3.5 | 震屏、碎块多 |
  | 万剑归一 | 5（满剑意） | 10s | 巨剑下劈 | 巨坑/裂谷 r16 d5 | 演出向、劈塔/劈门 |
- 命中判定：近战范围球/射线；技能有飞行/延迟/落地时间（0.1–0.9s）；HUD 显示 CD 与剑意。
- 破坏：地形只改 1–4 块高度格（≤8k 顶点）；碎块 InstancedMesh 池 ≤64，1.2–2.6s 下落/旋转；烟尘/火星/冲击环/闪白；震屏；音效（`Sound` 合成）。建筑小件碎裂（石/木/碎片）；巨构只做受击震动+局部碎件+裂纹（不整座塌）。
- 见闻：6 个光点（山门牌坊/石阶云海/巨剑/剑阵/三界门/心渊塔）；靠近出现提示，`E` 收集 → 淡色卡片 + 音效 + 写入 `lingxu.yujian.v1`；`J` 打开「见闻册」。
- 风雷翅：`Shift` 冲刺 0.2s 展开/0.3s 收拢（energy wing + 电弧 + 粒子；`hero.js` 草稿里有）；落地收翅 + 气浪。
- 落地 CG：飞到后山落点（或点「入后山」光点）→ 0.8s 俯冲 → 白场/水墨 0.4s → 静帧 `assets/pano/realm.jpg`（或 `public/assets/scenes/` 新图，若后续有图）+ 题字「后山秘境 · 山坳」+ 一行文 + 印 + 环境声 → 任意键/3s 自动 → `location.href = './shijing.html?from=yujian'`（`shijing.html` 已支持从任意 `?from` 进入；回舆图会回 `scenes.html?scene=map`）。首访必出；`lingxu.yujian.v1` 记 `cgShown`。
- 存档：`lingxu.yujian.v1 = {v:1, seen:{...}, cgShown:true, routes:[...], best:{...}}`。不写主档。
- 入口/出口：`yujian.html` 左上「灵墟 | 云游」；右上「回舆图」「回标题」「重开一程」。不接标题/更多菜单（直到 lead 验收）。

## 5. 技术结构与构建

```
yujian.html               # 壳：canvas + HUD（标题/操作提示/CD/剑意/见闻/落点提示/回舆图/回标题/见闻册/落地CG遮罩）
src/yujian/main.js        # 入口：renderer/scene/camera/主循环/输入/相机/技能/破坏/见闻/落地CG/存档/调试 API window.__yujian
src/yujian/world.js       # 地形 + 三区地标 + 可破坏物清单 + 水面/草/天/雾/云海 + updateWorld
src/yujian/hero.js        # 低模剑修 + 飘带 + 风雷翅 + 拖尾 + update
src/yujian/fx.js          # 粒子/碎块池/冲击环/闪白/闪电 + WebAudio 合成音效（Sound）
scripts/build-yujian.mjs  # esbuild 入口 src/yujian/main.js → 根 yujian.js（未压缩）+ dist/yujian.js（压缩）+ dist/yujian.html（把 ./src/yujian/main.js 换 ./yujian.js）
```
- `three` 从 `node_modules/three` 打进 bundle（`import * as THREE from 'three'`）；包体目标：`yujian.js` ≤ 2.5MB（未压缩）/ gzip ≤ 700KB；首屏 ≤ 2.5s（1440×900 中端机 60fps；`renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))`、`antialias:true`、shadows「仅 sun 一张 1024」或关）。
- `scripts/publish.sh` 加：`node scripts/build-yujian.mjs` + `cp dist/yujian.html dist/yujian.js dist-share/` + 发布树 `cp` + 根 `yujian.html`（改为 `./yujian.js`）考虑；不改既有行。`release-check` 加 `yujian.html`/`yujian.js` 存在性。
- 调试 API（验收用）：`window.__yujian = { ready:true, state:{...}, teleport(zone), cast(skill), spot(id), landNow(), reset(), THREE benchmark? }`；CDP 可 `Runtime.evaluate` 调用；截图 1440×900 与 390×844；`docs/review/yujian/` 存 01–08 图。
- 本地测试：`node scripts/serve.mjs`（5291，dist）或 `node scripts/serve-root.mjs`（5191，根）后 `http://127.0.0.1:5291/yujian.html`（根服务用 `/yujian.html`）；CDP 库 `%TEMP%\lx-audit\lib.mjs` 或自写 `playwright`（仓库已有 `playwright` 在 devDeps? 查 `package.json`；没有就 CDP）。

## 6. 任务卡（可并行；按人拆）

- **J-00A 世界/地形/巨构**（`src/yujian/world.js`）：地形/三区/牌坊/巨剑/三界门/心渊塔/碑林/铁链/石灯/松/天空/云海/远山/草/水/可破坏清单；`window.__yujian.teleport(zone)` 能到三处。**验收**：三区在 1440×900 截图里：山门牌坊+石阶纵深感、剑冢巨剑+链+碑林、后山三界门+心渊塔+深潭；60fps 下 ≥50（中端机）；无 console error。
- **J-00B 人物/翅膀/特效/音效**（`src/yujian/hero.js`、`fx.js`）：低模剑修+飘带+风雷翅+拖尾；粒子/碎块/冲击环/闪白/闪电；`Sound` 合成音效（剑鸣/破空/轰击/落雷/水花/收翅/见闻/音效开）。**验收**：冲刺 0.25s 内可见风雷翅展开；技能命中出现碎块+烟尘+震屏；30 个碎块同时不卡。
- **J-00C 操控/技能/破坏/相机**（`src/yujian/main.js`）：键盘鼠标/触屏拖动、飞行手感、5 技能 + 破坏（地形坑/焦痕/小件碎/巨构震动）、见闻 6 光点、落地 CG、回舆图/回标题/重开、存档 `lingxu.yujian.v1`、`window.__yujian` 调试 API。**验收**：从头飞完三区 90–120s；五技能全部生效且可见破坏；落地 CG → `shijing.html`；回舆图 → `scenes.html?scene=map`；主档未被改写（对比 `lingxu.save.v1` 前后 sha）。
- **J-00D HUD/演出/见闻册**（`yujian.html` + CSS）：标题/操作条/剑意条/CD 圆点/见闻计数/落点提示「E」/见闻册/落地 CG 遮罩/水墨风转场/雨/雪可选。
- **J-00E 构建/发布/验收**（`scripts/build-yujian.mjs`、`publish.sh` 增行、CDP 测试脚本、`docs/review/yujian/*` 截图、`docs/handoff/REPORT_J-00.md`）：构建、本地验证、截图、报告、推 `deliver/J-00`（或各人 `deliver/J-00A` 等）。
- 单人版：按 A→B→C→D→E 顺序做，1 天出 slice demo。

## 7. 验收清单（lead 收到会逐条跑）

1. `node --check src/yujian/*.js`；`node scripts/build-yujian.mjs` 成功；`node scripts/release-check.mjs` 通过。
2. `/yujian.html` 1440×900：首屏 ≤ 2.5s；60fps 下 ≥ 50（截图/`__yujian.fps` 采样）；console error 0、uncaught 0。
3. 三区各一张截图（`docs/review/yujian/01-gate.png` 02-sword.png 03-backhill.png）；`04-fly.png`、`05-destroy.png`（坑/碎块/焦痕可见）、`06-fenglei.png`（风雷翅展开）、`07-cg.png`（落地 CG）、`08-mobile.png`（390×844 可操作，无横向滚动）。
4. 五技能全部能放且能破坏：斩空诀断链/断碑；翻天印大坑；万剑归一巨坑/裂谷；七十二剑多坑；九剑小坑。
5. 落地 CG → `shijing.html`（回舆图回 `scenes.html?scene=map`）；`lingxu.save.v1` 未被写（hash 不变）；`lingxu.yujian.v1` 写了见闻/落地。
6. 见闻 6 点可收集；`J` 见闻册可开关；重进页面进度保留。
7. 回归：`/`、`/scenes.html`、`/shijing.html`、`/panorama.html` 四页无 console error、标题/主游戏正常。
8. 移动端 390×844：能拖动转向、点技能按钮、`E` 收集（若 J-00 只做桌面，须在 REPORT 明说并在 390 上至少能看/能返回）。

## 8. 工期口径（对外别夸口）

- **1 天**：单页 `/yujian` slice demo（三区 + 飞行 + 5 技能 + 地表/小件破坏 + 水面/草 + 风雷翅 + 落地 CG → shijing + 见闻 6 + 回舆图）—— 对标参考「一天 demo」；质量按 J-00 验收线，不追求最终美术。
- **3–5 天**：产品化（性能/移动端/入场 CG 图/音效/文案/截图/回归/发布）。
- **2 周**：6 航线 + 渡劫台 + 风回原海崖 + 心渊塔/试炼接入 + 后山五景升级 + 多档/成就。
- **不做（J-00）**：手诀（MediaPipe）、B 站解锁、多人、手机摇杆、鲸城、新 BGM 采购、GLB 四图重做、新入口菜单。

## 9. 交付流程（含 403 兜底）

- 从 `main` 拉分支 `deliver/J-00`（单人）或 `deliver/J-00A`…；commit 信息 `feat(yujian): ...`；报告 `docs/handoff/REPORT_J-00.md`；推 mirror：`git push https://x-access-token:<TOKEN>@github.com/Hangee-AI/xiuxian-assist.git HEAD:deliver/J-00`。**不推 main**；lead 合并后推 main/发布。
- 若 push 403 / token 无写权限：① 换有 `Contents: Read and write` 的细粒度 token（repo 选 `Hangee-AI/xiuxian-assist`）重试；② 不行就 `git format-patch origin/main..HEAD --stdout > J-00.patch`（或 `git diff origin/main..HEAD > J-00.patch`）交给用户/lead 应用；③ REPORT 照写（列出文件/验收/截图）。
- 报告格式：改动文件、每项验收结果（命令+输出摘要）、截图路径、未完成/已知问题、需要 lead 决定的事。

## 10. 给 AI 助手的一句话（可直接粘贴）

> 读 `docs/handoff/PLAN_YUJIAN_FOR_ASSISTANTS.md` + `docs/handoff/WIP_YUJIAN_NOTES.md`（和可选参考分支 `wip/yujian-draft`），按 J-00 卡做「灵墟 · 云游」3D 御剑 slice：独立 `yujian.html`，不改主游戏；三区（山门·云阶 / 剑冢·万剑 / 后山·三界门+心渊塔）+ 飞行 + 5 技能 + 全地形可破坏 + 建筑小件碎 + 水面草浪 + 风雷翅 + 落地 CG 进 shijing + 见闻 6 + `lingxu.yujian.v1`；用仓库已有 three@0.170 + esbuild + `src/shijing/kit|props|fx`；先按 §7 验收、截图存 `docs/review/yujian/`、写 `REPORT_J-00.md`，推 `deliver/J-00`（不要推 main）。有歧义以 `PLAN_YUJIAN_FOR_ASSISTANTS.md` 为准；拿不准的先做，不扩范围。

## 11. 待用户拍板（不阻塞 J-00）

1. 入口：验收后把「云游 · 御剑」放到标题页/更多菜单（推荐：标题页次要链接 + 更多菜单），还是只保留独立 URL？
2. 是否用云游替换主游戏 2D 舆图里点地标的全景（`pano`）？建议先并存，验收后再议。
3. 入场 CG 图：**用户已恢复生图能力（12-16 23:31），图像由用户/团队侧负责，lead 不参与**；J-00 先用 `assets/pano/realm.jpg` 占位，出图后替换（提示词在 `docs/art/prompts/`）。
4. 手诀/移动端摇杆：不在 J-00；若要，1.x 加。
5. 后山旧四图 (`secret-realm`) / `backhill` hub 是否 1.0 启用 —— 建议仅保留链接、不主推。
