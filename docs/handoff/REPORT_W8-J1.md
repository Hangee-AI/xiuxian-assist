结论：部分 PASS（J1 范围项全部完成并留证：五景初始机位回 12-14 基线、三段落对照、前景遮挡、20 观景点/观景笺、scenes→shijing→回舆图、390 触控、门禁；唯一未能在此环境证明的是 3D 场景 ready ≤2.5s——无 GPU 的 SwiftShader 下 loadMs=11.4s，首帧 FCP=1.45s，见 §5）

# REPORT W8-J1 · 后山秘境回退到 12-14 五景基线

> 日期：2026-12-19 · 卡：R-21 J1（1.0-rc.3 后山秘境回退 + 收口）
> 基线：`origin/deliver/R21-H1` tip `9425738baa43417068cc4cb67c5ebbebb0d70ed0`
> 分支：`deliver/W8-J1`（从 H1 拉，未 force、未推 main / lingxu/integration、未改版本号）
> 实现/证据 commit：`4bc93c306226dd8e5bce55bad8ebbb0b48eeb0eb`（随后仅追加本报告的回填 commit）

## 1. 改了什么（文件边界内）

| 文件 | 改动 |
|---|---|
| `src/shijing/backmount.js` | ① 五景 `ctx.layout` 初始机位精确回 12-14 基线（见 §2）；② 新增 `foregroundMask()`：在每景镜头两侧放草叶/蕨草 billboard（用既有 `b.leaf` 贴图）+ 贴地薄雾，遮住近景粗模边缘，不挡中景与 20 个标签 |
| `src/shijing.js` | 开场背景 404 修复：`realm-v3-960.webp`（不存在）→ `./assets/pano/realm.jpg`（旧场景图，H1 白名单口径） |
| `shijing.html` | 新增 `#dof` 极轻边缘景深压暗层（纯 CSS 径向渐变，不虚 UI、不做 backdrop-filter，避免软渲染掉帧） |
| `docs/review/r21/J1/` | 五景旧/现/改三段对照、1920/390 截图、玩家路径录屏、走查/触控/计时/门禁日志 |

未动：`src/data_ledger*.js`、`src/bgm.js`、`src/audio.js`、`scripts/publish.sh`、`src/prologue.js`、`src/scenes.js`、`index.html`、`src/scenes.js` 入口；未改 20 观景点 id、5 景 key、`?q=` 档位、`__shijing` API、存档 key。

## 2. 五景初始机位（回 12-14 基线，与 `docs/review/shijing/hs-01..05.png` 对齐）

| 景 | spawn (x,z) | look (x,y,z) | eye | rc.2（改前） |
|---|---|---|---|---|
| back 山坳 | `[0.6, 16.0]` | `[0.0, 2.5, -7.0]` | 1.68 | `[0.6,15.0] / [0,3.0,-7] / 1.64` |
| abyss 心渊 | `[0.5, 12.9]` | `[0.0, 2.7, -6.8]` | 1.68 | `[0.5,13.6] / [0,5.0,-6.8] / 1.66` |
| grove 雾林 | `[0.5, 11.6]` | `[0.1, 2.35, -3.4]` | 1.68 | `[0.4,12.2] / [0.15,2.55,-3.4] / 1.66` |
| burn 烬灯 | `[0.4, 10.8]` | `[1.1, 3.2, -5.6]` | 1.68 | `[0.4,10.4] / [1.1,4.0,-5.6] / 1.64` |
| deep 石阵 | `[0.4, 11.6]` | `[0.0, 2.7, -6.0]` | 1.68 | `[0.4,10.8] / [0,3.3,-6.0] / 1.66` |

- 机位值来自 `7fecced^:src/shijing/backmount.js`（W7-B6 改机位之前），与 `hs-01..05.png` 参考图同机位。
- 画质档：`?q=high` 桌面默认（实测无参访问 `quality=high`），390 竖屏自动 `mid`；`?q=low` 兜底保留。
- 遮挡：五景均新增近景草叶/蕨草 + 低雾（`foregroundMask`），配合既有雾/光柱/水/石灯/远山与 `#dof` 边缘压暗；参考图原有的低模前景不再裸露在近景中心。

## 3. 保留项与玩家路径实测

