# 后山秘境 · 发售级制作手册（给接手的 AI）

> 这份文档是"该怎么做"的规范，不是当前完成度报告。
> 接手的 AI 每次动手前先读它，按这里的边界和顺序推进，不要凭印象改。

---

## 0. 一句话目标

把**后山 hub 串联的多张秘境地图**做成可发售的探索体验：
统一引擎、统一画质、每张图主题鲜明、地图之间靠灵龛传送串联，有收集、有 Boss、有闭环。

**不是**把某一张图堆到极致，也不是把所有页面都塞进秘境。

---

## 1. 范围边界（最容易做错的地方）

### 1.1 属于后山秘境的地图

| 地图 id | 名称 | 入口 | 状态 |
|---|---|---|---|
| `wuling` | 雾林 · 石灯道 | 后山 `grove` 门 → `secret-realm.html?map=wuling` | 已有，主样板 |
| `yaogu` | 药谷 · 瘴林湿地 | 灵龛传送 / 地图门 | 已有配置，待精修 |
| `jianzhong` | 剑冢 · 白骨剑崖 | 后山 `dungeon` 门 → `secret-realm.html?map=jianzhong` | 已有配置，待精修 |
| `leize` | 雷泽 · 断雷道 | 灵龛传送 / `?map=leize` | 已注册，待精修 |

这四张是**同一个 Three.js 引擎 `src/secret-realm/` 下的不同地图模块**，共享 `core.js` 的渲染、地形、角色、后处理、存档。

### 1.2 明确不属于后山秘境（不要接进来）

- **剑狱 `dungeon.html`**：这是独立的 2D 游戏，不是秘境地图。
  - 后山里的 `dungeon` 门现在指向的是 `secret-realm.html?map=jianzhong`（剑冢），**不是** `dungeon.html`。
  - 任何人把它改回 `dungeon.html` 都是错误。
- **风回原 `petal3d.html`**：是另外的游戏，用于解压和探索机缘，**不属于秘境**，不要为它做秘境化改造。
  - 后山里曾经的 `petal` 门是历史错误，已移除；不要再接回来。
- **`scenes.html` / 仙途**：场景浏览性质，不是秘境关卡。后山 hub 可以保留这个入口供看场景/找线索，但**不要**给它做灵龛、Boss、剑意等秘境机制。

### 1.3 已经接入但独立的秘境

- `abyss.html` 心渊：试炼塔，独立页面，靠 hub 门进入。
- `jindeng.html` 烬灯：夜叩山门，独立页面，靠 hub 门进入。

这两个可以保留独立页面，但**新地图优先级应放在 `secret-realm` 引擎内新增地图模块**，不要继续造独立页面。

---

## 2. 当前架构（别推翻，按这个扩）

```
backhill.html / src/backhill/main.js      后山 hub（清晨山雾）
  ├─ grove 门    → secret-realm.html?map=wuling
  ├─ dungeon 门  → secret-realm.html?map=jianzhong   ← 剑冢，不是剑狱 2D
  ├─ abyss 门    → abyss.html
  ├─ court 门    → jindeng.html
  └─ scenes 门   → scenes.html                       ← 场景浏览性质，不算秘境关

secret-realm.html / src/secret-realm/
  ├─ core.js      共享引擎：渲染/后处理/地形/角色/敌人/灵龛/存档/工具
  ├─ main.js      总控：MAPS 表、enterMap、跨图传送、存档、UI、输入
  ├─ bridge.js    与主游戏（灵墟）的道具/意图桥接
  └─ maps/
      ├─ wuling.js     雾林
      ├─ yaogu.js      药谷
      ├─ jianzhong.js  剑冢
      └─ leize.js      雷泽
```

### 2.1 新增一张秘境地图的标准做法

1. 在 `src/secret-realm/maps/` 新建 `<id>.js`，导出一个地图模块。
2. 模块必须提供（参照 `yaogu.js`）：
   - `name`：地图中文名（用于传送列表）
   - `env`：环境配置（天空/雾/光照/色调）
   - `groundHeight(x, z)`：地形高度函数
   - `loadAssets()`：用 `loadGLTF` 加载资产（单个失败不能拖垮全场）
   - `build()`：用 `core.js` 的 `buildTerrain / makeLantern / registerShrine / createEnemy / scatterRocks / addInteractable` 等搭场景
   - 灵龛 id 必须带地图前缀（如 `yaogu-entry`），避免跨图存档冲突
3. 在 `main.js` 里：
   - `import` 新模块
   - 加进 `MAPS` 和 `MAP_ORDER`
