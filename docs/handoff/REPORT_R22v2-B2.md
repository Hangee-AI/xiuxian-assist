# REPORT_R22v2-B2 · 后山五角色建模（R-22 v2）

- 分支：`deliver/R22v2-B2`（基线 `main` = `0484be026326c7b404e10212865b026d8585c7db`）
- 概念基准：`B1` 分支 `deliver/R22v2-B1`（`d1a7d280153a72dc41affb08388093c05b891046`）下 `docs/art/character-sheets/` 五张已批三视图 + `NOTES.md`；画风基准 `public/assets/art/w7/keyart-title-16x9.webp`（暗青 + 暖灯火 + 水墨写实）
- 环境：Blender 4.2.3 LTS 无头程序化建模（无美术外包/无手绘贴图）；Chromium/Firefox 无头软件 WebGL 验收，帧率不代表真机。

## 交付物（GLB → `public/assets/backhill/char/<id>.glb`）

| 文件 | 角色 | 面数 / 预算 | 顶点 | 材质 | 贴图 | 大小 | sha256 前 12 位 |
|---|---|---|---|---|---|---|---|
| `protagonist.glb` | 无名剑修（主角） | 10,988 / 40,000 | 6,808 | 10 | 1280×1024 ×3（base/normal/ORM） | 2.15 MB | 见 `audit.json` |
| `tower-keeper.glb` | 守塔人（心渊塔） | 12,002 / 20,000 | 7,548 | 9 | 1280×1024 ×3 | 1.89 MB | 见 `audit.json` |
| `gatekeeper.glb` | 旧影（三界门守门） | 8,548 / 20,000 | 5,410 | 13 | 1280×1024 ×3 | 1.74 MB | 见 `audit.json` |
| `lantern-maiden.glb` | 灯婢（雾林） | 9,012 / 20,000 | 5,663 | 10 | 1280×1024 ×3 | 1.73 MB | 见 `audit.json` |
| `ember-keeper.glb` | 守灯人（烬灯） | 9,804 / 20,000 | 6,283 | 13 | 1280×1024 ×3 | 1.78 MB | 见 `audit.json` |

- 骨架：全部为 Mixamo 22 主干骨（`Hips/Spine/Spine1/Spine2/Neck/Head` + 四肢 16 骨），与 `public/assets/models/heromask-lite.glb` 同一 rest pose，最大矩阵差 `1.37e-5`（见 `docs/review/r22v2/B2/models/audit.json`）。
- 贴图：单张 5×4 PBR 图集（1280×1024 ≤ 2K），基色/法线/ORM（R=AO, G=roughness, B=metallic），布料细纹/石裂苔藓/铜绿金属/焦布木纹均为程序化生成；自发光（灯焰/心门/玉徽/余烬）走 emissive。
- 旧影为半透明墨烟材质（`alphaMode=BLEND` + 下摆溶散布条 + 肩/摆烟缕），胸口门形光柱为 emissive。
- 与三视图对应：
  - 主角：墨青旧袍 + 暗红腰封 + 青边交领/袖口/下摆 + 黑发顶髻 + 绑腿布靴 + 右肩斜背素铁剑（含鞘、铜饰、剑穗）。
  - 守塔人：宽肩厚体量、暗青兜帽、竖栅铁面罩、层叠肩甲/札甲/裙甲垂片、左臂铜边圆盾、右手长杆悬灯（开敞灯笼 + 暖焰）。
  - 旧影：半透明墨烟长袍、眼覆旧布、披发、残破肩甲、胸口门形暖光柱、左手提灯、烟缕与余烬。
  - 灯婢：小体量、粗灰布短袍苔边、双低髻 + 蕨叶、露石肤小腿/绑腿草鞋、双手 IK 捧石灯（暖光窗）。
  - 守灯人：佝偻兜帽老人、焦灰破边长袍/披肩、灰白须、余烬火星、长铁灯杆挑火盆（暖焰 + 烟）。

## 接线（B2 需“入 backhill 实机”）

- `src/backhill/main.js`：`loadHero` 首选 `backhill/char/protagonist.glb`（失败回退旧 `models/heromask-lite.glb`）；`ACTORS` 新增 `towerKeeper/oldShadow/lanternMaiden/emberKeeper`，`NPC_DEFS` 三位故人换用新模并关闭旧程序化道具/背剑；新增三界门守门「旧影」`spawnGateShadow()`（独立站位 + 名牌 + 接影 + 门纹环）。
- `src/abyss/hero.js`：仅改 `HERO_URL` 指向 `./assets/backhill/char/protagonist.glb`；`ATTACKS / CAST_* / SLASH_* / _poseArms / 手腕 IK` 一字未改（B3 附 diff 核对）。
- `scripts/build-backhill.mjs`：`ensureDir('backhill', new Set(['_backup']))`，把 `char/*.glb` 带进 `dist/assets/backhill/char/`，跳过备份目录。
- `scripts/build-abyss.mjs`：主角模型改拷 `public/assets/backhill/char/protagonist.glb` → `dist/assets/backhill/char/protagonist.glb`。
- 备份（旧文件均保留未删）：`public/assets/backhill/char/_backup/hero-old-heromask-lite.glb`、`_backup/old-shadow-shade.glb`；原 `models/heromask-lite.glb`、`abyss/shade.glb` 原址不动。

