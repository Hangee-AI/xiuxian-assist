# REPORT R-23 B5 · 大世界环境渲染（B 轨）

- 分支：`deliver/R23-B5`（工作分支；未 force、未推 `main` / `lingxu/integration`、未部署）
- 日期：2026-12-21
- 范围：R-23 §2 B 轨 B5 的 3D 环境部分——大世界天空/光照、海面/水面、远山与巨构、雾与体积感、三档分档、性能与验收证据。
- 结论：**PASS（环境交付面）**；本机无硬件 GPU（SwiftShader），真机 GPU 帧率/首帧 **BLOCKED**，已如实标注，不外推。

## 0. 热文件标注（报告顶部）

**是，本卡碰了热文件。** 改动段如下（只改 `src/yunjian/**`，未碰 `src/backhill/**`、`yunjian.html`、路由、版本号、存档 key）：

| 文件 | 改动段 | 改了什么 |
|---|---|---|
| `src/yunjian/env.js`（新增，L1–124） | 全文件 | 三档 `high/mid/low` 参数表、`resolveQuality()`、天空/海面/雾统一色温 `ENV_PALETTE`（暗青 `0x0a1c20` + 冷月 + 暖灯） |
| `src/yunjian/world.js` | 全文件重写环境段（L1–937） | 天穹 shader、月/星/高空云、海面 shader + 平面倒影 RT、三层远山与 `farMega` 挂载、低空/山谷雾带、光柱、锚点远距信标与暖灯火点、飞萤落花；保留 `World` 对外构造/`update` 接口 |
| `src/yunjian/farmount.js` | `buildFarRing`（L251–315）、新增 `buildFarMega`（L317–469） | `BACKHILL_ENV` **未改任何值**；`buildFarRing` 改为远/中/近三层合并剪影；新增 `buildFarMega` 读取 `BACKHILL_ENV.farMega` 形状/体量并在大世界尺度放到北面远地平线 |
| `src/yunjian/main.js` | 档位解析（L14–27）、渲染器/场景装配（L199–212）、边界回卷（L875–885）、小地图范围（L943–948）、`renderOnce` 倒影钩子（L1053–1057）、debug API（L1128–1145、L1164、L1217） | `?q=high|mid|low` 三档（默认 high）；海面倒影渲染钩子；暴露 `quality()/perf()/qualityPreset()`；边界外扩到海面 |
| `src/yunjian/terrain.js` | `WORLD`（L14–22） | 可飞边界由 `±575/392/−510` 扩到 `x±680, z−570..520`，让外缘海面可贴海飞；岛心/锚点/地形函数/存档不变 |

**未改**：`src/backhill/**`（只读）、`src/yunjian/farmount.js` 的 `BACKHILL_ENV` 数值、`yunjian.html`、`src/yunjian/save.js`、`src/yunjian/anchors.js`、`src/yunjian/destruction.js`、`src/yunjian/skills.js`、`src/yunjian/hero.js`、版本号、路由、存档 key。

## 1. 基线说明（重要）

`origin/main` 最新（`46e34853`）只有 docs/R-25 提交，**不含 `src/yunjian/` 与 `yunjian.html`**；带大世界与 C1 手感重调的现状在 `origin/deliver/R23-C1`（`1ce9349e`）。因此本卡工作分支：

- `deliver/R23-B5` = `origin/deliver/R23-C1` + 合入 `origin/main`（仅 docs 4 个文件，无代码冲突）。
- 改前基线证据用 `c9091e8d`（即合并 main 后的 R23-C1 树，未含本卡任何改动）重拍。

## 2. 做了什么

### 2.1 天空与光照（统一色温）

- 天穹改为自定义 shader：地平线青雾 → 暗青中空 → 深蓝顶，月晕/月轮、地平线光带、高空云带（fbm）、极光薄幕（high/mid，低档关闭），星点用 Points 保留。
- 主光统一为**圆月**（`moonDir = (0.34,0.52,-0.78)`，与 backhill 夜雨同一方向/色温）；方向光 `0xb8d4e8` + 冷天补光 `0x5f95a8` + 半球 `0x4f8795/0x0a1513` + 环境 `0x0d222c`，`ACESFilmic` 曝光 1.22。
- 全场景雾色统一为 `0x0a1c20`（与 `BACKHILL_ENV.fogColor` 一致）；靠近后山仍平滑趋近 `BACKHILL_ENV.fogDensity`，不把后山搞坏。
- 暖灯火点：山门石灯、后山门灯、烬灯阵、塔窗合并为 1 组 `Points`（vertexColors，暖色），远处用 `buildBeacons` 的信标（暖金/冷青/暖橙/紫雷）保证三锚点在远处可辨认。

### 2.2 海面/水面

