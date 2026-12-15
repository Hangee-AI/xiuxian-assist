# 灵墟 · 后山秘境（纯代码 three.js 第一人称五景）

> 文件名 `shijing.*` 为历史原因保留，**内容已整体改为「后山秘境」**：
> 入口 URL 不变（`./shijing.html`），`?from=index|scenes` 忽略；标题页「后山秘境」、游戏内「更多 → 后山秘境」、舆图/秘境面板 → `./shijing.html?from=scenes` 均由 lead 侧接线。
> 本页「回舆图」→ `./scenes.html?scene=map`，「回标题」→ `./index.html`；Esc 一律回 `./scenes.html?scene=map`。
>
> 上一版「实景八景」（山门/广场/藏经阁/丹房/剑冢/秘境/渡劫台/迷雾林）已整组删除，旧光点 id `sj_gate_*` 等不再存在；旧存档里的旧 id 留在 `life.obs` 里也不会报错、不计入 20 点进度。

## 一、它是什么

《灵墟》后山秘境的 3D 替代：**5 景 × 4 观景点 = 20**，纯 three.js 程序化生成（无任何模型/贴图/HDRI/音频资产；几何、CanvasTexture、粒子、shader 全部代码生成；仅用项目自带 `./assets/fonts/NotoSerifSC-subset.woff2`，404 时回退系统宋体栈）。

五景对应主线正典里的后山：**三界门径（心渊 · 剑狱 · 烬灯）** 为 hub，向里是心渊、雾林、烬灯、后山深处。
底 `#080c12`、旧纸 `#d9cba8`、主字 `#f2e6c9`、暗金 `#c9a86a/#f0d79a`、因果红 `#be5242`、恩 `#8fbfa8`、心事 `#9a92b8`；无高饱和金/紫霓虹、无后处理 bloom（发光用 additive sprite/plane 模拟）。

| # | key | 页签 | 景名 | 题记 | 观景点（id · 标签） |
|---|-----|------|------|------|----------------------|
| 壹 | `back` | 后山 | 后山 · 山坳 | 三界门径并立在山坳里，风从三道门里各走各的。 | `sj_back_1` 三界门径 · 三道门 / `sj_back_2` 古松 · 山坳 / `sj_back_3` 石阶 · 云海 / `sj_back_4` 山风 · 旧径 |
| 贰 | `abyss` | 心渊 | 心渊 · 守塔人 | 水不流，灯不灭，塔里有人替你守着。 | `sj_abyss_1` 心渊 · 深潭 / `sj_abyss_2` 塔影 · 守塔人 / `sj_abyss_3` 铁索 · 入渊 / `sj_abyss_4` 旧灯 · 长夜 |
| 叁 | `grove` | 雾林 | 雾林 · 听雾 | 雾里有声音，听见的人都不肯说自己听见了什么。 | `sj_grove_1` 湿雾 · 听雾 / `sj_grove_2` 老树 · 盘根 / `sj_grove_3` 枯骨 · 旧客 / `sj_grove_4` 萤火 · 引路 |
| 肆 | `burn` | 烬灯 | 烬灯 · 长明 | 灯是灭过的，后来有人把它一盏一盏点回来。 | `sj_burn_1` 灯台 · 长明 / `sj_burn_2` 灯芯 · 不灭 / `sj_burn_3` 余烬 · 未冷 / `sj_burn_4` 灯海 · 归人 |
| 伍 | `deep` | 深处 | 后山深处 · 石阵 | 石阵摆在山坳最深的地方，碑上一个字也没有。 | `sj_deep_1` 石阵 · 旧阵 / `sj_deep_2` 无字碑 · 无名 / `sj_deep_3` 半截剑 · 未出 / `sj_deep_4` 山坳 · 秘处 |

观景笺文案在 `src/shijing/data.js`（幽、冷、克制，全部重写，贴合三界门径/心渊/烬灯正典）。

## 二、五景设计（构图 / 主视觉 / 动效）

