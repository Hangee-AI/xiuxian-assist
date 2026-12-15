# 交给别的 AI 改之前，先看这一份

这份是**给其他 AI 的开工说明**。你把下面「一、可以直接粘给 AI 的开场白」整段复制给另一个 AI，它就能动手改，不会把项目改坏。

---

## 一、可以直接粘给 AI 的开场白

```
我在做一个仙侠网页 Demo（参赛用），项目根目录：
C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu

请你先只读这三个文件，不要立刻改：
  panorama.html            —— 全景页（可拖动环视）
  src/pano.js              —— 全景页的全部逻辑
  src/scenes.js            —— 舆图页 / 2D 面板的全部逻辑

技术栈：原生 JS + three.js（npm 包，已装好），esbuild 打包，无框架。
构建命令（Windows，必须用这个 node 路径）：
  set NODE=C:\Users\18007\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe
  %NODE% scripts\build-viewer-test.mjs      ← 打包 src/pano.js → dist/pano.js 等
  set NO_OPEN=1 && %NODE% scripts\serve.mjs ← 起本地服务 http://127.0.0.1:5173

铁律（违反会毁文件或毁页面）：
1. 含中文的源码文件（src/*.js、*.html、docs/*.md）只能用「写文件/编辑」工具改，
   绝不能用 PowerShell 的 Get-Content/Set-Content 或 cmd 重定向去改写——会把 UTF-8 中文写成乱码。
2. 全景图必须是 2:1 等距圆柱（宽=高×2）。不要裁边去水印，只能用 inpaint 局部修补。
3. 改完必须跑一次 build，并用 scripts/probe.mjs 截图确认控制台没有 uncaught：
     %NODE% scripts\probe.mjs out.png --url "http://127.0.0.1:5173/panorama.html?pano=plaza" --pause --wait 2500
4. 不要动 public/assets/world/ 下的 ply/spz（几十 MB，动了会很慢）。
5. 只改我指定的文件；同一个文件不要两个 AI 同时改。

现在请告诉我你读到的：①全景页是怎么把经纬度热点投影到屏幕上的；②舆图页的场景数据结构长什么样。
（等我确认后，我再给你具体任务。）
```

> 最后那句"先告诉我你读到什么"很重要——**先让它复述结构，再让它动手**，能挡掉 80% 的乱改。

---

## 二、并行分工怎么分（关键）

不要几个 AI 改同一个文件。按**文件所有权**分：

| AI | 只能改这些 | 典型任务 |
|---|---|---|
| A（全景） | `src/pano.js`、`panorama.html` | 加交互点、彩蛋、视角逻辑、HUD |
| B（舆图/玩法） | `src/scenes.js`、`scenes.html`、`src/spirit.js` | 舆图热区、五个小游戏、灵根数值 |
| C（内容） | `docs/*.md`、`public/assets/prompts/` | 提示词、报告书、小红书文案、视频脚本 |
| D（工程） | `scripts/*.mjs`、`package.json` | 构建、探针、打包 |

**禁止**：A 和 B 同时改 `src/scenes.js`；任何两个 AI 同时跑 `build-viewer-test.mjs`（会抢 dist 目录）。
协调办法：改之前先 `git status` 看一眼，改完立刻 `git add -A && git commit`。

---

## 三、给它们的"上下文最小集"

别的 AI 没有我们这一路的记忆，所以每次给任务时带上这四条：

1. **文件路径**（绝对路径，别只说文件名）。
2. **入口 URL + 参数**：`panorama.html?pano=plaza`、`scenes.html?scene=map`。
3. **验收方式**：一张截图 + 控制台无报错（可用 probe.mjs 生成）。
4. **不要碰什么**：列出禁区文件。

---

## 四、项目现状速查（可以贴给 AI）

```
形态：入场视频 → 山门全景 → 叩门 → 宗门舆图 → 点地点 → 该地点全景 → 交互点 → 2D 小游戏
已通：全景拖动环视、热点投影与点击、白雾转场、灵根系统、炼丹/剑冢/秘境/渡劫四个面板、广场全景
待做：其余五个地点的 2:1 全景；藏经阁内部全景；彩蛋机制（隐藏点/条件点）；LuxReal 片头；打包与报告书
存档：localStorage['lingxu.save.v1']，字段 { merit, done:{gate,alchemy,sword,realm}, spirit, sword, tribulation }
```

## 五、常见坑（提前告诉它们）

- `Animation`/`AnimationMixer` 在 `@manycore/aholo-viewer` 里不是顶层导出，要用 `Animation.AnimationMixer`。
- 该包的 URL 必须绝对：`new URL(p, location.href).href`。
- probe.mjs 传 URL 时 `#hash` 会被当查询参数丢掉 → 一律用 `?scene=`。
- 全景热点坐标是 `lon/lat`（弧度），校准方法是：`?look=lon,lat&fov=100` 放大视野截图，再按「横向约 975px/rad、纵向约 460px/rad」反推。
- 浏览器会缓存旧图：换图后要 `Ctrl+Shift+R`，或者在 URL 后加 `?v=2`。
