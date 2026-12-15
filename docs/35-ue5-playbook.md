# UE5 塔前广场：从零到「黑神话质感」操作清单

> 目标：用你的 RTX 5060 在本机做出「塔前废墟广场」的第一人称可走场景，画面到 3A 级别。
> 预计：安装 1 小时，搭场景 3–4 小时，调光 1 小时。全程照点就行。
>
> 一句话原则：**质感 90% 来自 Megascans 扫描资产 + HDRI 天光，不来自你自己的模型。**
> AI 生成的 glb（塔、断柱、佛龛墙）只当"地标/叙事道具"，主力表面（地面、墙、石头）全部用扫描件。

---

## 第 0 步：装引擎（约 1 小时，绝大多数时间在下载）

- [ ] 装 **Epic Games Launcher**：https://store.epicgames.com/download
- [ ] 登录后进 **Unreal Engine** 标签 → 安装 **UE 5.5**（默认路径即可，占 ~35 GB）
- [ ] 装的时候勾选 **Starter Content**（模板素材，后面有用）

**第一步就设置显卡**（不做会掉到核显，画面卡成幻灯片）：

- [ ] Windows 设置 → 系统 → 显示 → 图形 → 添加 `UnrealEditor.exe`（在 `C:\Program Files\Epic Games\UE_5.5\Engine\Binaries\Win64\`）→ 设为**高性能**
- [ ] 同样方式添加 `C:\Program Files\Epic Games\UE_5.5\Engine\Binaries\Win64\UnrealEditor-Cmd.exe`

---

## 第 1 步：建项目（5 分钟）

- [ ] 打开 UE → **Games → First Person** 模板
- [ ] 项目设置：
  - **项目名**：`LingxuPlaza`
  - **位置**：`D:\UE\`（别放 C 盘，工程会长到十几 GB）
  - **Blendable** 不用管
  - 点 **Create**
- [ ] 进去后先做两件事：
  - 右上角 **Settings → Engine Scalability Settings → Cinematic**（先拉满看效果）
  - **Settings → Preview Rendering Level → 别动**（默认 SM6 就行）

**验证 Lumen 开了没有**：

- [ ] 顶部菜单 **Edit → Project Settings → 搜 `Lumen`** → 确认 `Dynamic Global Illumination Method = Lumen`、`Reflection Method = Lumen`
- [ ] 同样搜 `Shadow Map Method` → 选 `Virtual Shadow Maps`

---

## 第 2 步：拉 Megascans（30 分钟，这是画面质感的来源）

- [ ] 菜单 **Window → Quixel Bridge**（第一次会让你登录，用同一个 Epic 账号）
- [ ] 在 Bridge 里搜下面这些词，**全部下载 3D 资产（不是 2D）**：

| 搜什么 | 拿什么 | 用途 |
|---|---|---|
| `ruins` | 3–4 个断柱/废墟组件 | 广场围一圈 |
| `ancient temple` / `asian temple` | 1 组柱 + 门楣 | 入口牌坊 |
| `stone floor` / `cobblestone` | 1 张 4K 地面材质 | 广场地面 |
| `cliff` / `rock` | 2–3 个巨石 | 远景 + 前景遮挡 |
| `mossy rock` | 2 个 | 地面点缀 |
| `stone wall` | 1 张墙材质 | 环墙 |
| `statue` / `buddha` | 1–2 个残像 | 祭坛 |
| `skull` / `bones` | 1 个 | 叙事道具 |

- [ ] 下载完点 **Add**，资产会自动进 Content 目录（`/Game/Megascans/...`）
- [ ] 如果 Bridge 打不开：**Window → Fab**（5.5 里 Megascans 正在迁到 Fab，两个都能用）

> 免费的 Megascans 是扫描的真实石头，带完整的 法线/粗糙度/AO/置换 —— 这就是「不塑料」的根本。

---

## 第 3 步：搭广场（1.5 小时）

**3.1 地面**

- [ ] 在 Content 里找到下载的石板材质 → 拖到场景地面（First Person 模板自带一块地板）
- [ ] 选中地面 Actor → 右侧 Detail 面板 → **Landscape / Static Mesh** 的 `Scale` 设成 `X=100, Y=100, Z=1`（做一个 100m × 100m 的广场）
- [ ] 材质细节：把材质的 `Texture Scale` 调到让一块石板 ≈ 2 米

**3.2 环墙（用断柱 + 墙块围一圈）**

- [ ] 从左到右拖 `ruins` 的断柱，**Alt + 拖动**是复制，围着广场摆一圈（间隔 6–8 米）
- [ ] 每根都按 **R + 拖动** 随机换个高度、**E + 拖动** 随机转个角度
- [ ] 相邻柱子之间拖墙块（`stone wall` 的 3D 组件），形成围合，**入口留 12 米缺口**

**3.3 塔（用你自己的 glb）**

- [ ] 菜单 **File → Import into Level**，选 `lingxu\public\assets\tower-low.glb`
- [ ] 导入选项全默认，Import
- [ ] 塔会出现在原点。选中它 → 右侧 Detail：
  - `Scale` 设为 **1.52**（我们模型 25m → 38m）
  - `Location Z` 抬到 0
  - **位置** 放到广场北侧 `X=0, Y=-1500`（UE 单位是厘米）
- [ ] 塔底加一圈石台：拖一个圆柱 Static Mesh，`Scale = 3,3,0.3`

**3.4 填细节（决定「真实感」的一步）**

- [ ] 碎石：`rock` 资产拖 20–30 个，**全部随机大小 + 随机旋转**，紧贴地面
- [ ] 苔藓：`mossy rock` 拖 10 个
- [ ] 祭坛：广场中心放 2 个倒地的柱子 + 一个残像，形成"祭坛"构图
- [ ] **不要对称，不要等距** —— 真实废墟是乱的，规则排列必假

---

## 第 4 步：打光（40 分钟，决定 80% 观感）

**4.1 月光（主光）**

- [ ] 左侧 **Place Actors** 面板 → Lights → 拖 **Directional Light** 进场景
- [ ] 选中它 → Detail：
  - `Intensity` = **5**
  - `Light Color` = 冷蓝 `RGB(0.62, 0.78, 1.0)`
  - `Rotation` = `Pitch -35, Yaw 145, Roll 0`（从右后方斜射，塔檐出银边）
  - 勾 **Cast Volumetric Shadow**（雾里出光柱的关键）

**4.2 天光（环境光）**

- [ ] Lights → 拖 **Sky Light** 进场景
- [ ] `Source Type` = **SLS Captured Scene**，勾 `Real Time Capture`
- [ ] `Intensity` = 1.0
- [ ] 想要更快出效果：`Source Type` 换成 **SLS Specified Cubemap**，然后从 Bridge 里下 1 张 **夜景 HDRI**（搜 `night sky`），指给 `Cubemap`

**4.3 雾（这是 3A 味的一半）**

- [ ] Lights → 拖 **Exponential Height Fog** 进场景
- [ ] Detail 里：
  - `Fog Density` = 0.02
  - `Fog Height Falloff` = 0.25
  - **勾 `Volumetric Fog`**（不勾就是灰蒙蒙一片，勾了才是流动的雾）
  - `Volumetric Fog → Scattering Distribution` = 0.7
  - `Volumetric Fog → Albedo` = 颜色调成淡青灰

**4.4 暖光（对比）**

- [ ] 在入口/祭坛附近放 **2–3 个 Point Light**，`Intensity 800`、色温 `2800K`（暖橙）
- [ ] 各加一个小的 `Sphere Reflection Capture`（让暖光在石头上有反射）

**光比原则**：冷月（大面积）+ 暖点光（小面积）＝ 画面立刻「电影感」。全冷或全暖都会平。

---

## 第 5 步：后处理（20 分钟）

- [ ] Place Actors → Visual Effects → 拖 **Post Process Volume** 进场景
- [ ] Detail 面板勾 **Infinite Extent (Unbound)**
- [ ] 参数：

| 分组 | 参数 | 值 |
|---|---|---|
| Lens | Focal Length | 35mm |
| | Aperture (F-stop) | 2.8 |
| | Depth of Field | 勾上，Focal Distance 600 |
| Color Grading | Global Saturation | 0.88 |
| | Shadows → Gain | 稍偏蓝 |
| | Highlights → Gain | 稍偏暖 |
| Exposure | Metering Mode | Manual |
| | Exposure Compensation | 0.3 |
| Bloom | Intensity | 0.6 |
| | Threshold | 0.9 |
| Film | Film Grain Intensity | 0.15 |
| | Vignette Intensity | 0.35 |
| Lens Flares | Intensity | 0.3 |

---

## 第 6 步：相机 / 走动（10 分钟）

- [ ] 模板自带 FirstPersonCharacter，直接 **Play**
- [ ] 如果觉得太亮/太暗：改 Post Process 的 Exposure Compensation
- [ ] 想录视频：菜单 **Window → Cinematic → Level Sequence**，加一个 Cine Camera，摆 3–4 个机位 → **Render Movie**

---

## 第 7 步：出成果（视频 / 截图）

- [ ] 路径一（推荐给比赛用）：**Render Movie** 出 1080p 视频（Sequence 里设 1920×1080、30fps、15 秒），当 Demo 视频的"环境展示"段
- [ ] 路径二：**File → Package Project → Windows**，出一个 exe 让评委本地跑（35 分钟打包，体积 3–5 GB）
- [ ] 路径三：网页版 —— **不推荐**，UE 打包 WebGL 需要改引擎源码，两天起步，效果还掉一半

---

## 时间预算与止损线

| 阶段 | 时间 | 止损判断 |
|---|---|---|
| 装引擎 + 显卡设置 | 1 h | 装完能进 First Person 模板走路，就算过 |
| Bridge 下资产 | 30 min | 至少下到 1 组断柱 + 1 张地面材质 |
| 搭场景 | 1.5 h | 能绕场走一圈，不穿模，就算过 |
| 打光 | 40 min | 截图里塔有边缘光、地面有雾有光柱，就算过 |
| 后处理 | 20 min | 画面「不像游戏引擎默认」，就算过 |

**如果 3 小时后画面还不如网页版**，说明资产选得不对（地面没用扫描材质），回去换材质，不要继续调光。

---

## 我会配合你的

- 我这边保留：网页版 2D 主线（舆图 / 斗法 / 剧情）不动
- UE5 出的视频 → 作为 Demo 视频的「环境展示」段落剪辑进去
- 你随时把 UE5 截图发我，我按截图告诉你下一步调哪个参数