1. **back 后山 · 山坳（hub）**：前景长石阶与一对石灯、栏杆金顶；中景三道石门并立——左「心渊」青绿、中「剑狱」冷白、右「烬灯」暖橙，各有匾额与门内光幕；古松斜枝压左，山风灯与云海；远景山脊 + 云海翻涌 + 晨光透过云隙。动效：云海流动、松针、山风落尘、三点光柱、云隙天光呼吸。
2. **abyss 心渊 · 守塔人**：前景岸石与石灯、湿石岸；中景深潭与三层灯塔（檐角金铃、塔身窗灯、塔顶灯焰），四根铁索由崖边石柱坠入水面；远景色雾山影与塔后光晕。动效：水面涟漪、潭雾、塔顶灯焰呼吸、铁索微晃、萤点、光柱。
3. **grove 雾林 · 听雾**：前景两座大石灯与倒木、青苔；中景古树盘根（半截碑嵌在树根里）、树后石龛暖光、枯骨与空葫芦、路石与斜倒的旧木；远景为雾中巨木列柱与远山影。动效：湿雾漂移（雾带贴地）、萤火飞点、引路光柱、树叶微晃、石龛灯火。
4. **burn 烬灯 · 长明**：前景余烬堆（灰里埋红）、石灯与暖色地砖；中景九层灯台（每层窗灯 + 檐角金铃 + 顶层灯焰）、右侧白蜡灯芯、灯海小灯成排（近处 12 盏 + 远处 28 盏沿山脊铺开）；远景暗山与暖光天幕。动效：灯焰呼吸、余烬明灭、灯海闪烁、烟与灰烬飞点、灯柱。
5. **deep 后山深处 · 石阵**：前景两座石灯与草叶、路石；中景九块立石围成旧阵、阵心灵芝与微光、半截剑插在石隙里、无字碑立在中轴、背后隐着「山坳 · 秘处」的旧门（在石阵之外，走近或转动视角可见）；远景为山影、松林与淡月。动效：阵眼呼吸光、灵芝微光、流萤、雾、光柱。

所有光点均带：附加发光球 + 光柱 + 呼吸动效；DOM 标签（暗金细框衬线、呼吸点）由 `src/shijing.js` 投影定位，**自动避让不重叠**（重叠时上方标签上移）。每景起始机位均可看见全部 4 个标签（1920×1080 实测 20/20 `on:true`）。

## 三、文件与构建

| 文件 | 行数 | 说明 |
|---|---:|---|
| `shijing.html` | 737 | 页面骨架 + 全部 CSS（HUD/观景笺/观景录/切换条/摇杆/开屏/降级）。`<title>灵墟 · 后山秘境</title>`，无「实景」字样 |
| `src/shijing.js` | 1211 | 入口：渲染器/相机/输入/碰撞/光点交互/观景笺/观景录/存档接线/HUD/音效/调试钩子 |
| `src/shijing/data.js` | 155 | 五景 × 四观景点 + 文案（`SCENES / ALL_POINTS / POINT_IDS / SCENE_BY_ID`） |
| `src/shijing/backmount.js` | 1021 | 五景构建器 `buildBack / buildAbyss / buildGrove / buildBurn / buildDeep` |
| `src/shijing/tex.js` | 902 | 程序化 CanvasTexture：石/木/瓦/匾额/窗格/布幡/符文/苔/水/山影/云等 |
| `src/shijing/kit.js` | 714 | 通用构件：石灯、灯笼、匾额、布幡、松树、阔叶树、岩石、石阶、栏杆、屋顶、剑、铁链、合并几何等 |
| `src/shijing/fx.js` | 596 | 天空 shader、远山环、雾、云海、烟、微粒、水面、瀑布、光点、八卦阵、雷电、光晕 |
| `src/shijing/props.js` | 678 | 石狮、香炉、丹炉、井、木屋、葫芦架、晒药架、药圃、石碑、灵芝、拱桥、风铃等（部分为上一版场景复用；`backmount.js` 复用其中石碑/灵芝/拱桥/石灯/风铃等） |
| `src/shijing/audio.js` | 170 | WebAudio 程序化：风声底噪 + 发现光点时的磬/铃声（默认关，HUD「音 息 · 关」开启） |
| `scripts/build-shijing.mjs` | 41 | esbuild 构建：根 `shijing.js`（未压缩 iife）+ `dist/shijing.js`（压缩）+ `dist/shijing.html`（从根 html 复制，仅将 `./src/shijing.js` 替换为 `./shijing.js`） |
| `docs/SHIJING.md` | 本文件 | 说明与验收记录 |

