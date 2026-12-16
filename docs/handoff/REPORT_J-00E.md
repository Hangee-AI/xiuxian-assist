# REPORT_J-00E · 云游（3D 御剑）构建 / 发布 / 验收复验

> 2026-12-17 · 分支 `deliver/K-19R` · 基线 `lingxu/integration @ 46e25cf`（J-00 已由 `cae39fd` 合入；含 H-03、A-18F）
> 口径：按 `docs/handoff/PLAN_YUJIAN_FOR_ASSISTANTS.md` §6 的 **J-00E 构建/发布/验收** 卡，在合流后的基线上复跑构建、本地验收、探针与截图，不新增功能、不碰主游戏文件。
> 环境：Linux 沙箱，Node v22.23.4，Chrome 157 headless（无 GPU，SwiftShader 软件渲染）。

## 0. 结论（三行话）

- **已复验通过（独立 slice）**：`src/yujian/*.js` 语法全过；`node scripts/build-yujian.mjs` 成功产出根 `yujian.js`（1.14 MB）/ `dist/yujian.js`（642 KB，gzip 180,884 B ≈ 177 KB）/ `dist/yujian.html`（23 KB）；`publish.sh` 已包含 yujian 构建与 `dist/yujian.{html,js}` 同步；`release-check` 的 yujian 两项在构建后 PASS。
- **CDP 实测**：dist 版 `yujian.html` 就绪（软件渲染 14.1s，页面启动 `loadMs=1893` / `buildMs=1119`）；console error 0、uncaught 0；三区传送、五技能全部施放且破坏生效、见闻 3 点收集、见闻册/第一人称切换、落地 CG（show）→ 点击进入 `shijing.html?from=yujian` 均通过；全程 `lingxu.save.v1` 哨兵不变，仅写 `lingxu.yujian.v1`。唯一 404：`/assets/pano/realm.jpg`（缺图，走水墨退路）。
- **遗留/待 lead 定**：① `assets/pano/realm.jpg` 仍缺（H-03 已有 `public/assets/scenes/realm-v3.jpg`，是否改引用或出正式 CG 图待定）；② `yujian.js` 为构建产物未入库，且 `npm run build` / `build:all` 不包含 `build:yujian`（只有 `publish.sh` 有），清 clone 直接跑 `release-check` 会先报 yujian.js 缺失；③ 真机 GPU 首屏/60fps 仍 BLOCKED（无 GPU）；④ 离线 SW 未缓存 `yujian.html`（见 K-19R 报告 §5）。

## 1. 构建与脚本核对

| 检查 | 命令 | 结果 |
|---|---|---|
| 语法 | `node --check src/yujian/main.js world.js hero.js fx.js` | PASS（4/4，输出 `YUJIAN_SYNTAX_OK`） |
| 云游构建 | `node scripts/build-yujian.mjs` | exit 0：`根 yujian.js 1.14 MB` · `dist/yujian.js 642 KB`（657,015 B，`gzip -c` = 180,884 B）· `dist/yujian.html 23 KB`（23,246 B） |
| 入口替换 | 检查 `dist/yujian.html` | `<script src="./yujian.js"></script>` 已从 `./src/yujian/main.js` 替换；`dist/yujian.html` 存在 |
| 发布接入 | `scripts/publish.sh:44-48, 66-69` | 已含 `node scripts/build-yujian.mjs` 与 `cp -f dist/yujian.html dist/yujian.js dist-share/` |
| 门禁项 | `node scripts/release-check.mjs` | `PASS yujian.html 存在`、`PASS yujian.js 存在 · 1168 KB`（构建后）；整体 exit 1 是其余 3 项（见 REPORT_K-19R §6 #7） |
| 截图 | `docs/review/yujian/01-gate.png … 08-mobile.png` | 8 张均在（J-00 合入物，共 8.8 MB）；本次另抓 `docs/handoff/artifacts/K-19R/j00e-yujian.png`（dist 实测首屏） |

**注意**：`yujian.js` 不在 git 中（构建产物）。清 clone 未跑 `build-yujian` 时 `release-check` 的 `yujian.js 存在` 会 FAIL；`npm run build:all` 未编入 `build:yujian`（`build:shijing`/`build:petal2d` 同样只写在 `publish.sh`）。

## 2. CDP 验收（dist /yujian.html，1440×900）

探针脚本：`docs/handoff/artifacts/K-19R/tools/j00e-probe.mjs`；原始结果：`j00e-yujian-probe.json`；截图：`j00e-yujian.png`。