- 20 个观景点与观景笺完整保留：`__shijing.pointIds.length=20`，五景 `pointsOn`（1920）=4/4/4/4/4。
- 走查（`docs/review/r21/J1/walkthrough-log.json`，`scenes.html?scene=map` 种子档年 76）：
  1. 舆图 →「更多 → 后山秘境」→ `shijing.html?from=scenes#back`（`quality=high`，4 点）；
  2. 五景切换 back→abyss→grove→burn→deep，各景 `on=4`；
  3. 回山坳、点 `sj_back_1` 标签 → 观景笺「三界门径 · 三道门」→「入账道行 +2 · 药 +1　已记入命簿。」，进度 0/20→1/20，merit 128→130；
  4. 观景录：`已观 1 / 20`，5 景分组共 20 行；
  5. 点「回舆图」→ `scenes.html?scene=map`；
  6. 再次进入 `shijing.html?from=scenes`：进度仍 1/20、merit 130、年 76（存档不丢）。
- 390 触控（`mobile-check.json`，`?q=mid`）：无横向溢出（390/390），拖动 yaw 0.03→-0.22，切景 `abyss`，点标签开笺「心渊 · 深潭」，观景录可开；无 console/page error。
- 404 修复：开场图 404 已清；走查中仅剩基线既有 `assets/npc/w7/aheng-jing.webp` 与 `abyss.html`/`petal2d.html` 探测 404（J1 未改这些文件，见 §6）。

## 4. 证据路径（`docs/review/r21/J1/`）

| 证据 | 路径 | 说明 |
|---|---|---|
| 五景三段对照 | `compare/compare-hs-01-back-old-rc2-after.jpg` … `compare-hs-05-deep-old-rc2-after.jpg` | 每张：上=旧版 12-14 参考（`old-hs-*.png`）/ 中=现版 rc.2（`rc2-*.png`）/ 下=改后（`after-*.png`） |
| 原图留档 | `compare/old-hs-0*.png`、`compare/rc2-*-1920x1080.png`、`compare/after-*-1920x1080.png` | 同机位 1920×1080 |
| 改后 1920 | `shots/1920/after-{back,abyss,grove,burn,deep}-1920x1080.png` | 1920×1080 |
| 改后 390 | `shots/390/after-{back,abyss,grove,burn,deep}-390x844.png` | 390×844（mid） |
| 玩家路径录屏 | `walkthrough-shijing.mp4` | 51.8s（原 207s 4× 加速），1280×720：舆图→更多→后山→五景→观景笺→观景录→回舆图→重进存档验证 |
| 走查日志/截图 | `walkthrough-log.json`、`walkthrough-01/02/04/05-*.png` | 含进度/道行/存档断言 |
| 390 触控 | `mobile-check.json`、`shots/390/after-card-390x844.png`、`after-journal-390x844.png` | 拖动/切景/观景/观景录 |
| 计时 | `timing.json` | 1920 FCP 1452ms / 390 FCP 540ms；1920 3D `loadMs=11423`、390 `5874`（SwiftShader） |
| 校验记录 | `verify-after-1920.json`、`verify-after-390.json`、`verify-rc2-1920.json` | 各景 `pointsOn`/render calls/无报错 |
| 门禁 | `gates/node-check.log`、`validate-content.log`、`release-check.log`、`test-shijing.log` | 见 §5 |

## 5. 命令结果

```text
$ node --check src/shijing.js && for f in src/shijing/*.js; do node --check "$f"; done
NODE_CHECK_OK

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2（基线旧账：标题重名「丹房起火」、LEDGER_RETURNS.med 第一幕）

$ node scripts/release-check.mjs
63 PASS / 0 FAIL · 全部通过（H1 基线 63 PASS 保持一致）

$ node scripts/test-shijing.mjs
===== 125 PASS / 0 FAIL =====
```

构建：`node scripts/build-shijing.mjs` → `shijing.js(3783 KB) · dist/shijing.js(2525 KB) · dist/shijing.html(52 KB)`；`npx vite build` + `build-split` + `build-viewer-test` + `slim-dist` 后跑门禁。

## 6. 已知残留 / 未做项

1. **首帧/加载口径**：页面首帧（FCP）1920=1452ms、390=540ms，满足 ≤2.5s；但 3D 场景构建+首渲 `loadMs` 在本机无 GPU 的 headless SwiftShader 下 1920=11.4s、390=5.9s（W7-B6 改前同环境 1440 基线 11.99s，量级持平；真机 GPU 未在此环境验证）。未虚报为 ≤2.5s。
2. **基线既有 404**：`assets/npc/w7/aheng-jing.webp`、`abyss.html`、`petal2d.html`（J1 dist 未构建/未包含，不属 J1 文件边界）。
3. **390 标签可见数**：back 2、abyss 2、grove 4、burn 1、deep 4（与 12-14 / W7-B6 基线一致；竖屏可拖动环视到达其余点）。
4. **J3/J4 未做**：三锚点巨构、3D 破坏、五技能、落地 CG 属 J3/J4，本卡未铺开。
5. 未新增/修改任何版本号、路由、存档 key；未推 main / lingxu/integration；未 force。