- 原云海大平面改为海面 `ShaderMaterial`（3600×3600，y = `WORLD.cloudY`）：
  - 多层正弦波法线 + value noise 扰动（high 7 波 + 噪声，mid 5 波，low 3 波无噪声）；
  - 深浅色带（deep/mid/shallow + 波纹带）、浪脊泡沫、高频波光；
  - 天空解析反射 + 月面高光 + 海面波光/浪脊高光；
  - 平面倒影 RT：high 512² 每帧、mid 256² 每 2 帧、low 关闭退回解析反射（`renderReflection()` 钩子挂在 `renderOnce`）；
  - 低档保留波法线/色带/波光兜底，画面仍明确是海面。
- 可飞边界外扩到海面之上（`terrain.js WORLD` + `main.js` 回卷 + 小地图映射），御剑可真正贴海飞。

### 2.3 远山与巨构

- `buildFarRing` 改为**远/中/近三层**剪影（high 3 层 × 3 明暗桶 = 9 网格，mid 3 层，low 2 层 × 2 桶），合并几何控制 draw call，`fog: true` 做大气透视。
- 新增 `buildFarMega`：读 `BACKHILL_ENV.farMega` 的巨构形状/体量（不改原值），在灵墟山尺度下移到北面远地平线（三界门/心渊塔/脊线合并为 2 个网格 + 1 组暖灯点 + 1 条合并云带），避免在 140m 处挡住后山。
- 三锚点/四锚点远距信标：山门（暖金）、剑冢（冷青）、后山三界门+心渊塔（暖橙+三门色）、渡劫台（紫雷）、云海观景石；配合锚点自身光晕/光柱，远处可识别。

### 2.4 雾与体积感

- 低空/山谷雾带：固定山谷横雾 + 随机低空横雾合并为 1 个网格；山谷立雾墙合并为 1 个网格；少量雾团精灵；纹理缓慢漂移、透明度呼吸。
- 光柱：8/5/2 根冷/暖光柱精灵（beamTexture，加法混合）分布山谷/远山，缓慢呼吸。
- 海面/云海低云团 16/11/8 个，随海面漂移。
- 后山盆地仍按距离切到 backhill 雾密度（`BACKHILL_FOG_DENSITY`），与后山衔接。

### 2.5 分档（`?q=high|mid|low`）

| 参数 | high | mid | low |
|---|---|---|---|
| 地形网格 | 140×110 | 112×88 | 84×64 |
| 天穹分段 / 星 / 高空云 / 极光 | 48×24 / 620 / 10 / 0.30 | 36×18 / 420 / 7 / 0.22 | 24×12 / 260 / 4 / 0 |
| 海面 detail / 倒影 | 2 / 512² 每帧 | 1 / 256² 每 2 帧 | 0 / 关闭（解析反射） |
| 远山 | 3 层×3 桶（9 网格） | 3 层×3 桶（9 网格） | 2 层×2 桶（4 网格） |
| farMega | 门+塔+脊线 | 门+塔+脊线 | 门+塔（无脊线） |
| 雾带/雾墙/雾团 | 12 / 9 / 5 | 8 / 6 / 3 | 5 / 4 / 2 |
| 光柱 | 8 | 5 | 2 |
| 飞萤落花 / 粒子池 | 170 / 420 | 120 / 320 | 80 / 240 |

三档均实测**能飞、能打、能落**（见 §5 `tiers_verify.json`）：`high/mid/low` × `1920×1080` 与 `390×844` 六组全部 `fly v0=28.0→v1=68.0 m/s, moved=104.5m`、`skill ok=true firstHit=0.42s`、`land canLand=true → navigated=true (backhill.html?from=yunjian)`、页面错误 `[]`。低档画面仍可辨认山门/剑冢/海面/雾带（见 `after/shots/*-low-1920x1080.png`）。

## 3. 性能（同机前后对比）

完整 JSON：`docs/review/r23/B5/perf_compare.json`（含 before/after 各档 1920/390 的 meshes / instanced / sprites / staticTris / drawCalls / triangles / geometries / textures / frameMs / fpsSample / renderer）。

**真机 GPU：BLOCKED** — 本机渲染器为 `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)`，`software=true`；以下均为同机 SwiftShader 实测，不代表真机帧率，不外推。

| 档位:视口 | 网格数（前→后） | 三角面（前→后） | draw call（前→后） | 单帧 gl.finish（前→后 ms） | 无头 rAF fps（前→后） |
|---|---:|---:|---:|---:|---:|
| high:1920×1080 | 226 → 237 | 141,442 → 144,454 | 315 → 363 | 1.9–3.8 → 6.0–8.9 | 1.13 → 0.90 |
| high:390×844 | 226 → 237 | 139,378 → 142,366 | 189 → 225 | 1.5–2.5 → 3.7–4.9 | 3.94 → 2.07 |
| mid:1920×1080 | 226 → 237 | 141,442 → 132,238 | 315 → 353 | 1.8–3.0 → 5.4–7.0 | 1.11 → 0.89 |
| mid:390×844 | 226 → 237 | 139,378 → 130,158 | 189 → 219 | 1.2–2.2 → 3.6–5.0 | 4.01 → 2.69 |
| low:1920×1080 | 226 → 231 | 68,592 → 69,614 | 294 → 317 | 2.0–3.5 → 2.9–3.7 | 1.22 → 1.25 |
| low:390×844 | 226 → 231 | 66,544 → 67,554 | 176 → 193 | 1.2–2.4 → 1.4–2.4 | 4.33 → 3.80 |

