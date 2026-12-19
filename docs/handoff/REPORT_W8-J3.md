结论：PASS（三锚点巨构 + 四类 3D 破坏 + 同一构建链 + 两视口截图/门禁/单记账复验均通过；J4 五技能与落地 CG 不在本卡，见 J4 报告）

# REPORT W8-J3 · 风回原三锚点巨构 + 3D 破坏

> 日期：2026-12-19 · 卡：R-21 W8-J3（风回原 3D 加法）
> 基线：`origin/deliver/W8-J2` tip `4d7d261`（基于 H1 `9425738` + H3 `cf6db22`）
> 分支：`deliver/W8-J3`（从 `origin/deliver/W8-J2` 拉出）；实现 commit 见分支 tip
> 未 force、未推 main / `lingxu/integration`、未改版本号。

## 1. 改了什么

| 文件 | 改动 |
|---|---|
| `src/petal3d/anchors.js`（新增） | 三处程序几何巨构（零外挂资源）：**山门云阶**（72 级盘旋云阶抬到 112m，顶上有 51m 山门剪影 + 暖光门洞 + 云带/灯柱/远望光柱，可飞越/绕行）；**剑冢万剑**（中央 54m 巨型断剑 + 1280 口实例化插地残剑阵列 + 悬浮残片 + 冷蓝符文；靠近 170m 内抬升低鸣 `setHum` 与微光）；**后山三界门**（位于 `-560,-700` 后山，三道 40×54m 层叠门框，暖 3200K / 青 5200K / 冷 8200K 各自光幕、雾气、光柱；穿门触发色温/雾距/曝光覆盖，9s 衰减） |
| `src/petal3d/destruction.js`（新增） | 四类可破坏物：树 / 石 / 木桩 / 残剑，实例化铺在花甸、山门、剑冢、三界门、渡劫台；`hitSphere` / `hitSegment` / `ram` 统一命中 API，撞角、炮击、技能共用；碎裂物 InstancedMesh 抛射 + 重力/落地回弹/旋转；破坏处留浅坑（暗盘 + 坑沿，环形缓冲）。上限：普通 164 物 / 240 碎片 / 48 坑，`?q=low` 减半为 80 / 120 / 24；碎片与坑满额回收，破坏物 32s 后重生 |
| `src/petal3d/audio.js` | 新增 `setHum(level)`（55/82.5/110.7Hz + 带通噪声，靠近剑冢低鸣）与 `playThud(strength)`（破坏/撞击低频闷响）；`audioInfo()` 增加 `hum/humLevel` |
| `src/petal3d/main.js` | 接入 `Anchors` / `Destruction`；撞角在 `updateFly` 命中并反馈；新增 `F` / 触屏「炮」直线灵光弹（0.55s 冷却，可破坏目标）；主循环处理三界门事件、雾气/色温覆盖、`setHum`、破坏更新；小地图新增三种不同锚点图标（云阶横阶 / 竖剑 / 三门框）；调试口补 `anchors/destruction/fireCannon/teleport/tick/freeze` 与状态字段（仅 `?debug`/`?auto`） |
| `petal3d.html` | 新增触屏「炮」按钮（`data-touch="cannon"`，56×56，≥44px；桌面 `F`），帮助/首页提示补炮击说明 |
| `docs/review/r21/J3/` | 1920×1080 与 390×844 各一套截图（三锚点各 2 张、破坏前后各 1 组）、锚点/破坏状态 JSON、门禁日志、单记账复验 |
| `scripts/build-petal3d.mjs` | 未改：新模块由 `src/petal3d/main.js` 自动进同一条 esbuild 构建链；无运行时下载、无新增外部资源 |

产物：`node scripts/build-petal3d.mjs` → `✓ dist/petal3d.html + dist/petal3d.js (1592 KB)`（J2 基线 1543–1544 KB，**+48 KB**）。

## 2. 三锚点与地图识别

- **山门云阶**（`-140, 640`）：从地面盘旋到 112m 的 72 级石阶 + 云带 + 阶边灯柱，顶上 51m 山门剪影（双柱、三重檐、暖光门洞、光柱）。无碰撞阻挡，可从侧面/上方飞越或绕行；小地图为三道阶梯横线图标。
- **剑冢万剑**（`640, -260`）：中央 54m 断剑（四棱锥台剑身、断口残锋、焦黑横裂、冷蓝符文）+ 1280 口实例化残剑 + 8 片悬浮残片；距中心 170m 内 `hum` 抬升（实测 `0.60/0.71`），`audio.hum` 0.206；小地图为竖剑图标。
- **后山三界门**（`-560, -700`）：三道门框沿山道层叠，暖/青/冷三色光幕与雾气；穿门实测 `gateTint=2`、`atmoStrength=0.77`、雾距 `159/824`（默认 260/1250）、曝光 `0.923`，低语提示「入 · 玄霜 · 冷（8200K）」；小地图为三竖框图标。
- 三处均为立体几何（非贴片），远处有光柱/巨构剪影；小地图图标与地标点同屏可辨。

