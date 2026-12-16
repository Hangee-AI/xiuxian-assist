# REPORT · H-03W 场景图接入

**碰热文件**：`src/scenes.js`、`scenes.html`、`src/shijing.js`（如需要）。
另：`index.html` 为标题 keyart 唯一落点，做了最小改动（仅标题背景容器 + 延迟挂载脚本 + 一条渐变/淡入样式），未碰 `src/life.js`、事件数据与 `src/style.css`。

- 基线：`lingxu/integration` @ `46e25cf`
- 分支：`deliver/H-03W`
- 新增资源：`public/assets/scenes/resp/`（60 个 JPG/WebP 派生文件，3.7 MB）

---

## 1. H-03 资产核对（16 个 ID → 15 入库 + 1 候选回退）

核对 `deliver/H-03/manifest.json` 与 `public/assets/scenes/`：

| 类别 | ID | 入库文件 | manifest sha256 |
|---|---|---|---|
| 场景 11 | `h03-gate / h03-map / h03-plaza / h03-library / h03-forest / h03-alchemy / h03-realm / h03-tribulation / h03-fu / h03-zhen / h03-shop` | `*-v3.png` + `*-v3.jpg` | PNG/JPG 全部一致 |
| 场景 1 | `h03-cave` | `cave-v3.png` + `cave-v3.jpg` | 一致 |
| keyart 3 | `h03-keyart-a / -b / -c` | `keyart-v3-{a,b,c}.png` + `.jpg` | 一致 |
| 候选 1 | `h03-sword` | `candidate-not-admitted`（`public/` 未入库） | 按回退处理：旧图 `./assets/pano/sword.jpg` → 渐变占位 |

结论：**15 / 16 对上**；`h03-sword` 是候选未入库，已按要求走旧图/占位回退。公共目录现有正式图 15 张 PNG + 15 张 JPG（`*-v3.png` 口径下 12 张场景 + 3 张 keyart，keyart 命名是 `keyart-v3-a.png`）。

### 派生图（避免 1920×1080 原图当缩略图硬塞）

- 场景：`resp/<name>-v3-{640,960,1280,1440}.jpg`（原 1920 作 srcset 最大档）
- keyart：`resp/keyart-v3-{a,b,c}-{960,1600}.jpg` + `.webp`（标题用 WebP，JPG 兜底，原 2560 作最大档）
- 体积：场景 640w 约 30–55 KB、1440w 约 90–130 KB；keyart WebP 960w 约 23 KB / 1600w 约 42 KB

---

## 2. 接入清单（真正显示场景图的位置）

| 入口/位置 | 图片 | 用法与尺寸 |
|---|---|---|
| 标题页 `index.html` | `keyart-v3-a`（山门云阶） | `<picture>`：WebP 960w/1600w（移动端 960、桌面 1600），JPG 960/1600/2560 兜底；`sizes=100vw`；暗青渐变先占位，`load` 后双 rAF 再挂载，淡入 520ms |
| 场景背景 `src/scenes.js` `SCENES` | `gate/map/plaza/library/forest/alchemy/realm/tribulation/fu/zhen/shop` 的 `-v3.jpg` | `#bg > img`，srcset 640/960/1280/1440/1920 + `sizes=100vw`；室内/室外均 `object-fit: cover`，不拉伸 |
| 剑冢 `sword` | 无 v3 | 旧图 `./assets/pano/sword.jpg` → 渐变占位（实测 390/1440 均为占位，无黑块/空框） |
| 洞府面板 `panelCave` | `cave-v3` | 140px 高横图，640/960/1280/1920 srcset，`sizes=(max-width:640px) 90vw, 520px`，`loading=lazy` |
| 闭关面板 `panelSeclude`（后山） | `realm-v3` | 132px 高横图，同上懒加载 |
| 因果账面板 `panelLedger` | `keyart-v3-b`（残卷命簿） | 132px 高横图，`object-position: 50% 56%`，960/1600/2560 srcset |
| 渡劫台面板 `panelTribulation`（还差一点） | `keyart-v3-c`（孤峰渡劫台） | 132px 高横图，`object-position: 50% 30%`（取到峰顶/云海主峰），960/1600/2560 srcset |
| 章节标题 / 事件卡头图 `sceneHead` | 对应场景 `-v3` | 92px 高横条，**默认 640w 派生** + 640/960/1280/1920 srcset，`loading=lazy`，不再塞 1920 原图 |
| 后山秘境开场 `src/shijing.js` `#opening` | `resp/realm-v3-960.jpg`（960w，约 42 KB） | 现有渐变先显示，`Image` 解码后再叠 `linear-gradient(…) + url()`，失败保持渐变；未改 `shijing.html` |

