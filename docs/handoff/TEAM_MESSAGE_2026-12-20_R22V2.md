# 复制发给团队助手的话（2026-12-20 · R-22 v2：后山基座 backhill + 大世界联动）

【灵墟 · 后山秘境 & 云游：R-22 v2（用户已定点，替代 R-22 后山/云游旧口径）】

用户确认「之前的那个」= **旧 `backhill.html`（后山·三界门：心渊塔 / 雾林石门 / 烬灯）**。后山秘境就做在这个基座上；风回原全部不要；云游按新大世界做，并与后山联动。

先读（main 最新）：
- `docs/handoff/DISPATCH_R22V2_BACKHILL_BASE.md` ← 本轮唯一口径（卡 B1–B6、验收、红线）
- 原 R-22 的大世界部分（四锚点巨构/御剑/五技能/破坏/见闻）仍有效：`docs/handoff/DISPATCH_R22_YUNYOU_BACKHILL.md` §1–§3
- rc.3 不变：`docs/handoff/OPTIMIZATION_PLAN_2026-12-19_R21.md` H1–H4（场景回旧/标题 3 套/开场 CG/音频）照做，不被本派单阻塞

本轮要做的（可并行，M0 概念闸 12-21 晚前）：

1）**人物：三视图 → 重新建模 → 按心渊绑定动作**（B1/B2/B3）
- 先做 5 人三视图（正/侧/背 1280×1280 或 1024×1536，暗青+暖灯+水墨写实，与标题 keyart 统一）：主角（无名剑修）、守塔人（心渊塔）、三界门守门「旧影」、雾林石灯人/灯婢、烬灯守灯人 → 放 `docs/art/character-sheets/`，用户/lead 过目后再建模。
- 建模：GLB；主角 ≤4 万面、NPC ≤2 万面；贴图 ≤2K；替换旧 hero.glb/旧影（旧文件备份）；`public/assets/backhill/char/<id>.glb`。
- 绑定动作硬要求：照 `src/abyss/hero.js` 的骨架/动画方案——`assets/hero.glb` 的 Mixamo 22 主干骨 + `assets/anim/ualanim.json` 局部旋转轨道 + `AnimationMixer`；clips：`idle/walk/run`、`Sword_Regular_A/B/C`、`Sword_Heavy_Combo`、`CAST_Q/E/R`、dodge；出招参数（dur/hitAt/range/arc/kb/lunge/clipFrom/clipTo/clipSpeed）与手腕双骨 IK 轨迹沿用 `ATTACKS`/`CAST_*`；新角色全重定向到同一骨架，不得弄坏连段/闪避/受击/命中时刻；NPC 每人 2–4 个动作（idle、转身/注目、抬手/行礼、登阶/引路），守塔人/门卫可挂 `Sword_*`。

2）**环境优化**（B4）：`backhill.html` + `src/backhill/main.js` 保留三界门 hub/推门进 abyss/secret-realm/jindeng/归秘境 回路；升级画质：`?q=high|mid|low`、主光/天光、体积雾+光柱、草/树/花、水/倒影、塔基/三界门石阶/门楼/雾林石灯道/烬灯阵细部、灯/烛/萤火/落叶/星、Bloom 调色（别偏灰）、远山巨构剪影（与下面大世界同一套）；首帧 ≤2.5s、1920+390 可玩、30fps、低配兜底。

3）**大世界 + 联动**（B5/B6）：按 R-22 原案做 `yunjian.html` + `src/yunjian/*`（四锚点巨构 山门云阶/剑冢 41m 折剑/后山三界门 14m+心渊塔 24m+深潭/渡劫台孤峰；御剑飞行；五技能 九剑/斩空诀/七十二剑/翻天印/万剑归一；≥12 处破坏；见闻 6；`lingxu.yunjian.v1` 只读迁移 `lingxu.yujian.v1`）。联动：大世界后山锚点落地 → `backhill.html?from=yunjian`（盖层 ≤1.2s）；三界门加「回大世界」→ `yunjian.html?spawn=backhill`；大世界后山远景与 backhill 远山同一套。

4）**入口与废弃**：标题/舆图「后山秘境」→ `backhill.html`；「云游」→ `yunjian.html`；**风回原全废**（petal2d/petal3d/petal 下线、不入口、不引用、不进发布包；`yujian.html` 三区也停用、文件保留）；五景 `shijing.html` 不再作后山入口（文件保留）；SW `CORE_PAGES` 清掉不进发布包的旧页（别再出现点开是标题页）。

交付：`deliver/R22v2-*` + `REPORT_*.md`（基线哈希/命令/证据/残留）；截图 1920×1080+390×844、录屏 30–60s、before/after 对照；门禁 `node --check`/`validate-content`/`release-check`/相关 `test-*` 全绿；按玩家路径完整走查并录屏；不 force、不 push main；不删旧文件；后山/云游最终要用户看对照+录屏点头才进 1.0。

时间：M0 概念闸 12-21 晚前（5 张三视图至少主角/守塔人/守门旧影 3 张 + backhill before/after 2 张 1920 + 大世界三锚点 3 张 1920 + 30s 录屏 + 五技能/破坏片段）→ 过闸后 B2–B6 到 12-25；1.0 候选 12-26。
收到先回：认领哪些卡 + 改哪些文件 + 与 rc.3/W8 的冲突点；有疑问直接对 `DISPATCH_R22V2_BACKHILL_BASE.md` 提，不要自由发挥。
