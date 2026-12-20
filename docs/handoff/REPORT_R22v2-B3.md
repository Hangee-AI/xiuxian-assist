# REPORT_R22v2-B3 · 后山/心渊动作绑定与实机验证（R-22 v2）

- 分支：`deliver/R22v2-B3`（基于 `deliver/R22v2-B2` @ `f219ede`；基线 `main` @ `0484be026326c7b404e10212865b026d8585c7db`）
- 原则：按 `src/abyss/hero.js` 现有方案执行 —— Mixamo 22 主干骨 + `ualanim.json` 局部旋转轨道 + `AnimationMixer`；**不另起骨架、不改出招/施法/闪避参数与手腕双骨 IK**。
- 环境：无头 Firefox 软件 WebGL（约数 fps），所有帧率相关表现不代表真机；测试/录屏以调试 tick 确定性推进（见 `scripts/r22v2/evidence/`）。

## 1. 骨架与 clips 核对

五角色 GLB 均：22 主干骨（`mixamorig:Hips/Spine/Spine1/Spine2/Neck/Head/Left|Right Shoulder|Arm|ForeArm|Hand/UpLeg|Leg|Foot|ToeBase`），rest pose 与 `public/assets/models/heromask-lite.glb` 最大矩阵差 `1.37e-5`。完整核对见 `docs/review/r22v2/B3/audit.json` 与 `node scripts/test-r22v2-chars.mjs`（ALL PASS）。

### 主角 `protagonist.glb`（20 clips，首 clip = `idle`）

| GLB clip | 来源 / 映射 | 时长(s) | 说明 |
|---|---|---|---|
| `idle` | `ualanim: Idle_Loop` | 2.50 | 后山/心渊默认待机 |
| `walk` / `run` / `sprint` | `Walk_Loop` / `Jog_Fwd_Loop` / `Sprint_Loop` | 1.33 / 0.93 / 0.67 | 后山步态层按骨名绑定；心渊走跑同源 |
| `Sword_Regular_A/B/C` | 同名 `ualanim` | 0.43 / 0.53 / 2.00 | 轻击三段 |
| `Sword_Heavy_Combo` | 同名 | 4.33 | 重击 / CAST_R |
| `Sword_Regular_Combo` / `Sword_Idle` / `Sword_Block` / `Sword_Dash` | 同名 | 3.00 / 1.67 / 1.23 / 1.57 | 备选剑术片段 |
| `CAST_Q` | `Spell_Simple_Shoot` | 0.50 | 与 `CAST_Q` 定义一致 |
| `CAST_E` | `Sword_Regular_C` | 2.00 | 与 `CAST_E` 定义一致（0.35→0.95 段） |
| `CAST_R` | `Sword_Heavy_Combo` | 4.33 | 与 `CAST_R` 定义一致（2.05→3.78 段） |
| `dodge` | `Roll` | 1.47 | 与 `dodge` 定义一致（0.08→0.85 段） |
| `Hit_Chest` / `Hit_Head` / `Hit_Knockback` / `Death01` | 同名 | 0.33 / 0.40 / 0.83 / 2.37 | 受击/死亡 |

### NPC 动作（每人 2–4 个本体动作；守塔人与门卫复用 `Sword_*`）

| 角色 | clips | 编排说明 |
|---|---|---|
| `tower-keeper.glb` | `idle` / `look` / `salute` / `guide` / `Sword_Regular_A` / `Sword_Regular_B` / `Sword_Regular_C` | 左臂取 `Idle_Shield_Loop` 持盾；右臂两骨 IK 逐帧锁在灯杖握点；look=头/胸转望；salute=举杖+颔首（2.37s）；guide=`Walk_Formal_Loop`+持杖引路；Sword_* 直接复用 |
| `gatekeeper.glb` | `idle` / `look` / `salute` / `guide` / `Sword_Regular_A` / `Sword_Regular_B` | 墨烟漂浮（hips 轻浮 + 身姿前倾）；look 转头/胸；salute=`Interact`（提灯抬手）；guide=`Walk_Formal_Loop`+前倾引路；挂 `Sword_*` 复用 |
| `lantern-maiden.glb` | `idle` / `look` / `salute` / `guide` | 双臂两骨 IK 逐帧对齐 `Spine1` 上的石灯握点（随呼吸/转身微动）；salute=举灯欠身；guide=`Walk_Formal_Loop` 捧灯引路 |
| `ember-keeper.glb` | `idle` / `look` / `salute` / `guide` / `Sword_Regular_A` | 右臂两骨 IK 逐帧握铁灯杆；salute=举杆颔首；guide=`Walk_Formal_Loop`+持杆引路 |

## 2. 出招参数 / 手腕 IK 未改证明

- `src/abyss/hero.js` 相对 `main` 仅 1 处改动：`HERO_URL` 由 `./assets/hero.glb` → `./assets/backhill/char/protagonist.glb`。归一化该 URL 后与基线逐字节一致（`docs/review/r22v2/B3/hero-param-parity.json`）。
- 运行时逐项读到与基线完全一致的参数（见 `docs/review/r22v2/B3/runtime-test.log`）：
  - 轻击 A/B/C：`0.43/0.2`、`0.53/0.28`、`0.77/0.5`，clip `Sword_Regular_A/B/C`，C 段 `clipTo=1.17`；
  - 重击：`dur 1.02 / hitAt 0.51 / clip Sword_Heavy_Combo / clipFrom 2.05 / clipTo 3.78 / clipSpeed 1.2`；
  - `CAST_Q`：`0.38/0.15 / Spell_Simple_Shoot / clipTo 0.5 / speed 1.32`；
  - `CAST_E`：`0.72/0.28 / Sword_Regular_C / 0.35→0.95 / speed 0.83`；
  - `CAST_R`：`1.05/0.38 / Sword_Heavy_Combo / 2.05→3.78 / speed 1.72`；
  - `dodge`：`0.40 / Roll / 0.08→0.85 / speed 1.7`。