## 3. 3D 破坏实测

- 四类目标：`tree-*` / `rock-*` / `post-*` / `sword-*`，普通档共 164 个；`?q=low` 共 80 个。
- 触发器：撞角（速度 ≥12，低空擦过树/石/木桩/残剑）、炮击（`F` / 触屏「炮」）、技能（J4 接入同一 `hitSphere/hitSegment`）。
- 命中后：对应实例清零、碎片按材质（木/石/钢）抛射、留浅坑、粒子爆散 + `playThud` + 轻微镜头顿挫；实测炮击 1 发：`destroyed 0→1`、`alive 164→163`、`fragActive 10–11`、`craterNext 1`（见 `shots/anchors-destruction.json`）。
- 回收：碎片/浅坑固定环形缓冲（普通 240/48，低端 120/24），破坏物 32s 后重生；无逐帧分配新几何/材质，低端容量减半。

## 4. 证据路径（`docs/review/r21/J3/`）

| 证据 | 路径 |
|---|---|
| 1920×1080 三锚点各 2 张 | `shots/1920/anchor-cloudstair-{1,2}-1920.png`、`anchor-swordtomb-{1,2}-1920.png`、`anchor-threegate-{1,2}-1920.png` |
| 1920×1080 破坏前后 | `shots/1920/destruction-before-1920.png`、`destruction-after-1920.png` |
| 390×844 三锚点各 2 张 | `shots/390/anchor-cloudstair-{1,2}-390.png`、`anchor-swordtomb-{1,2}-390.png`、`anchor-threegate-{1,2}-390.png` |
| 390×844 破坏前后 | `shots/390/destruction-before-390.png`、`destruction-after-390.png` |
| 锚点/穿门/破坏状态与 390 按钮热区 | `shots/anchors-destruction.json`（390 按钮均 56×56 或更大，含「炮」56×56；无溢出 390/390、844/844） |
| 门禁日志 | `gates/node-check.log`、`validate-content.log`、`release-check.log`、`test-yujian.log`、`test-yujian-duel.log`、`build-petal3d.log` |
| 单记账复验 | `gates/reward-test.txt`（8 PASS / 0 FAIL） |

## 5. 命令结果

```text
$ node --check src/petal3d/main.js && node --check src/petal3d/anchors.js && node --check src/petal3d/destruction.js && node --check src/petal3d/audio.js
NODE_CHECK_OK

$ node scripts/build-petal3d.mjs
✓ dist/petal3d.html + dist/petal3d.js (1592 KB)

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2（基线旧账）
全绿：内容校验通过（退出码 0）

$ node scripts/release-check.mjs
63 PASS / 0 FAIL · 全部通过
# 说明：干净 clone 无 dist；本地按既有构建脚本生成 dist 后运行（vite build + build-yujian + build-viewer-test + build-shijing + build-split + slim-dist + build-petal3d），dist 与根 yujian.js/petal3d.js 等生成物均未提交。

$ node scripts/test-yujian.mjs
J-01 云游接入：PASS 39 · FAIL 0

$ node scripts/test-yujian-duel.mjs
W7-D2 云游斗法：PASS 63 · FAIL 0

$ node /tmp/reward_test_r21.mjs（单记账复验）
{"pass":8,"fail":0}
```

## 6. 已知残留 / 未做项

1. **J4 未做**：五技能（九剑 / 斩空诀 / 七十二剑 / 翻天印 / 万剑归一）、落地 CG 在 J4 分支完成，本卡未铺开。
2. **性能未在本卡立 3D ready 指标**：本机无 GPU（SwiftShader）；J4 报告会分别给出 FCP 与 3D ready 实测，并如实标注未达标项。
3. **破坏证据取景**：山门附近已有 GateZone 的高模写实树/石（基线既有），破坏前后截图背景中会看到这些既有资产；目标木桩消失、浅坑/碎片/爆光可见。
4. **三界门雾气为屏幕空间雾色/雾距覆盖 + 门内雾气精灵**，不是体积雾；低端机不额外加后处理。
5. 巨构均为程序几何（实例化剑/台阶 + 少量精灵），未新增任何外部资源文件或运行时请求。