产物（2026-12-14 23:35 实跑）：

```
$ node scripts/build-shijing.mjs
✓ 后山秘境构建完成：shijing.js(2043 KB) · dist/shijing.js(1329 KB) · dist/shijing.html(39 KB)
```

- 根 `shijing.js` 2,091,648 B；`dist/shijing.js` 1,360,715 B；`dist/shijing.html` 39,894 B。
- `dist/shijing.html` 只引用 `./shijing.js` 与 `./assets/fonts/NotoSerifSC-subset.woff2`，**不含任何 `/src/` 路径**；dist 版独立运行验证见下。
- 发布：`scripts/publish.sh` 已由 lead 接入（[2/5] 自动构建；[3/5] 拷贝 `shijing.html`/`shijing.js` 并把字体带进 `dist-share/`；[5/5] 同步发布树）。
- 开发/调试：仓库根 `node scripts/serve-root.mjs`（5191）→ `http://127.0.0.1:5191/shijing.html`；dist 由 5291 服务。

## 四、玩法与交互

- **第一人称**：鼠标/单指拖拽环视（带阻尼，俯仰 ±约 38°–40°）；`WASD` / 方向键行走，`Shift` 加速；触屏左下虚拟摇杆行走，画面其余区域拖动环视。碰撞 = 场景边界 + 圆形碰撞体（不穿墙、不下水/崖）。
- **观景**：光点带悬浮标签（暗金细框 + 呼吸金点）；**点击标签**或点击光点光柱/发光球 → 自动走近（2.4m 内）→ 开「观景笺」；靠近 2.2m 内标签变为「按 E · 观」/「轻点」；按 `E` 直接观；`1–5` 或底部切换条换景（约 300ms 淡入淡出，机位重置）；`Esc` / 关闭按钮收起浮层。
- **观景笺**：地点名（标签）+ 2–3 句灵墟口吻短文案；入账成功显示「道行 +N / 悟 +1 …」小字与「已记入命簿」；重复观览显示原文案 + 「已观 · 此景已入卷。再看一遍，话还是那句，不再入账；隔些年头再来，或有新得。」；游客显示「尚未开卷 · 此景暂不入账，去标题页新开一世再来」+ 去标题页链接。
- **观景录**：HUD「卷 观景录 0/20」→ 面板「后山秘境 · 观景录 / 五景 · 二十处」；20 行（景名 + 标签 + 已观/未观 + 可跳转），已观高亮；点任意行跳景并自动走到该光点开笺。
- **HUD**：左上「灵墟｜后山秘境 / LINGXU · 后山秘境」；右上「未开命簿」或「道行 N · 境界 · 年 N」+「卷 观景录 x/20」「音 息 · 关/开」「回舆图」「回标题」；画面中下「第 N 景 / 景名 / 题记」；左下操作提示；底部 5 景切换条（当前高亮、已观小标记）；开屏「灵墟 · 后山秘境 / 正在入山…」。
- **音效**：WebAudio 程序化风声底噪 + 发现光点时磬/铃（五声音阶取样随机）；默认关，点「音 息」开启；不加载任何 mp3。
- **移动端（390×844）**：`pointer: coarse` 或宽度 ≤ 760 自动降级：DPR 上限 1.25、关阴影、粒子/雾/烟数量约减半、fov 加宽、切换条可横向滚动、摇杆常显、提示改为「轻点光点」。实测截图见下。

## 五、存档接入

只读写 `lingxu.save.v1`，不动其它 key / 其它字段：

