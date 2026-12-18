# W7-B2 · 30 张高光事件插画 逐张检视报告

> 2026-12-19 · 基线 `lingxu/integration @ 2d1fa4f` · 交付分支 `deliver/W7-B2`

- 检视对象：`public/assets/cg/w7-e1..w7-e30.{jpg,webp}`（与 `docs/review/w7/B2/` 副本逐字节一致）。
- 检视方法：人工逐张看 `contact-sheet.png` 总览 + `contact-sheet-01..05.png` 大图 + `corners-watermark-check.png` 右下角复核；并用 `process_w7_b2.py` 计算中心/边缘亮度比与锐度代理值。
- 统一结论：**30/30 PASS** —— 每张=人物姿态+环境+一束光/一个动作；无文字/印章/伪字/水印/边框；16:9 可独立截图；画风对齐 B1（暗黑古风、墨青+朱砂+暖灯、旧纸纤维+胶片颗粒）；边缘/顶底压暗、中央安全区主体清晰；构图类型互不重复。
- 特殊复核：e13/e23/e26 首版出现疑似伪字（红布条/纸符/命簿），已重生并复核为纯空白无字；全部 30 张平台右下角「AI生成」标识已按底部 9% 裁除（见 `corners-watermark-check.png`）。

| # | artKey | 分类 · 标题 | 瞬间（人物 + 环境 + 光/动作）与构图 | 尺寸 | JPG B(q) | WebP B(q) | 中心/边缘 | 检视 |
|---:|---|---|---|---|---:|---:|---:|---:|---|
| 1 | `w7-e1` | 山门 · 叩山门 | 新入门的剑修跪在湿青石阶上，以掌贴门槛、扶剑而立，第一束天光穿云落向山门。 构图：Subject slightly left of center, a long diagonal stairway rising to the right, tall gate pillars framing the vertical light shaft. | 1280×720 | 158,144 (q44) | 158,226 (q37) | 2.498 | PASS — 首图直接由 MATLAB/prompt 生成；跪姿+湿石阶+门缝天光，人物在左中、长阶向右上，独立截图成立。 |
| 2 | `w7-e2` | 山门 · 撞晨钟 | 小弟子在钟楼拉绳撞钟，巨钟与晨光压在头顶，云海在脚下展开。 构图：Bell dominates the upper right, the disciple is a small dark silhouette at lower left, ropes and roof beams create strong diagonals. | 1280×720 | 159,484 (q67) | 159,206 (q72) | 3.63 | PASS — 低机位仰拍；拉绳撞钟，钟体占右上，晨光斜切，构图与 e1 完全不同。 |
| 3 | `w7-e3` | 山门 · 测灵石 | 少年一掌按上测灵石碑，石纹自掌下亮起青金裂纹，广场人群远远围着。 构图：Stele vertical on the left third, the figure at center in profile, open misty plaza receding to the right. | 1280×720 | 157,723 (q45) | 156,470 (q36) | 1.903 | PASS — 侧身按碑；左侧碑体竖向+右侧广场纵深，裂纹青金光为唯一亮源。 |
| 4 | `w7-e4` | 山门 · 屋檐罚跪 | 雨夜长廊下，少年跪在积水石板上，头顶一盏纸灯把雨丝照成金线。 构图：Figure small in the lower-left quadrant, the corridor pillars receding diagonally to upper right, warm lantern light pooling below center. | 1280×720 | 158,096 (q36) | 157,216 (q31) | 2.481 | PASS — 俯拍雨夜长廊；人物小、纸灯暖光把雨丝照成金线，画面中下暖区明确。 |
| 5 | `w7-e5` | 山门 · 藏经阁夜读 | 深夜藏经阁，少年在齐顶书架之间就一盏孤灯偷读旧卷，光只照亮侧脸与书页。 构图：Strong vertical shelves frame both sides, the figure and lamp sit low center-right, a tall ladder creates a vertical line on the left. | 1280×720 | 154,394 (q73) | 158,460 (q82) | 1.939 | PASS — 内景书架垂线；孤灯只照手与侧脸，书页无字。 |
| 6 | `w7-e6` | 山门 · 辞别山门 | 弟子背着行囊在门槛前回头望最后一眼，山门剪影框住远处云路与长阶。 构图：Deep arch framing with the figure at lower right of center, the winding stairway and valley opening toward the left distance. | 1280×720 | 158,100 (q54) | 159,276 (q52) | 3.122 | PASS — 山门深框背影回望；人物右中、云路向左开口。 |
| 7 | `w7-e7` | 剑冢 · 拔古剑 | 浅水剑冢中，剑修双手握住一柄插在石中的古剑，冷光从崖缝落下，水花与红绸同时扬起。 构图：Low-angle wide shot, the blade running diagonally from lower left to center, the figure braced at center right, sword field receding into mist. | 1280×720 | 158,385 (q47) | 159,298 (q39) | 2.134 | PASS — 低机位斜向拔剑；剑身对角线、水花与红绸同扬，动作感强。 |
| 8 | `w7-e8` | 剑冢 · 万剑低鸣 | 剑修立于万剑环阵中央，四周古剑齐齐向中心倾斜低鸣，天光自正上方压成光柱。 构图：Radial symmetry around the figure at center, a bright vertical light column, swords forming concentric rings across the wide frame. | 1280×720 | 158,562 (q44) | 158,746 (q39) | 2.995 | PASS — 俯拍径向万剑环阵；中心人物+竖向冷光柱，构图类型独特。 |
| 9 | `w7-e9` | 剑冢 · 断剑重铸 | 炉火旁老匠与弟子对锤重铸断剑，赤红火星沿对角线飞溅，暗青洞窟只亮一炉。 构图：Side-on action staging, anvil and blade at center-left, hammer arm and sparks sweeping toward upper right, deep dark cave framing both sides. | 1280×720 | 156,549 (q62) | 159,636 (q68) | 2.798 | PASS — 洞窟侧向打铁；炉火橙红火星对角线，暗青背景。 |
| 10 | `w7-e10` | 剑冢 · 雾中剑灵 | 弟子背对镜头面对雾中巨型剑灵，万剑悬空，一道冷光斜贯两者之间。 构图：Foreground disciple silhouette at lower left, giant spirit filling the right-center, suspended swords leading the eye diagonally into depth. | 1280×720 | 159,631 (q47) | 157,316 (q37) | 1.846 | PASS — 过肩背影看巨型剑灵；前景小剪影/右侧巨灵/斜向冷光，层次清楚。 |
| 11 | `w7-e11` | 剑冢 · 守剑婢点灯 | 守剑婢侧身把一盏小灯放在剑碑前，一排排古剑向深处退去，暖光只照她手边。 构图：Side composition with the lantern low at left-center, the woman's silhouette center, sword rows receding diagonally to the right. | 1280×720 | 159,404 (q67) | 157,398 (q69) | 2.617 | PASS — 守剑婢侧身放灯；暖光低处、剑碑队列向右后方退去。 |
| 12 | `w7-e12` | 剑冢 · 雨中折剑 | 暴雨里剑修举剑劈向巨石，剑身折断、红绳崩开，闪电把断片照成白色。 构图：Strong diagonal from raised hands upper left to the impact point lower right, lightning burst at top left, broken blade fragments fanning across center. | 1280×720 | 157,747 (q37) | 155,930 (q27) | 2.006 | PASS — 暴雨低机位折剑；闪电左上、断片向右下炸开，强对角动作。 |
| 13 | `w7-e13` | 后山 · 三界门开 | 提灯弟子站在三拱石门之前，中央门洞渗出幽青雾光，石阶与群鸟被光勾出轮廓。 构图：Near-symmetric gate architecture dominating the frame, figure small bottom-left of center, cold light pouring from the central arch toward the viewer. | 1280×720 | 159,009 (q67) | 157,128 (q71) | 3.276 | PASS — 三拱石门正面构图；中央幽青门洞、提灯小人偏左下；红布条为素色无字（已重生去除伪字）。 |
| 14 | `w7-e14` | 后山 · 心渊塔垂降 | 弟子沿铁链垂降塔侧深渊，手中孤灯在巨塔与黑崖之间晃出一团暖光。 构图：Pagoda mass on the right third, dark cliff wall on the left, the descending figure and swinging lantern near center with strong vertical chain lines. | 1280×720 | 159,246 (q41) | 156,028 (q31) | 2.378 | PASS — 高塔/黑崖夹持的竖向垂降；铁链竖线+摆灯暖光，人物居中。 |
| 15 | `w7-e15` | 后山 · 黑潭照影 | 弟子蹲在黑潭边伸手触水，水面倒影却不是自己，月光束落在倒影与水纹之间。 构图：Over-water composition, the reflection and moonlight patch centered, the crouching figure upper right, reeds framing lower left. | 1280×720 | 157,693 (q55) | 158,158 (q56) | 2.022 | PASS — 贴水面低视；黑潭倒影/月束居中、人物蹲右岸，反光与波纹清晰。 |
| 16 | `w7-e16` | 后山 · 崖边灵草 | 弟子在崖壁采到发光灵草，雾中巨蛇之影自右上盘起，一束光只照亮手中草叶。 构图：Strong diagonal rock ledge from lower left to upper right, herbal light at lower-left center, the serpent shadow looming upper right. | 1280×720 | 157,881 (q77) | 155,386 (q80) | 1.912 | PASS — 崖壁对角线；左下采草人物、右上雾中蛇影，灵草光聚焦。 |
| 17 | `w7-e17` | 后山 · 旧阵眼启 | 俯看圆形旧阵窟，弟子跪在阵心嵌入断剑，阵纹自中心亮起青金光线，顶缝冷光直落。 构图：Top-down slightly tilted circular composition, array rings centered, figure small at center, vertical light beam anchoring the middle. | 1280×720 | 156,317 (q69) | 154,816 (q77) | 5.776 | PASS — 俯看圆形阵窟；阵心人物+顶缝光柱，圆形径向构图。 |
| 18 | `w7-e18` | 后山 · 忘川放灯 | 弟子站在木栈桥头放走一盏纸灯，黑河上漂满灯火，红绳在指间垂下。 构图：Pier entering diagonally from lower left, figure at left-center, river of lights sweeping across the right two thirds into misty depth. | 1280×720 | 157,818 (q42) | 158,652 (q36) | 1.464 | PASS — 栈桥斜入左下；人物放灯、右侧黑河灯海延伸，宽景深。 |
| 19 | `w7-e19` | 渡劫 · 雷云聚顶 | 孤峰石台上剑修独立，剑插石缝，头顶雷云旋成巨涡，衣袍与残幡被狂风掀起。 构图：Platform rim low in the foreground, figure small dead-center, the cloud vortex dominating the upper two thirds of the frame. | 1280×720 | 158,128 (q43) | 157,688 (q33) | 2.155 | PASS — 孤峰低机位；中央小人+占据上 2/3 的雷云涡旋，压迫感强。 |
| 20 | `w7-e20` | 渡劫 · 第一道雷 | 剑修腾空斜斩向落雷，白蓝电光把剑身与人影照成剪影，碎石与雨向四周炸开。 构图：Diagonal clash from lower-left figure to upper-right lightning, bright impact point at center-right, debris radiating toward frame edges. | 1280×720 | 156,405 (q32) | 157,036 (q22) | 1.905 | PASS — 腾空斜斩落雷；左下人影/右上雷柱，撞击白蓝高光与红绸反向飘动。 |
| 21 | `w7-e21` | 渡劫 · 心魔镜 | 剑修跪坐在浮空黑镜前，镜中映出另一个自己，红绳缠腕，一道冷光横贯两人之间。 构图：Two figures facing each other across a glowing mirror plane, left figure in shadow, right reflection rim-lit, horizontal light beam linking center. | 1280×720 | 158,096 (q72) | 154,906 (q77) | 3.926 | PASS — 左右对坐式镜像；黑镜反射与横向冷光连接两人，情绪向。 |
| 22 | `w7-e22` | 渡劫 · 同门护法 | 数名同门持剑围成护法阵，阵心弟子盘坐，青金屏障挡住圈外落雷，雨夜暖灯一点。 构图：Circular staging around the central seated figure, lightning breaking outside the ring, barrier arc sweeping across the upper frame. | 1280×720 | 156,918 (q31) | 157,118 (q21) | 1.997 | PASS — 圆形护法阵；四人环立+中央盘坐，青金屏障弧线与圈外雷击。 |
| 23 | `w7-e23` | 渡劫 · 丹炉挡雷 | 剑修以铜丹炉高举挡雷，炉口喷出药雾与符光，一条雷柱被炉盖劈成两股。 构图：Cauldron raised large in the right foreground, the cultivator braced low left, lightning splitting into a V above center. | 1280×720 | 157,444 (q28) | 158,056 (q18) | 1.931 | PASS — 前景铜丹炉举起挡雷；炉口橙红、雷柱分叉 V 形，纸符为空白无字（已重生去伪字）。 |
| 24 | `w7-e24` | 渡劫 · 剑开天门 | 剑修御剑冲入云海之上，剑光劈开雷云露出巨门，金光与红绸自下而上贯穿画面。 构图：Strong upward vertical composition, figure at lower center, sword-light arc curving toward the gate of light at upper center. | 1280×720 | 159,370 (q34) | 157,584 (q22) | 2.067 | PASS — 仰视飞升；人物下中、剑光弧线指向上方天门，竖向构图。 |
| 25 | `w7-e25` | 暮年 · 旧剑归鞘 | 白发老者坐在廊下台阶，把旧剑缓缓推回鞘中，一道低斜暖光穿过庭院照亮尘与落叶。 构图：Medium side composition, figure and sword at left-center, the warm beam crossing from right to left through drifting leaves. | 1280×720 | 156,947 (q48) | 158,600 (q38) | 1.884 | PASS — 廊下侧景；老者收剑、右侧低斜暖光穿过落叶，安静收束。 |
| 26 | `w7-e26` | 暮年 · 灯下命簿 | 雨夜窗边，老者就一盏油灯在旧命簿上落笔，红线系在册角，窗缝漏进一道冷光。 构图：Desk and lamp centered-right, figure left in soft shadow, window lattice forming a cool vertical frame on the right. | 1280×720 | 157,021 (q45) | 158,596 (q43) | 2.462 | PASS — 窗边内景；雨窗冷光在右、油灯暖光在案，命簿页面空白无字（已重生去伪字）。 |
| 27 | `w7-e27` | 暮年 · 山巅望云 | 老者拄杖立在崖边远望云海落日，身影很小，天光与云海把画面拉得很宽。 构图：Figure small in the lower-left third, cloud sea and setting sun filling the right two thirds, long horizon line across the frame. | 1280×720 | 157,627 (q55) | 157,716 (q53) | 2.276 | PASS — 大远景崖边；人物小在左下、右侧云海落日与长地平线，暮年辽阔。 |
| 28 | `w7-e28` | 暮年 · 松下对坐 | 两老者在古松下石桌对坐，一人把旧信物与红线推过桌面，树隙暖光落在两人手间。 构图：Side-on staging with the two figures balanced left and right, stone table and token at center, pine boughs framing the top edge. | 1280×720 | 159,319 (q40) | 157,958 (q34) | 2.388 | PASS — 古松下双人侧坐；石桌/信物/红线居中，松枝框顶，暖光落手。 |
| 29 | `w7-e29` | 暮年 · 树下坐化 | 老者在古树洞中盘坐，身形化作墨蝶与光尘缓缓散开，顶上一束光柱与远处弟子剪影。 构图：Centered vertical composition, seated figure at center, upward light beam and rising petals, small witness silhouettes at lower left and right edges. | 1280×720 | 156,864 (q60) | 157,682 (q60) | 2.276 | PASS — 中央对称坐化；竖向光柱+墨蝶光尘上升，两侧弟子剪影。 |
| 30 | `w7-e30` | 暮年 · 传灯 | 山门雪夜，老者把一盏灯与一把旧剑交到年轻弟子手中，灯火在两人之间亮成唯一暖光。 构图：Profile two-shot facing each other across the center, lantern at the exact center of light, dark gate arch framing both figures. | 1280×720 | 159,410 (q57) | 158,240 (q62) | 2.966 | PASS — 雪夜山门双人侧影；灯焰居中唯一暖光，红绳牵旧剑。 |