- 手腕双骨 IK：新骨架下 `_armLen/_foreLen` 均正确求解，clip 让位时 `_poseArms()` 能产出 `_ikPose`（运行日志「手腕双骨 IK 轨迹可在新骨架生效」）；正常出招仍由 UAL 片段驱动，与旧角色行为一致。

## 3. backhill / abyss 实测（`docs/review/r22v2/B3/runtime-test.log`）

- **backhill**：主角新模 `backhill/char/protagonist.glb`，22 骨，20 clips；三位故人与旧影模型/动作/名牌接入；旧影独立站位（`-4.0, 20.8`，避开试剑坪）。
  - 走动 / 疾行：位移通过；试剑坪按 `t` → 契约 → `acceptPact` 开战通过；
  - 出招/连段：`cast('J')` 连按可接上、命中敌人掉血；
  - 闪避：`cast('SPACE')` 进入 `D` 姿态；受击：站桩后 `hp` 下降/`hitsTaken` 增长；
  - NPC：走近 `look` → `salute` 行礼 → 回落 `look` → `guide` 引路 → 远离 `idle` 全部通过；旧影 `look/salute/guide/Sword_Regular_B` 通过。
- **abyss**：`hero.glb` 由 `assets/backhill/char/protagonist.glb` 替换（非旧模 fallback）；22 骨 + 手腕 IK 关键骨就绪；走动、A→B→C 连段、重击、Q/E/R 施法、闪避、受击、命中敌人掉血全部通过。
- 汇总：**55/55 PASS**（`runtime-test.log` 末尾 SUMMARY）。

## 4. 证据

- 截图（1920×1080 与 390×844）：
  - `docs/review/r22v2/B3/shots/abyss-combo-1920.png` / `-390.png`、`abyss-heavy-1920.png`、`abyss-cast-q-1920.png`、`abyss-cast-e-1920.png`、`abyss-cast-r-1920.png`、`abyss-dodge-1920.png`、`abyss-hit-1920.png`、`abyss-cast-390.png`
  - `docs/review/r22v2/B3/shots/backhill-trial-combo-1920.png`、`backhill-trial-dodge-1920.png`、`backhill-trial-hit-1920.png`、`backhill-trial-390.png`
  - B2 交付的模型 1920/390 与 backhill 五角色实机图同样作为绑定验收证据（`docs/review/r22v2/B2/`）
- 录屏（1280×720，30fps mp4；软件渲染，逻辑以调试 tick 保真推进）：
  - `docs/review/r22v2/B3/video/backhill-walk-npc-trial-1280x720.mp4`（57.0s，7.46 MB：出生→走动→故人/旧影动作→试剑坪出招/受击）
  - `docs/review/r22v2/B3/video/abyss-walk-combo-cast-dodge-1280x720.mp4`（60.0s，7.25 MB：走动→A/B/C 连段→重击→Q/E 施法→闪避→受击→缠斗）
- 骨骼/clips/面数/贴图核对：`docs/review/r22v2/B3/audit.json`、`docs/review/r22v2/B2/models/audit.json`
- 复现脚本：`scripts/r22v2/`（建模/烘动画/审计）、`scripts/r22v2/evidence/`（viewer + 截图 + 录屏 + `test_gameplay.py`）

## 5. 门禁

- `node --check`（hero.js / main.js / build-*.mjs）：通过
- `node scripts/validate-content.mjs`：通过
- `node scripts/test-r22v2-chars.mjs`：ALL PASS
- `node scripts/test-yujian.mjs` / `test-actions.mjs` / `test-entry-guides.mjs` / `test-yujian-duel.mjs` / `test-duel.mjs` / `test-save.mjs`：通过
- `node scripts/release-check.mjs`：14 项 FAIL **基线既有**（公开镜像缺 `yujian.js` 与 8 张结局 CG；与本次角色/绑定无关）
- `test-sw-nav.mjs`（缺 `dist-share/`）、`test-w7-j00.mjs`（基线 `yujian.html` 头部）：基线既有，与本次无关

## 6. 已知残留 / 未做 / 待 lead 定

1. **NPC 动作是 ualanim 基础上的二次编排**（转望/行礼/引路/持物 IK），动作幅度克制；如要更丰富的角色表演（专属行礼、登阶步态），需要额外动捕或手 K，不影响现有接口。
2. 守塔人/门卫复用 `Sword_*` 时，灯杖/圆盾随右手/左臂一起动（未做“盾牌脱手”过渡）；试剑坪里 NPC 不参与战斗，仅作动作播放与复用验证。**待 lead 定**：后续是否让守塔人/旧影进入实际战斗 ai。
3. 旧影为半透明材质；后山实机下与雾/灯火叠加后偏亮、墨烟感弱于概念稿（深度排序/透明叠加未专门定制 shader）。**待 lead 定**：是否接受当前半透明墨烟方案，或改为不透明墨青 + 外置烟粒子。
4. backhill 里 `hero-anim.json` 仍带手指骨轨道（53 轨），新主角只有 22 骨，控制台会有少量 “No target node found” 警告（不影响动作/命中；如需零警告可在 `buildUalClips` 过滤不存在的骨）。
5. 录屏为无头软件渲染低帧率 + 调试 tick 确定性推进；1920×1080 截图为真实游戏画面，录屏为 1280×720（为在软件渲染下控制文件体积与时长）。
6. `release-check` 的 14 项基线失败（缺 `yujian.js` / 结局 CG）需由基线/其他任务补齐后才能真正全绿；本次未触碰相关文件。