### 回退链与加载顺序

- 场景背景：`#bg` 自身常驻暗青渐变占位 → 切场景先淡出旧图/露出占位 → 新图解码后 `ready` 淡入；失败 `v3 → oldImg → showPlaceholder()`。
- 章节头图/面板横图：`v3 → old → remove/渐变底色`，`onerror` 最终不会留下破图空框。
- 标题主视觉：纯渐变兜底 + `onerror` 移除；请求延后到 `load` 之后双 rAF 挂载，不和首屏 CSS/JS 抢带宽。
- 面板/章节头图全部 `loading=lazy decoding=async`；场景背景本身是当前画面，才 eager 加载。

---

## 3. 首屏时间对比（本地静态构建，cache disabled；slow4g = 1.6 Mbps + 150ms RTT + 4x CPU）

基线 `46e25cf` vs 接图后（3 次中位数，单位 ms；`imgEnd` 资源 responseEnd）：

| 条件 | 版本 | first-paint | DCL（脚本可交互） | load | 标题图 | 首屏传输 |
|---|---|---:|---:|---:|---|---:|
| local 1440×900 | 前 | 176 | 24.8 | 60.5 | `gate-v2.jpg` 404 | 87.9 KB |
| local 1440×900 | 后 | **160** | **20.5** | **53.2** | `keyart-v3-a-1600.webp` 42.7 KB @127ms | 129.4 KB |
| local 390×844 @2x | 前 | 92 | 47.2 | 58.8 | `gate-v2.jpg` 404 | 87.9 KB |
| local 390×844 @2x | 后 | **92** | **19.3** | **45.2** | `keyart-v3-a-960.webp` 22.6 KB @84ms | 109.2 KB |
| slow4g 1440×900 | 前 | 1020 | 924.1 | 1089.5 | `gate-v2.jpg` 404 | 87.9 KB |
| slow4g 1440×900 | 后 | **848** | **924.7** | **1085.3** | `keyart-v3-a-1600.webp` 42.7 KB @1493ms | 129.4 KB |
| slow4g 390×844 @2x | 前 | 932 | 902.5 | 1071.3 | `gate-v2.jpg` 404 | 87.9 KB |
| slow4g 390×844 @2x | 后 | **808** | **818.4** | **981.2** | `keyart-v3-a-960.webp` 22.6 KB @1264ms | 109.2 KB |

说明：

- 首绘（first-paint）、DOMContentLoaded、load 均未变慢（多处还更快：标题旧图 404 的两条请求没了）。
- 浏览器自动选了 960w WebP（390 @2x）和 1600w WebP（1440）：首屏图 22.6 KB / 42.7 KB，且延后到 `load` 之后挂载，不阻塞首屏。
- 基线 clone 里旧图 `gate-v2.jpg/gate-lite.webp` 是 404，Chromium 把破图图标算作内容首绘，所以基线 FCP 偏早（尤其 390 的 92ms）；接图后 390 的 FCP 692ms 是标题动画/真实主视觉成为 contentful paint 的时刻，对照看 first-paint 92ms 不变、DCL/load 更短。slow4g 1440 的 FCP 1028 vs 1020（+8ms，噪声内），slow4g 390 的 DCL 从 902→818、load 从 1071→981，首屏交互并未被图拖慢。
- 场景页本地实测：渐变占位先绘；`sect-map-v3-1440.jpg` 约 120 KB 在模块执行后异步解码淡入，桌面按 1440 派生取图（不再是 1920 原图）。

---

## 4. H-04R 立绘接入点（一处配置 + 命名约定）

在 `src/scenes.js` 顶部新增唯一配置 `H04R_PORTRAITS`（只改这一处）：