## 复现命令

```bash
# 贴图集 → GLB（建模） → 烘焙 clips（B3 步骤，B2 GLB 已含）
python3 scripts/r22v2/gen_textures.py
blender -b -P scripts/r22v2/build_chars.py -- all      # 本机用 /tmp/blender-4.2.3-linux-x64/blender
python3 scripts/r22v2/bake_anims.py
python3 scripts/r22v2/audit_glb.py
node scripts/test-r22v2-chars.mjs
```

## 证据（均在仓库内）

- 模型三视图对照级预览（游戏同款冷暖灯光）：`docs/review/r22v2/B2/models/<id>-1920.png` 与 `<id>-390.png`（1920×1080 / 390×844），5 角色 × 2 尺寸。
- 面数/骨骼/clips/贴图核对：`docs/review/r22v2/B2/models/audit.json`。
- backhill 实机图：`docs/review/r22v2/B2/ingame/`
  - `backhill-spawn-1920.png` / `-390.png`（主角 + 旧影 + 后山牌坊）
  - `backhill-tower-keeper-1920.png` / `-390.png`（守塔人：兜帽铁面、盾、灯杖）
  - `backhill-lantern-maiden-1920.png` / `-390.png`（灯婢：捧石灯）
  - `backhill-ember-keeper-1920.png`（守灯人：长杆火盆 + 守塔人同框）
  - `backhill-old-shadow-1920.png` / `-390.png`（旧影：覆布、胸口门光、提灯）
- 造模脚本与贴图源：`scripts/r22v2/`（`char_lib.py`、`build_chars.py`、`gen_textures.py`、`textures/`）。

## 门禁

- `node --check src/abyss/hero.js src/backhill/main.js scripts/build-*.mjs`：通过
- `node scripts/validate-content.mjs`：通过
- `node scripts/test-r22v2-chars.mjs`：ALL PASS
- `node scripts/test-yujian.mjs` / `test-actions.mjs` / `test-entry-guides.mjs` / `test-yujian-duel.mjs` / `test-duel.mjs` / `test-save.mjs`：通过
- `node scripts/release-check.mjs`：**14 项 FAIL 为基线即有**（公开镜像缺 `yujian.js` 与 8 张结局 CG，命簿相关检查全不涉及本次改动；基线 `main` 同样缺失）
- `test-sw-nav.mjs`：基线缺 `dist-share/` 产物（未涉及本次改动）；`test-w7-j00.mjs`：基线 `yujian.html` 头部检查失败（未涉及本次改动）
- 浏览器实机：`backhill.html` 加载完成（软件渲染约 60s），5 角色全部入实机（详见 B3 实测日志）

## 已知残留 / 未做 / 待 lead 定

1. **风格是程序化低模写实化近似**：三视图是水墨写实概念稿，本次无 Blender 手绘/雕刻条件，用程序化放样 + PBR 图集做出可辨识的轮廓/配色/关键道具/甲片衣纹走向；不是 1:1 还原三视图线稿。**待 lead 定**：如要更贴概念稿，需要美术在 Blender 里对现骨架 GLB 做二次细化（骨架/clips/接线可直接复用）。
2. 公开镜像里 `public/assets/hero.glb`、`hero-v1.glb`、`hero.prev.glb`、`hero-char1.glb` 本就不存在（被 `.gitignore` / 未入库）；备份只能针对仓库内实际存在的 `models/heromask-lite.glb`（旧主角占位）与 `abyss/shade.glb`（旧影占位）。真机若存在 `hero.glb`，合并前把旧文件挪到 `_backup/` 即可。
3. 角色 GLB 未加法线/手指骨；22 骨与现有 ualanim/hero-anim 完全够用，若后续要指纹级手指姿势需加 30 根指骨（不影响现有绑定）。
4. backhill 与 B4/B5/B6 若同时改 `src/backhill/main.js` 会有文本冲突：本次改动集中在 `loadHero`、`ACTORS/NPC_DEFS`、`cloneActor/figPlay`、`spawnGateShadow/updateGateShadow`、调试口，未碰地形/渲染/雾/塔。
5. 软件 WebGL 截图与录屏帧率低（无头 Firefox，约数 fps），仅用于核对绑定/逻辑/构图，不代表真机性能。