- 说明：high/mid 的 `frameMs` 上升主要来自海面平面倒影二次渲染（SwiftShader 软件光栅化）；low 关闭倒影，单帧与基线基本持平。
- 合并/控量：远山每层按明暗桶合并；farMega 合并为 2 网格；雾带/雾墙各合并为 1 网格；暖灯火点 1 个 Points；锚点信标与光柱按档位减量；倒影按档位 512/256/关。
- 真机 GPU ≥30fps / 首帧 ≤3s 未测：**BLOCKED（需真机 GPU 复测）**。

## 4. 验收证据（`docs/review/r23/B5/`）

| 证据 | 路径 |
|---|---|
| 1920×1080 改前/改后 7 机位 | `before/shots/`、`after/shots/`：`gate`、`sword`、`backhill`、`trib`、`sea`、`canyon`、`overview` |
| 390×844 改前/改后 7 机位 | 同上（`-390x844.png`） |
| 并排对照图（14 张） | `compare/{view}-{1920x1080,390x844}-before-after.png` |
| 36s 飞行录屏 | `after/yunjian_r23b5_env_flight_1920x1080.mp4`（36.00s，1920×1080，15fps，540 帧真实渲染帧；0–6s 山门 → 6–12s 峡谷雾带 → 12–18s 贴海 → 18–24s 剑冢+翻天印命中 2 → 24–30s 后山 → 30–36s 渡劫台） |
| 录屏元数据 | `after/video_meta.json`（`tier=high`、`skills.seal.hits=2`、`errors=[]`、渲染器 SwiftShader） |
| 三档性能 JSON | `before/perf_{high,mid,low}_{1920x1080,390x844}.json`、`after/perf_*.json`、`perf_compare.json` |
| 三档飞行/技能/落地 | `after/tiers_verify.json` |
| 低/中档静帧 | `after/shots/{gate,sea,canyon}-{mid,low}-1920x1080.png` |
| 门禁日志 | `gates/node-check.log`、`validate-content.log`、`release-check.log`、`test-yunjian.log`、`test-shijing.log`、`test-yujian.log`、`test-yujian-duel.log`、`test-all.log`、构建日志 |
| 复跑脚本 | `tools/capture_env.py`（`--mode shots,perf`）、`tools/verify_tiers.py`、`tools/capture_video_b5.py` |

## 5. 门禁与测试

| 命令 | 结果 |
|---|---|
| `node --check src/yunjian/*.js scripts/build-yunjian.mjs scripts/test-yunjian.mjs` | 全部 OK（`gates/node-check.log`） |
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2**，退出码 0（`gates/validate-content.log`） |
| `node scripts/release-check.mjs` | **66 PASS / 0 FAIL · 全部通过**（需先按既有链路构建 dist：`npm run build` + `build-split` + `slim-dist` + `build-viewer-test` + `build-yujian` + `build-yunjian`；日志 `gates/release-check.log`） |
| `node scripts/test-yunjian.mjs` | PASS 40 / FAIL 0 |
| `node scripts/test-shijing.mjs` | PASS 125 / FAIL 0 |
| `node scripts/test-yujian.mjs` | PASS 39 / FAIL 0 |
| `node scripts/test-yujian-duel.mjs` | PASS 63 / FAIL 0 |
| `scripts/test-*.mjs` 全量 | **32/32 退出 0**（`gates/test-all.log`） |

## 6. 已知限制 / 待 lead 定

1. **真机 GPU**：本机无硬件 GPU，真机 FPS/首帧/长跑标 **BLOCKED**；需 E4/真机复测。
2. **可飞边界外扩**：为让「贴海飞」成立，把大世界可飞边界从 `±575 / z 392..−510` 扩到 `x±680 / z −570..520`，并同步小地图范围；岛心、四锚点、地形函数、存档 key 均未变。属于可逆的小改动，若 lead 要求保持旧边界可单行回退（但海面只能远景看、不能贴海飞）。
3. **海面形态**：海面是 `WORLD.cloudY` 的云海/海面共用平面（原云海平面改造），未新增海洋物理/浮力；平面倒影只反射海面以上场景，未做水下折射。
4. **体积光/雾**：用合并雾片、雾墙与加法光柱精灵实现体积感，未做屏幕空间体积雾/raymarch；低档关闭倒影与极光，保留波法线/色带/波光兜底。
5. **远山风格**：沿用既有低模剪影语言（5/6 边锥体合并），只做分层、压暗与大气透视，未替换为程序山脊网格。
6. **录屏形态**：SwiftShader 下 36s 录屏为 540 个真实渲染帧按 15fps 封装，非真机连续 60fps 录制。
7. 未改 `src/backhill/**`、`yunjian.html`、版本号、路由、存档 key；未 force、未推 main/integration。