```
const raw = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null');
if (raw) { state = life.ensure(raw); const r = see(state, id, label);
  if (r.first && r.notes && r.notes.length) localStorage.setItem('lingxu.save.v1', JSON.stringify(state)); }
```

- 有存档：`observe.see(state, id, label)` → 首次（或距上次 ≥ 8 年）`first && notes.length` 才写回；写入 `life.obs.sj_*`、`merit`、`life.chronicle` 一条 deed（`第N年，你在<标签>前站了一会儿。`）；`saveVersion` 保持 2；不改无关字段。
- 游客（无存档）：不写 `localStorage`，只展示文案 + 未开卷提示 + 去标题页链接；HUD 显示「未开命簿」。
- 旧 id（`sj_gate_*` 等）：留在 `life.obs` 里原样保留、不报错、不计入进度；`__shijing.interact('sj_gate_1')` 返回 `{error:'unknown point: sj_gate_1'}`，不崩、不开笺、不写档。
- 进度只统计新 20 个 id；`observe.progress` / `state.obs` 在 `src/shijing.js` 内统一计算（`counts`）。

## 六、`window.__shijing` 调试 API

```js
window.__shijing = {
  go(id, opts),          // 切景：'back'|'abyss'|'grove'|'burn'|'deep'；opts:{instant, yaw, pitch, reset}
  interact(n),           // 观第 n 个点：编号 1..4 或 id 'sj_back_1'；返回 {first, reward, written, ...} 或 {error}
  state(),               // {guest, savePresent, scene, overlay, progress:{got,total}, loadMs, player, near, ...}
  points(),              // 当前景 4 点：[{id,label,on,near}]
  view({x,z,yaw,pitch,reset}), // 传送/摆机位（用于截图与验收）
  flash(),               // 渡劫台雷闪（新五景无雷，返回 false，保留兼容）
  close(), journal(), audio(),
  scenes,                // ['back','abyss','grove','burn','deep']
  pointIds,              // 20 个光点 id
  scene(),               // 初始化完成后可用的当前景 id
};
```

兼容旧版 `go / interact / state`；`points()` 仍为当前景 4 点，全量 20 点用 `pointIds`。

## 七、验收记录（2026-12-14 23:34–23:40，headless Edge + CDP）

### 1) 构建

- `node scripts/build-shijing.mjs` 退出码 0；产物：根 `shijing.js`、`dist/shijing.js`、`dist/shijing.html` 均生成（大小见上）。
- `node --check src/shijing.js` 及 `src/shijing/*.js` 全部通过（esbuild 打包亦无 warning）。

### 2) 全量 CDP 验证（5191 源，`verify.mjs`：23/23 PASS）

产物：`SUMMARY {"passed":23,"total":23,"failed":[]}`；shijing 页内 `ERRORS (none)` / `NETFAIL (none)` / `LOGS (none)`。

- **身份**：`title=灵墟 · 后山秘境`；brand `灵墟 后山秘境 LINGXU · 后山秘境`；无「实景」字样；5 tab `back,abyss,grove,burn,deep`；`pointIds` 20 个且全部匹配 `^sj_(back|abyss|grove|burn|deep)_[1-4]$`（无旧 id）；`回舆图=./scenes.html?scene=map`、`回标题=./index.html`。
- **游客态**（无存档）：`guest:true, savePresent:false, scene:'back', progress 0/20, loadMs:1741`；点 `sj_back_1` → 笺「三界门径 · 三道门」+ 未开卷提示（`ls:null`，`written:false`，`prog 0/20`）；观景录「已观 0 / 20」、20 行、0 已观；旧 id 返回 `{error:'unknown point: sj_gate_1'}` 不崩。
- **有档态**（旧档 fixture：第 76 年 · 阿蘅，`merit 128`，预置旧 id `sj_gate_1:70`、`sj_sword_2:71`）：
  - HUD `道行 132 · 练气 · 年 76`；进度 0/20（旧 id 不计）。
  - 首观 `sj_back_1`：`first:true, reward:["道行 +2","药 +1"], written:true, obsNew:{sj_back_1:76, oldKept:70}, merit 130, chron 4, sv 2, year 76, dao 134, prog 1/20`；chronicle 新增 `{year:76, kind:'deed', text:'第76年，你在三界门径 · 三道门前站了一会儿。'}`；笺 note「入账道行 +2 · 药 +1　已记入命簿。」。
  - 重复点 `sj_back_1`：`first:false, reward:[], written:false, merit 130, chron 4`，note 提示已观不再入账。
  - 次观 `sj_back_2`：`reward:["道行 +3"], obsNew:["sj_back_1","sj_back_2"], progress 2/20, seenLabels:2`；观景录「已观 2 / 20」、20 行、无旧 id。