4. 在灵龛传送列表里自动出现（已由 `refreshTravelList` 遍历 `MAP_ORDER` 实现）。
5. 如果要从后山直接进这张图：在 `src/backhill/main.js` 的 `PORTALS` 加一项，`url` 用 `./secret-realm.html?from=backhill&embed=1&map=<id>`；需要门实体时用 `buildExtraGate`。

**禁止**：为新秘境再开一个独立 HTML/JS 页面。统一进 `secret-realm` 引擎。

---

## 3. 发售级画质基线（统一，不要各图各写）

所有 `secret-realm` 地图共用 `core.js` 的后处理链，接手 AI 只调参数，不要另起炉灶。

### 3.1 必保留的渲染链

- ACES Filmic Tone Mapping，统一曝光（建议 0.95~1.05，按地图 env 微调）
- Bloom：低强度，只让灵龛/法阵/眼睛发光，不要满屏糊
- Bokeh/DOF：光圈 ≤ 0.001，最大模糊 ≤ 0.005（雾林已按此修过）
- 轻颗粒 + 轻暗角（vignette ≤ 0.35）
- 接触阴影：用 `makeContactShadows`，不要每个角色塞假圆片
- 高度雾 + 远景山体分层

### 3.2 三档质量预设（已有 `applyTier`，按它扩展）

- `low`：无 DOF、低 shadow map、粒子减半
- `medium`：DOF 弱、shadow 1024
- `high`：DOF 标准、shadow 2048、体积雾层数增加

URL 参数 `?q=low` 必须仍然有效。

### 3.3 环境主题必须差异化

四张 `secret-realm` 地图加上心渊试炼塔，不能看起来像一个地方换皮：

| 地图 | 光线 | 雾 | 主色 | 地貌 |
|---|---|---|---|---|
| 雾林 | 白天日光 | 淡蓝远雾 | 草绿 + 暖灰石 | 山道、灵龛、石灯、远塔 |
| 药谷 | 散射天光 | 低洼瘴气（局部浓雾） | 湿绿 + 毒紫 | 水洼、断木、药草、瘴气 |
| 剑冢 | 冷月光 / 黄昏 | 冷灰薄雾 | 灰白 + 剑锋蓝 | 剑碑、断剑、崖壁、剑意 |
| 雷泽 | 阴云雷光 | 雨幕 + 浅水雾 | 冷青 + 电紫 | 雨幕、浅水、断雷道、雷祠 |
| 心渊 | 无自然光 | 深渊黑雾 | 暗紫 + 灵火橙 | 试炼塔、层间门 |

**禁止**：把所有地图都调成"白天蓝天白云"。雾林是白天，是因为它是后山第一程；其他图必须有自己的光。

---

## 4. 地图设计标准（发售级的最低要求）

每张秘境地图至少要有：

1. **清晰的一条主路**：从入口到 Boss/终点，踏石或灯列引导。
2. **至少一条岔路**：通向可选精英/灵草/剑意/支线灵龛。
3. **3~4 个灵龛**：其中入口 1 个、中段 1 个、Boss 前 1 个、岔路奖励 1 个。
4. **一个 Boss 或终点机关**：击败后掉落可带走的道具/剑意，并解锁回程门。
5. **跨图传送**：点亮过的灵龛自动进入传送列表，玩家可以回到任意已点亮的灵龛。
6. **目标提示**：`objectiveTarget()` 给出"下一站在哪"的短句 + 世界坐标箭头。
7. **存档**：灵龛点亮、敌人击杀、灵草采集、剑意收取、捷径状态，按地图 id 分开存。

### 4.1 已具备的机制（不要重复造）

- `enterMap(id, {shrine})` 切换地图，带淡入淡出
- `applyMapSave(mapId)` 恢复灵龛/敌人/采集物
- `refreshTravelList()` 跨图灵龛传送
- `killEnemy / takeHerb / takeIntent / useShortcut / goGate`
- `objectiveTarget()` 目标引导
- 三段连击、命中停顿、飘字、Boss 二阶段（在 `main.js`）

### 4.2 仍然缺失、优先补的

按优先级：

1. **结局闭环**：Boss 击败 → 掉落物 → 回程门/传送解锁 → 结算面板。
2. **垂直探索**：现在是平地 + 碰撞圆柱；要加高低差平台、跳跃可达的岔路。
3. **机关/门锁**：用收集品开门，让岔路有意义。
4. **音频**：环境音分层、战斗音效、Boss 音乐。
5. **角色动画**：现在是静态模型 + 程序化摆动，发售级必须是真骨骼动画。

---

## 5. 资产与风格规范