```
public/assets/npc/h04r/h04r-<key>.jpg   （建议 768×1024 竖构图，头像/半身共用裁切）
key：hero（主角，回退 ./assets/hero/hero_face.png）、chen（陈执事）、shen（沈三）、
     nvzi（那个女子）、zhao（赵阈）
启用：把 H04R_PORTRAITS.ready 改为 true；slots 里可改 file / 旧 art 映射
```

- 所有立绘出口统一走 `portraitUrl(art)` / `heroFaceUrl()` / `portraitFbAttr(art)`：事件卡 `card.art`、预加载、人物面板、名册、侧栏、听事浮条、`panelFolk`、`npcSlot`、`#vc-avatar`、`#bh-avatar`。
- 回退：`h04r → 旧 ./assets/npc/<art> → 现有占位`（`立绘暂缺` / 首字 `.noart` / 隐藏后露底色），**不会空框**；`ready=false` 时完全走旧逻辑。
- 已实测缺图态：人物面板陈执事显示「陈」字占位、事件卡显示「立绘暂缺」、`__lxPortraitFail` 兜底生效。

---

## 5. pass-2 观感检查（自己看图后的修正）

截图存交付目录 `shots/`（1440×900 / 390×844，均为 JPG）：

- 标题：keyart-a 主体山门/石阶在右侧，左侧标题区压暗可读；390 不拉伸、无黑块。
- 舆图：新山水舆图做底；390 下 12 块木牌原本会叠成一团，已加窄屏两列六行排布（仅 `max-width:640px` 且 `#spots[data-scene=map]`），实测木牌两列无重叠；桌面仍按坐标落在山水上。
- 山门：热点「叩门入宗/石阶/门柱/匾额」移到右下山门石亭与石阶上，不再浮在左侧山脊。
- 藏经阁「窗·一线天光」移到右侧窗光处；百宝阁「架顶匣子」移到右侧架柜；渡劫台「断柱」移到台缘；符山「崖壁」压到朱砂红崖体。
- 秘境界面 / 迷雾森林 / 丹房 / 阵眼 / 广场 / 符山等新图主体居中、UI 不遮主体；面板横图加渐变底，keyart-c 调整取景后峰顶与云海完整可见。
- 剑冢（未入库）回退到占位，画面为淡墨远山 + 闲笔，不是黑块。
- 自动检查：12 场景 1440/390 的 `#bg-img` 均 `naturalWidth > 0` 且 `object-fit: cover`；`scrollWidth <= innerWidth`（无横向溢出）；无 `pageerror`；章节标题卡头图/洞府/闭关/因果账/渡劫台面板截图均正常。

---

## 6. 门禁（全部通过）

- `validate-content`：**ERROR 0**（WARN 2，与基线同口径）
- `test-ledger`：222 PASS / 0 FAIL
- `test-duel`：115 PASS / 0 FAIL
- `test-alchemy`：125 PASS / 0 FAIL
- `test-shijing`：125 PASS / 0 FAIL
- `test-fates`：87 PASS / 0 FAIL
- `test-codex`：80 PASS / 0 FAIL
- `test-actions`：75 PASS / 0 FAIL
- `test-first-hour`：88 PASS · FAIL 0 · WARN 1（既有 Ⅲ-7 陈执事记忆点排期 WARN）
- `test-endings`：41 PASS / 0 FAIL
- `test-save`：15 PASS / 0 FAIL
- `check-chain`：OK

---

## 7. 交付文件

共享目录 `/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/H-03W/`：

- `deliver-H-03W.bundle`（含 `lingxu/integration` @46e25cf 与 `deliver/H-03W`）
- `H-03W.patch`（base..deliver/H-03W，含二进制）
- `SHA256SUMS.txt`
- `perf.json` / `PERF_H-03W.md`（首屏对比原始数据）
- `shots/`（1440/390 截图）
- `REPORT_H-03W.md`（本报告副本）

未触碰 `src/life.js`、事件数据、`data_ledger*.js`、`src/data_people.js`；未部署、未 push 其它分支。

**push 状态**：尝试 `git push origin deliver/H-03W` 返回 `403`（Permission denied to Hangee-AI），已按约定停手、未重试；交付以 bundle 为准。