- **交互**：`E` 键（`view({x:1.65,z:13.6})` 靠近 `sj_back_3`）→ 开笺「石阶 · 云海」；数字 `4` → `burn`「烬灯 · 长明」；数字 `5` → `deep`「后山深处 · 石阵」；切换条 → `abyss`「心渊 · 守塔人」4 点；点标签 `sj_back_3` 自动走 → 开笺（dist 2.42）并停在 `near` 范围；观景录行 `sj_burn_1` → 跳 `burn` 自动走 → 开笺「灯台 · 长明」（dist 2.41）。
- **离开本页**：`?from=scenes` / `?from=index` 两种进入方式，按钮 href 一致，Esc 均到 `/scenes.html?scene=map`，点「回标题」到 `/index.html`。既有 scenes 页基线有 `404 /assets/npc/sword_keeper.png`（既有资源缺失，与 shijing 无关，未改既有文件）。

### 3) dist 独立版（5291，`distcheck.mjs` 5/5 PASS + `verify.mjs` 内 dist-standalone PASS）

- 5291 源**保留 lead 的既有测试档**：验证时临时清空后以游客态跑（`guest:true, savePresent:false, pts:20, title 灵墟 · 后山秘境, sw 5 个, map ./scenes.html?scene=map, title ./index.html, font Lingxu Serif, ls:null`）；游客点 `sj_deep_1` 显示未开卷、不写档；`go('grove')` → 「雾林 · 听雾」4 点；旧 id 返回 unknown；`errors:[], netFail:[], logs:[]`；测完还原 5291 源存档（`distRestored:true`）。
- **存档还原说明**：本轮早先一次 dist 验证误在 5291 源既有存档上首观了 `sj_deep_1`（+1 道行、`obs.sj_deep_1=83`、chronicle 追加 `第83年，你在石阵 · 旧阵前站了一会儿。`、merit 0→1）。已按字段精确回退（删 `obs.sj_deep_1`、弹出该 chronicle 行、merit 1→0；`fix: {"changed":true,"obs":{},"merit":0,"chron":16}`）并复核还原一致；此后 dist 验证只读备份/临时清档/游客态，不再写 5291 源。
- 5191 源原 localStorage 在游客测试后已还原（`restore-storage PASS`）。

### 4) 截图清单（`docs/review/shijing/`，已删除旧八景 10 张与临时裁剪图）

| 文件 | 尺寸 | 内容 / 观察 |
|---|---|---|
| `hs-01-back.png` | 1920×1080 | 后山 · 山坳：石阶→三道门（心渊/剑狱/烬灯）→古松/云海/山脊；4 标签全可见不重叠；右门暖光、左门青绿、中门冷白，前景石灯与栏杆金顶到位 |
| `hs-02-abyss.png` | 1920×1080 | 心渊 · 守塔人：三层灯塔居中、四链入水、深潭反光、岸石与石灯；4 标签（旧灯/深潭/塔影/铁索）均可见；近景地砖有光，无大片纯黑 |
| `hs-03-grove.png` | 1920×1080 | 雾林 · 听雾：双石灯 + 巨木列柱 + 盘根老树（半碑）+ 石龛暖光 + 枯骨空葫芦 + 引路萤火；4 标签分散不重叠；雾带层次清楚 |
| `hs-04-burn.png` | 1920×1080 | 烬灯 · 长明：九层灯台 + 顶层灯焰 + 白蜡灯芯 + 余烬堆 + 近排 12 盏/远排 28 盏灯海小灯；4 标签均完整可见；暖冷对比与地面受光好 |
| `hs-05-deep.png` | 1920×1080 | 后山深处 · 石阵：九石围阵 + 无字碑 + 半截剑 + 灵芝微光 + 两座石灯；4 标签不重叠；「山坳 · 秘处」旧门被立石半遮（露檐角与暖光，走近可见，属「隐蔽山坳」的刻意处理） |
| `hs-mobile-back.png` | 390×844 | 移动端后山：品牌单行「灵墟｜后山秘境」、HUD 两行不溢出、5 tab 完整、摇杆与提示可见；标签 3/4 在竖屏内（古松在画外，可拖动） |
| `hs-mobile-burn.png` | 390×844 | 移动端烬灯：灯台居中突出、摇杆/5 tab/提示不溢出；灯海标签在竖屏画外（可拖动） |