- **就绪/耗时**：`window.__yujian.ready=true`，墙钟 14.1s（软件渲染）；`state.loadMs=1893`、`state.buildMs=1119`、`fps=0.3`（SwiftShader，**不代表真机**）；初始 `zone=gate`, `pos=[0,2.02,48]`, `energy=100`, `breakablesTotal=48`。
- **console/uncaught**：`consoleErrors=[]`、`exceptions=[]`；网络 404 仅 `/assets/pano/realm.jpg`（进入 shijing 后另有字体 404）。
- **三区传送**：`teleport('gate')` → `pos [0,10.35,69]`；`teleport('sword')` → `[14,12.43,38]`；`teleport('backhill')` → `[0,14.7,-22]`；`state.zone` 均对应。
- **五技能**（每次先 `setEnergy(100)`，施放后 `sim(秒)` 推进）：

| 技能 | 返回 | destroyed | broken | 末次命中 |
|---|---|---:|---:|---|
| `nine` 九剑 | true | 1 | 0 | r=2.6 d=1.2 |
| `slash` 斩空诀 | true | 8 | 6 | r=1.65 d=1.55 |
| `rain` 七十二剑 | true | 20 | 6 | r=4 d=2 |
| `seal` 翻天印 | true | 21 | 6 | r=11 d=3.5 |
| `allsword` 万剑归一 | true | 25 | 6 | 能量 100→11.9，CD 8.3s |

- **见闻/界面**：`spot('gate_arch')`/`spot('giant_sword')`/`spot('three_gates')` 均 true，`seenCount=3`；`journal(true/false)` 开/关正常；`firstPerson(true)` 切换成功。
- **落地 CG → 后山**：`landNow()` → `sim(0.5)` 为 `cgPhase=dive`；`sim(2.2)` 后 `cgPhase=show`、`cgShown=true`、`#cg.className='show'`，题字「后山秘境 · 山坳」；点击 CG 后 `location.href = http://127.0.0.1:5299/shijing.html?from=yujian`。
- **存档隔离**：预置 `lingxu.save.v1={"sentinel":"keep-me","year":16,"hp":100}`，全程操作后**逐字节不变**（`sentinelUnchanged=true`）；`localStorage` 仅多出 `lingxu.yujian.v1`：`{"v":1,"seen":{"gate_arch":true,"giant_sword":true,"three_gates":true},"cgShown":true,"routes":["gate","sword","backhill"],"best":{"seen":3,"broken":6,"lastZone":"backhill"}}`。

## 3. 回归页面（同 dist，详见 REPORT_K-19R §4）

- `index.html` / `scenes.html` / `shijing.html`：无 JS console error / uncaught；`shijing.html` 仅字体 404；`yujian.html` 仅 `realm.jpg` 404。
- 主游戏入口 `yujian.html` 的「回舆图 → `./scenes.html?scene=map`」「回标题 → `./index.html`」链接保留（J-00 合入物核对）。

## 4. 已知限制 / 待 lead 定

1. **性能**：无 GPU 环境只能给软件渲染数据（就绪 ~14s、fps<1），真机中端机首屏 ≤2.5s / 60fps≥50 仍 **BLOCKED**，需 lead 在真机复测。
2. **CG 缺图**：`assets/pano/realm.jpg` 不存在（404），现由 CSS+SVG 水墨山退路承接；H-03 已入库 `public/assets/scenes/realm-v3.jpg`，是否改引用该图或等正式 CG 图，**待 lead 定**。
3. **构建链**：`yujian.js` 未入库；`npm run build:all` 不含 `build:yujian`；`build:all` 自身还因缺 `jindeng.html` 失败（见 K-19R）。建议把 `build:yujian`（及 shijing/petal2d）补进 `build:all`，**待 lead 定**。
4. **离线**：`sw.js` 只预缓存 index/scenes 壳，未缓存 `yujian.html`；断网打开 `/yujian.html` 会回退标题页（K-19R §5 实测）。若要离线可玩云游，需 SW 缓存清单/运行时策略扩展，**待 lead 定**。
5. 未改 `src/yujian/*`、`yujian.html`、`scripts/build-yujian.mjs`、`publish.sh`、`release-check.mjs`；本轮只复验与交付证据。
6. 推送：`git push HEAD:refs/heads/deliver/K-19R` 返回 403（与 K-19R 同一提交），按约定停手未重试；交付走共享目录 bundle。