## 逐张检视明细备注

- **w7-e1 · 山门 · 叩山门**：首图直接由 MATLAB/prompt 生成；跪姿+湿石阶+门缝天光，人物在左中、长阶向右上，独立截图成立。
- **w7-e2 · 山门 · 撞晨钟**：低机位仰拍；拉绳撞钟，钟体占右上，晨光斜切，构图与 e1 完全不同。
- **w7-e3 · 山门 · 测灵石**：侧身按碑；左侧碑体竖向+右侧广场纵深，裂纹青金光为唯一亮源。
- **w7-e4 · 山门 · 屋檐罚跪**：俯拍雨夜长廊；人物小、纸灯暖光把雨丝照成金线，画面中下暖区明确。
- **w7-e5 · 山门 · 藏经阁夜读**：内景书架垂线；孤灯只照手与侧脸，书页无字。
- **w7-e6 · 山门 · 辞别山门**：山门深框背影回望；人物右中、云路向左开口。
- **w7-e7 · 剑冢 · 拔古剑**：低机位斜向拔剑；剑身对角线、水花与红绸同扬，动作感强。
- **w7-e8 · 剑冢 · 万剑低鸣**：俯拍径向万剑环阵；中心人物+竖向冷光柱，构图类型独特。
- **w7-e9 · 剑冢 · 断剑重铸**：洞窟侧向打铁；炉火橙红火星对角线，暗青背景。
- **w7-e10 · 剑冢 · 雾中剑灵**：过肩背影看巨型剑灵；前景小剪影/右侧巨灵/斜向冷光，层次清楚。
- **w7-e11 · 剑冢 · 守剑婢点灯**：守剑婢侧身放灯；暖光低处、剑碑队列向右后方退去。
- **w7-e12 · 剑冢 · 雨中折剑**：暴雨低机位折剑；闪电左上、断片向右下炸开，强对角动作。
- **w7-e13 · 后山 · 三界门开**：三拱石门正面构图；中央幽青门洞、提灯小人偏左下；红布条为素色无字（已重生去除伪字）。
- **w7-e14 · 后山 · 心渊塔垂降**：高塔/黑崖夹持的竖向垂降；铁链竖线+摆灯暖光，人物居中。
- **w7-e15 · 后山 · 黑潭照影**：贴水面低视；黑潭倒影/月束居中、人物蹲右岸，反光与波纹清晰。
- **w7-e16 · 后山 · 崖边灵草**：崖壁对角线；左下采草人物、右上雾中蛇影，灵草光聚焦。
- **w7-e17 · 后山 · 旧阵眼启**：俯看圆形阵窟；阵心人物+顶缝光柱，圆形径向构图。
- **w7-e18 · 后山 · 忘川放灯**：栈桥斜入左下；人物放灯、右侧黑河灯海延伸，宽景深。
- **w7-e19 · 渡劫 · 雷云聚顶**：孤峰低机位；中央小人+占据上 2/3 的雷云涡旋，压迫感强。
- **w7-e20 · 渡劫 · 第一道雷**：腾空斜斩落雷；左下人影/右上雷柱，撞击白蓝高光与红绸反向飘动。
- **w7-e21 · 渡劫 · 心魔镜**：左右对坐式镜像；黑镜反射与横向冷光连接两人，情绪向。
- **w7-e22 · 渡劫 · 同门护法**：圆形护法阵；四人环立+中央盘坐，青金屏障弧线与圈外雷击。
- **w7-e23 · 渡劫 · 丹炉挡雷**：前景铜丹炉举起挡雷；炉口橙红、雷柱分叉 V 形，纸符为空白无字（已重生去伪字）。
- **w7-e24 · 渡劫 · 剑开天门**：仰视飞升；人物下中、剑光弧线指向上方天门，竖向构图。
- **w7-e25 · 暮年 · 旧剑归鞘**：廊下侧景；老者收剑、右侧低斜暖光穿过落叶，安静收束。
- **w7-e26 · 暮年 · 灯下命簿**：窗边内景；雨窗冷光在右、油灯暖光在案，命簿页面空白无字（已重生去伪字）。
- **w7-e27 · 暮年 · 山巅望云**：大远景崖边；人物小在左下、右侧云海落日与长地平线，暮年辽阔。
- **w7-e28 · 暮年 · 松下对坐**：古松下双人侧坐；石桌/信物/红线居中，松枝框顶，暖光落手。
- **w7-e29 · 暮年 · 树下坐化**：中央对称坐化；竖向光柱+墨蝶光尘上升，两侧弟子剪影。
- **w7-e30 · 暮年 · 传灯**：雪夜山门双人侧影；灯焰居中唯一暖光，红绳牵旧剑。
