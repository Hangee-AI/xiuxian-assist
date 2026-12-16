# WIP：云游（3D 御剑）草稿说明 · `wip/yujian-draft`

2026-12-16 23:40 · lead 的**未完成草稿**。用户 23:18 指示「先不要你改代码，给方案我去让别的 AI 助手先做做看」→ lead 停止写代码；本分支只作参考，**未构建、未实机验证、不进 main、不发布**。执行方案见 `docs/handoff/PLAN_YUJIAN_FOR_ASSISTANTS.md`。

## 分支与文件
- 分支：`wip/yujian-draft`（基于 `dc8745d`，只多这 3 个新文件；不碰主游戏任何文件）
- `src/yujian/fx.js`（~17KB）：
  - `class FX`：`burst(x,y,z,o)` 粒子爆发、`debrisAt(x,y,z,o)` 碎块、`ring(x,y,z,o)` 冲击环、`flash(x,y,z,o)` 闪白、`lightning(...)` 闪电、`update(dt, camera)`。
  - `class Sound`：WebAudio 合成音效（`slash()`、`dash()`、`thunder()`、`boom()`、`splash()`、`chime()` 等）。
  - 自写 shader（Points 粒子；InstancedMesh 碎块）；无外部贴图/音频。
- `src/yujian/hero.js`（~19KB）：
  - `Ribbon`（verlet 飘带，5 条）、`Trail`（拖尾，最大 16 段）、`class Hero`（低模剑修：袍/裙摆/双臂/双腿/头/发/发带/剑；风雷翅 wing group；`update(dt, time, {pos,yaw,pitch,roll,speed,sprint,trailOn,trailColor,turn})`）。
- `src/yujian/world.js`（~43KB）：
  - 高度场：`SIZE=360, SEG=128, HALF, CELL`；`ROUTE_INFO`；`buildWorld({renderer,mobile,shadow})` 返回 `{...}`；`LANDING`（落点）。
  - 三段：山门·云阶 / 剑冢·万剑 / 后山·三界门+心渊塔；使用 `src/shijing/{kit,props,fx}` 的 `addRoof/addPlaque/addBanner/addStoneLamp/addLantern/addPine/addBroadTree/addRock/addStepFlight/addRailing/addSword/addChain/addGlowSprite/addLion/addStele/addSky/addMountainRing/addMist/addCloudSea/addMotes/addWater/addPoint/addBaguaArray`。
  - 地形顶点色/焦痕、草实例、水面、可破坏小件清单（草稿级）。

## 已知待核对 / 待修（build 前必须先看）
1. `node --check src/yujian/*.js` 未跑（草稿可能语法/引用问题）。
2. `fx.js` 选项形状以 `src/shijing/fx.js` 实际签名为准：`addMist` 的 `y/size` 为数组、`addCloudSea` 的 `size` 为数组、`addMotes` 的 `area` 为数组、`addSky` 的 `sunPow` 默认 1400；`addSky` 会读 `ctx.camera`（main 必须先设 `ctx.camera`）；`addStele` 的 `text` 默认 `true`；`addBaguaArray` 选项（`x,y,z,size,opacity,spin,pulse,tone,tone2,accent,order`）需对照。
3. `buildWorld` 的 `ctx`（`scene/camera/renderer/shadow/mobile/mats/anims/points/labels/sky/...`）按 `src/shijing.js` 的 `makeCtx` 约定；草稿里用 `scene` 直加。
4. 没有 `yujian.html`、`src/yujian/main.js`、`scripts/build-yujian.mjs`、`window.__yujian`、落地 CG、见闻/存档、CDP 测试——这些都在 PLAN §5/§6 里由实现者补。
5. 巨剑 `addSword` 参数（`len/giant/stoneBase/runeGlow`）、`addChain` 的 `from/to` 数组、`addStepFlight` 朝 -z 上升——草稿按此写，未实机验证。
6. 性能：草稿未测 fps/包体；以 PLAN §7 验收为准。

## 建议
- 直接按 `PLAN_YUJIAN_FOR_ASSISTANTS.md` §6 的 J-00A..E 从头实现（推荐；草稿只是 lead 的探索，未必正确）。
- 如要复用：先从本分支拷 `src/yujian/fx.js`（最完整）与 `hero.js`，`world.js` 当作布局参考（需逐项核对上表）。
- 草稿分支不接收合并；正式实现走 `deliver/J-00*`。