验证用临时脚本在 `%TEMP%/lx-shijing/`（`cap.mjs` 截图、`verify.mjs` 全量验收、`distcheck.mjs` dist 存档还原+游客验证），不纳入仓库。

### 5) 性能

- 首屏（1920×1080 headless Edge，5191 源）：`loadMs ≈ 1.74–1.84 s`（场景构建完成、首帧前），开屏 650ms 后淡出；切换景约 0.5–0.7s（含 300ms 淡入淡出）。
- 移动端降级：DPR ≤ 1.25、关阴影、粒子/雾/烟约减半；`hs-mobile-*` 实测无 console error。
- 无内存持续增长（切景时 dispose 场景；多次切换后测 `loadMs` 稳定）。

## 八、已知限制 / 未做项

- **无人物/NPC 模型**：第一人称观景，塔/门/灯/石阵为主角；「守塔人」「归人」以灯、塔影、文案暗示（不出现角色）。
- **无后处理 bloom**：发光均为 additive 光晕/光柱/自发光贴图模拟（性能考虑）。
- **`deep` 的旧门**在起始机位被左侧立石半遮，只露檐角与暖光；走到阵前即可看清（「秘处」刻意隐蔽）。如验收要求起始机位就完全看清，可再移石/挪门。
- **移动端竖屏**：每景约 3/4 个标签在首屏内（fov 加宽后仍受竖屏水平视角限制），其余拖动可见；不影响点击与观景。
- **音效**：WebAudio 程序化，默认关；无环境音乐、无 mp3。
- **`?from=` 被忽略**：入口带 `?from=index|scenes` 均不影响按钮与 Esc；Esc 一律回 `./scenes.html?scene=map`。
- **旧八景**：`sj_gate_*` 等旧 id 与旧截图已删除；旧存档中的旧 `obs` 条目保留但不计进度。
- **`docs/SHIJING.md` 文件名**：历史原因保留（内容为后山秘境）；如需更名请 lead 在文档索引处一并改。
- 截图仅 5 景桌面 + 2 张移动端（未逐景截移动端；观景笺/观景录浮层未单独截图，均由 CDP 文本断言覆盖）。

## 九、接线状态（lead 侧，已就绪，无需再改本页）

- 标题页 `#menu-shijing` → `./shijing.html?from=index`（`src/main.js`）。
- 游戏内 `更多 → 后山秘境` `#btn-shijing` → `./shijing.html?from=scenes`（`src/scenes.js`）。
- 舆图/秘境面板入口 → `./shijing.html?from=scenes`（`src/data_mind.js` 等，lead 已验证）。
- `scripts/publish.sh`：自动 `node scripts/build-shijing.mjs`、复制 `dist/shijing.html`+`dist/shijing.js` 到 `dist-share/`、字体 `NotoSerifSC-subset.woff2` 随发布树同步。
- 本页 `回舆图` = `./scenes.html?scene=map`（舆图页）、`回标题` = `./index.html`；降级/无 JS 时同样回舆图。
- `docs/` 手册如需提及本页，请以「后山秘境（纯代码 3D 第一人称五景，`shijing.html`）」表述。