- 统一用 PBR 材质，金属度/粗糙度按 Megascans 资产原值，不要乱改。
- 角色、敌人、遗迹的**比例要一致**：灵龛高约 1.8m，石灯约 2.4m，成人约 1.78m。
- 单网格资产用 `InstancedMesh` 散布，不要 clone 整个 glTF scene（会爆 draw call 并卡在 `renderer.compile`）。
- 草/植被资产要过滤掉名字含 `Billboard` 的 LOD，否则会出现绿色竖条。
- 单个资产加载失败用 `.catch(() => null)` 兜底，不能拖垮整张图。
- 程序化占位物（方块祭坛、低模球）逐步替换成一致风格的遗迹资产。

---

## 6. 构建与验收流程（每次改动后必做）

```powershell
$p='C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu'
$node='C:\Users\18007\AppData\Local\node-portable\node.exe'
& $node "$p\scripts\build-secret-realm.mjs"
& $node "$p\scripts\build-backhill.mjs"
```

实机验收用 `scripts/probe.mjs`，必须检查：

- 无 console 错误、无 uncaught
- 地图能进入（`window.__realm.ready === true`）
- 主路和岔路都能走通
- 灵龛能点亮、存档、跨图传送
- Boss 二阶段和击杀正常
- 小地图/区域提示正确
- 低画质 `?q=low` 不报错

验收脚本模板在 `C:\Users\18007\CodeBuddy\20261128200810\`：`test-realm-final.js`、`test-realm-map.js`、`pose-enter-realm.js`。

---

## 7. 当前需要立刻修的历史错误

1. **后山 `petal` 门已移除**：风回原不是秘境，不应在后山 hub 里。
   - `src/backhill/main.js` 中已无 `buildExtraGate('petal', ...)` 和 `PORTALS.petal`。
   - 保留 `petal3d.html` 本身，它是独立游戏；不要重新接回 hub。
2. **确认 `dungeon` 门指向剑冢**：必须是 `secret-realm.html?map=jianzhong`，不能指回 2D `dungeon.html`。当前已正确，别改回去。
3. **清理 HTML 注入的返回脚本**：`petal3d.html` 里为后山注入的 Escape 返回代码可以随门一起移除；`dungeon.html` / `scenes.html` 同理（如果不再从 hub 进入）。

---

## 8. 接手 AI 的工作顺序（照这个做）

1. **先修边界**：完成第 7 节的历史错误清理。
2. **统一画质**：把 `core.js` 的后处理/质量档位作为唯一基线，逐图对齐。
3. **补闭环**：给 `jianzhong` 先做 Boss → 剑意 → 回程门 → 结算；它是离闭环最近的图。
4. **精修药谷**：瘴气、水洼、灵草错位，做出和雾林完全不同的体感。
5. **垂直探索**：选一张图加多层平台，验证跳跃/碰撞/存档在高度差下正确。
6. **音频**：先加环境音 + 攻击/受击/Boss 三种音效。
7. **角色动画**：最后换真骨骼动画，因为会动到所有地图的角色调用。

**每做一步都跑第 6 节验收，不要一次改太多。**

---

## 9. 禁止事项（血泪教训）

- 不要把 `petal3d.html` 接进秘境传送。
- 不要把 `dungeon.html` 当秘境地图；剑狱是 2D 独立游戏。
- 不要为每张新秘境新建独立 HTML/JS 页面。
- 不要用 `clone(true)` 逐个 clone glTF scene 做植被散布。
- 不要把所有地图调成同一个白天色调。
- 不要关掉 DOF 后完全不补偿清晰度（光圈 0.0019 会糊掉真实资产）。
- 不要在 `backhill/main.js` 里使用不存在的 `updaters` 数组；用 `glowNodes` 或 `addUpdater`。
- 不要用 `Get-Content` 默认编码读写中文 HTML（Windows 会破坏 UTF-8）。

---

## 10. 验收清单（发售级门槛）

一张地图只有全部满足才算"可发售"：

- [ ] 独立主题（光/雾/色/地貌与已有图明显不同）
- [ ] 3~4 灵龛 + 主路 + 岔路 + Boss/终点
- [ ] 跨图传送可用，存档按地图 id 隔离
- [ ] 目标提示正确
- [ ] 画质通过统一基线（ACES/Bloom/DOF/接触阴影/三档质量）
- [ ] 无 console 错误，无穿帮巨型植被，无 Billboard 竖条
- [ ] 低画质模式可运行
- [ ] 击败 Boss 后有可带走的奖励与闭环反馈
- [ ] 有环境音与至少三种战斗音效
- [ ] 角色有真实骨骼动画

当前状态：前 5 项部分达成，后 5 项未达成。按第 8 节顺序推进。
