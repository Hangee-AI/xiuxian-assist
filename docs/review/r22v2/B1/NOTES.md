# R-22 v2 · B1 角色三视图概念稿（同批 5 人）

> 状态：**概念稿（供 lead / 用户过目）**，不是最终素材，**不得直接进包**，也不得当作定稿；未写「已定稿」。B2 建模须过目点头后另开卡。
> 位置：`docs/art/character-sheets/`（同份副本在 `docs/review/r22v2/B1/`）；交付报告见 `docs/handoff/REPORT_R22v2-B1.md`。
> 基线：`main = d5fd84d`，交付分支 `deliver/R22v2-B1`。
> 画风基准：`public/assets/art/w7/keyart-title-16x9.webp`（暗青夜色 + 暖灯火点 + 水墨写实/厚涂）；色板取 `docs/ART_DIRECTION.md` §3、`docs/SHIJING.md`（底 `#080c12`/`#101722`、暗金 `#c9a86a`/`#f0d79a`、旧纸 `#d9cba8`）。
> 骨架口径：`src/abyss/hero.js` —— `assets/hero.glb` 的 Mixamo 22 主干骨（`POSE_KEYS`：`hips / spine / spine1 / spine2 / neck / head`、左右 `shoulder / arm / foreArm / hand`、左右 `upLeg / leg / foot / toe`）；手指不单列，动作以局部旋转轨道驱动。
> 规格：每张 1280×1280 PNG；画面区 1280×1150 + 页脚 130；正 / 侧 / 背同一张拼版，同比例、同光照、脚底同一水平基线。AI 底图 1920×1920，本机 PIL 裁切、压暗渐晕、拼版与文字（Noto Serif CJK SC，OFL）；图中文字不是 AI 生成。生图服务水印只在底部条带，已裁掉（01 用同图干净深青条带镜像覆盖，未用 AI 重绘去水印）。本组仅内部概念参考，未进构建 / 发布树。

## 逐张设计说明（每张一句：材质 / 光源方向 / 可绑定关键骨骼）

### 01 · 无名剑修（主角） — `01-protagonist-swordsman.png`

- 一句：粗麻墨色旧袍、暗红束带、布靴与背上素铁剑，左上方暖灯火轮廓光 + 冷青雾地光；可挂 22 根 Mixamo 主干骨（`hips/spine/spine1/spine2/neck/head` 与四肢），剑挂 `spine2` 或换绑 `rightHand`，便于沿用 `Sword_Regular_A/B/C`、`Sword_Heavy_Combo`、`CAST_Q/E/R`、dodge 与手部 IK。
- 识别点：克制、无华饰；背剑在三视图一致（正 / 侧露剑柄，背视图整剑斜背）。
- 参考：`keyart-title-16x9.webp`（剑修背影）+ `docs/ART_DIRECTION.md` 暗金 / 因果红。

### 02 · 守塔人（心渊塔） — `02-tower-keeper.png`

- 一句：风化层叠石铜片甲、厚重暗青袍摆、兜帽铁面罩、提灯长杖与圆盾，暖灯火自长杖一侧与左上方打亮甲片边缘；可挂同套 22 骨（`hips/spine/spine1/spine2` 承重、`shoulder/arm/foreArm/hand` 持杖持盾、`upLeg/leg/foot/toe` 沉步），盾与灯杖分别挂 `leftForeArm` / `rightHand` 并预留独立道具骨。
- 识别点：宽肩厚体量、守势、不移步。
- 参考：`docs/SHIJING.md`「心渊 · 守塔人」（三层灯塔 / 铁索 / 旧灯）、`docs/lore/world-bible-2.md` §10.2（不坐实姓名 / 人数 / 修为）。

### 03 · 旧影（三界门守门） — `03-gatekeeper-old-shadow.png`

- 一句：半透明墨烟之躯、眼覆旧布、残破门卫肩甲与长袍、胸口门形暖光柱及手提小灯，左上方暖光勾边、青色雾光透体；可绑 22 骨但 `spine` 以下做消散 / 雾化渐隐权重，门形光柱挂 `spine2`、提灯挂 `leftHand` 或独立浮空骨，移动用缓慢漂浮而非重步。
- 识别点：半透明、烟化边缘、门形光痕（三道门的引路残影）。
- 参考：`docs/SHIJING.md` 三界门径（心渊 / 剑狱 / 烬灯三门意象）、`docs/handoff/DISPATCH_R22V2_BACKHILL_BASE.md` §2.1「三界门守门旧影」。

### 04 · 石灯人 / 灯婢（雾林） — `04-mist-lantern-maiden.png`

- 一句：苔染粗布短袍、石裂肤质、双低髻配蕨叶、双手捧苔覆石灯，灯焰自下向上打暖光、四周冷青湿雾补光；可挂同套 22 骨但按小体量缩放，石灯挂 `spine1` 或独立道具骨（双手 IK 到 `leftHand/rightHand`），小碎步用 `hips` 轻摆 + 短腿幅。
- 识别点：小体量、抱大石灯、雾林苔气。
- 参考：`docs/SHIJING.md`「雾林 · 听雾」（双石灯 / 苔 / 石龛暖光 / 萤火）、`docs/lore/world-bible-2.md` §10.3（不指定为某位已登场人物）。

### 05 · 守灯人（烬灯） — `05-ember-lamp-keeper.png`

- 一句：焦灰破边多层长袍、兜帽老人、余烬火星与烟从肩摆升起、长铁灯杆挑火与废灯，火焰为主暖光、左上方冷青环境光与底部烟光反衬；可挂 22 骨（`spine/spine1/spine2` 略佝偻、持杆手 `arm/foreArm/hand`、长袍下摆加 2–4 根链骨 / 布料骨做烟摆），火星与烟用粒子 / 面片挂 `spine2` 与灯头骨。
- 识别点：余烬、烟、佝偻守灯。
- 参考：`docs/SHIJING.md`「烬灯 · 长明」（余烬 / 九层灯台 / 灯芯 / 烟与灰烬）、`docs/lore/world-bible-2.md` §10.4（不坐实守灯人身份）。

## 使用边界

- M0 闸最低 3 张：01 主角 / 02 守塔人 / 03 旧影，先过闸；04 / 05 同批交付、优先级低。
- 只作 B2 建模与绑定前的概念参考；**不得**作为最终立绘 / 贴图 / 商店素材进包；如需对外使用，按 P-04 同口径补 AI 披露与生成记录（待 lead 定）。
- 待 lead 定：① 是否接受当前 AI 底图精度直接进 B2 建模（手部闭环与风格统一已人工挑图复核）；② 04 仍略偏插画，如要更写实可再迭代；③ 生图服务水印裁剪后的平台条款确认（内部概念稿，未进包）。
- 仓库内依据：`public/assets/art/w7/keyart-title-16x9.webp`、`docs/ART_DIRECTION.md`、`docs/SHIJING.md`、`docs/lore/world-bible-2.md`、`src/abyss/hero.js`。
