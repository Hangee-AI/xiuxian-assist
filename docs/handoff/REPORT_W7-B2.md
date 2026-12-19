# REPORT W7-B2 · 高光事件插画 30 张（配 E1 高光事件卡）

> 2026-12-19 · W7-B2（B 美术轨）· 基线 `lingxu/integration @ 2d1fa4f` · 交付分支 `deliver/W7-B2`
> 依据：`origin/main @ b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` §B2 卡面 + `RULINGS_2026-12-18`（含 R-18-08）+ 基线 `RULINGS_2026-12-18`
> 方向：**暗黑古风 / 墨色与朱砂 / 旧纸纤维 + 胶片颗粒 / 拒绝 AI 平滑渐变**，与 W7-B1 主视觉（`deliver/W7-B1`，`public/assets/art/w7/`）同源画风。
> 范围：**只做 B2**。未改 B1 文件、未碰 B3 立绘 / B4 图标；未改路由与存档 key；未 push `integration`/`main`、未 force。

---

## 0. 结论

- **30 张高光事件插画 × 2 格式 = 60 个成品文件**已交付：`public/assets/cg/w7-e1..w7-e30.jpg` + `.webp`（运行时），`docs/review/w7/B2/`（逐张证据副本 + contact sheet + 逐张检视报告 + 接入截图）。
- 规格达标：全部 **1280×720（16:9）**；**JPG ≤160,000 B**（154,394–159,631 B，q28–77）；**WebP ≤160,000 B**（154,816–159,636 B，q28–78）；双份总体积 4,737,732 B + 4,728,526 B = **9,466,258 B**。
- 每张都是「人物姿态 + 环境 + 一束光/一个动作」的可独立截图瞬间（非氛围空镜）；30 张构图类型覆盖跪/仰/俯/侧/背/径向/对称/对角动作/镜像/双人/内景/水景，避免「同构图换色」；逐张检视 **30/30 PASS**（见 §7 与 `docs/review/w7/B2/inspection-report.md`）。
- **画风对齐 B1**：暗黑古风、墨黑/墨青 + 朱砂 + 暖灯、去饱和 0.80、旧纸纤维（CC0 `paper.jpg`）+ 胶片颗粒 + 尘点；无文字/印章/伪字/水印/边框；平台右下角「AI生成」标识已按底部 9% 裁除（`corners-watermark-check.png` 复核）。
- 命名按卡面 `w7-e{n}` 先出一套（`w7-e1..w7-e30`），附 `deliver/W7-B2/naming-map.json` 与 §3 清单，供 E1 的 `artKey` 建议后续对齐（不等 E1，可改名或映射）。
- 接入：`src/scenes.js` 最小改动（`cgBanner` 支持 JPG/WebP `<picture>` + 缺图统一墨迹纹样兜底；`cgName` 支持 `card.img` 别名），**30/30 张经现有 `?cg=` 验收通道与 `img` 字段验证加载成功**，产出 **10 张截图**（8 张 1440 事件卡 + 1 张 390 移动端 + 1 张缺图兜底）。
- **授权状态如实标 BLOCKED**：平台生图模型/条款不可得，与 B1 同处置；L-02 台账新增 60 条 `group=w7_b2` 全部 `clearance=BLOCKED`，不伪标 CLEAR。L-02 校验 **190/190 文件一致率 100.00%**（130 基线 + 60 B2，45,705,657 B）。

---

## 1. 基线、边界与交付物

- 已执行 `git fetch origin main` 并读 `main @ b348172` 的 B2 卡面与 `RULINGS_2026-12-18`（R-18-08 等）；从基线 `lingxu/integration @ 2d1fa4f` 切出 `deliver/W7-B2`。
- 边界：
  - 只做 B2；**未改** `deliver/W7-B1` / `public/assets/art/w7/`，未碰 B3/B4 素材，未重命 B1 文件。
  - **未改路由、未改存档 key**（`lingxu.save.v1` 等不变）；未 push `integration`/`main`，未 force。
  - 按 B2 卡面「事件卡上部显示 / 缺图用统一墨迹纹样兜底 / 30 张全接入」做了一处最小渲染改动：`src/scenes.js` 的 `cgBanner()` 与 `cgName`（详见 §6），未动存档结构。
  - 原始生图带平台「AI生成」标识，已按无水印要求裁去底部 9%；raw 不入库（prompt/原始 sha256 见 `deliver/W7-B2/prompts.json`）。
- 交付目录：
  - `deliver/W7-B2/`：`prompts.json`、`process_w7_b2.py`、`verify_w7_b2.py`、`output-manifest.json`、`naming-map.json`
  - `public/assets/cg/`：30 JPG + 30 WebP（运行时成品）
  - `docs/review/w7/B2/`：60 张证据副本 + `contact-sheet.png`（总览）+ `contact-sheet-01..05.png`（每册 6 张大图）+ `corners-watermark-check.png` + `inspection-report.json/.md`（逐张检视）+ `manifest.json` + `integration-check.json` + `screenshots/`（10 张接入截图）+ `rights-ledger-verify.json` + `node-check.log`
  - `docs/handoff/REPORT_W7-B2.md`（本文件）
  - `docs/packaging/L-02-rights-ledger.json` / `.md`（增补 60 条 + 计数同步）

---

## 2. 张数、尺寸、体积表（30 张 × 双格式）

> 卡面：`assets/cg/w7-e{n}.jpg`（≤160KB）、事件卡上部显示（16:9 可裁）。卡面未写像素下限；选 **1280×720（16:9）** 作为事件卡横幅 2× 资产（桌面横幅 560×200、移动端 390×200，2× DPR 覆盖），同时把颗粒/细节留在 160KB 内。体积按十进制 160,000 B 严控，JPG/WebP 均 ≤160,000 B。

- 合计：**30 张 / 60 文件**；JPG 4,737,732 B（最小 154,394 / 最大 159,631）；WebP 4,728,526 B（最小 154,816 / 最大 159,636）；总计 **9,466,258 B**。
- 画幅与裁切：原始 2560×1440 → 裁底部 9% 去平台标识 → 居中 16:9 裁边 → LANCZOS → 1280×720。

| # | artKey | 分类 · 标题 | 尺寸 | JPG 字节 (q) | WebP 字节 (q) | 尺寸复核 | 检视 |
|---:|---|---|---|---:|---:|---|---|
| 1 | `w7-e1` | 山门 · 叩山门 | 1280×720 | 158,144 (q44) | 158,226 (q37) | 1280×720 | PASS |
| 2 | `w7-e2` | 山门 · 撞晨钟 | 1280×720 | 159,484 (q67) | 159,206 (q72) | 1280×720 | PASS |
| 3 | `w7-e3` | 山门 · 测灵石 | 1280×720 | 157,723 (q45) | 156,470 (q36) | 1280×720 | PASS |
| 4 | `w7-e4` | 山门 · 屋檐罚跪 | 1280×720 | 158,096 (q36) | 157,216 (q31) | 1280×720 | PASS |
| 5 | `w7-e5` | 山门 · 藏经阁夜读 | 1280×720 | 154,394 (q73) | 158,460 (q82) | 1280×720 | PASS |
| 6 | `w7-e6` | 山门 · 辞别山门 | 1280×720 | 158,100 (q54) | 159,276 (q52) | 1280×720 | PASS |
| 7 | `w7-e7` | 剑冢 · 拔古剑 | 1280×720 | 158,385 (q47) | 159,298 (q39) | 1280×720 | PASS |
| 8 | `w7-e8` | 剑冢 · 万剑低鸣 | 1280×720 | 158,562 (q44) | 158,746 (q39) | 1280×720 | PASS |
| 9 | `w7-e9` | 剑冢 · 断剑重铸 | 1280×720 | 156,549 (q62) | 159,636 (q68) | 1280×720 | PASS |
| 10 | `w7-e10` | 剑冢 · 雾中剑灵 | 1280×720 | 159,631 (q47) | 157,316 (q37) | 1280×720 | PASS |
| 11 | `w7-e11` | 剑冢 · 守剑婢点灯 | 1280×720 | 159,404 (q67) | 157,398 (q69) | 1280×720 | PASS |
| 12 | `w7-e12` | 剑冢 · 雨中折剑 | 1280×720 | 157,747 (q37) | 155,930 (q27) | 1280×720 | PASS |
| 13 | `w7-e13` | 后山 · 三界门开 | 1280×720 | 159,009 (q67) | 157,128 (q71) | 1280×720 | PASS |
| 14 | `w7-e14` | 后山 · 心渊塔垂降 | 1280×720 | 159,246 (q41) | 156,028 (q31) | 1280×720 | PASS |
| 15 | `w7-e15` | 后山 · 黑潭照影 | 1280×720 | 157,693 (q55) | 158,158 (q56) | 1280×720 | PASS |
| 16 | `w7-e16` | 后山 · 崖边灵草 | 1280×720 | 157,881 (q77) | 155,386 (q80) | 1280×720 | PASS |
| 17 | `w7-e17` | 后山 · 旧阵眼启 | 1280×720 | 156,317 (q69) | 154,816 (q77) | 1280×720 | PASS |
| 18 | `w7-e18` | 后山 · 忘川放灯 | 1280×720 | 157,818 (q42) | 158,652 (q36) | 1280×720 | PASS |
| 19 | `w7-e19` | 渡劫 · 雷云聚顶 | 1280×720 | 158,128 (q43) | 157,688 (q33) | 1280×720 | PASS |
| 20 | `w7-e20` | 渡劫 · 第一道雷 | 1280×720 | 156,405 (q32) | 157,036 (q22) | 1280×720 | PASS |
| 21 | `w7-e21` | 渡劫 · 心魔镜 | 1280×720 | 158,096 (q72) | 154,906 (q77) | 1280×720 | PASS |
| 22 | `w7-e22` | 渡劫 · 同门护法 | 1280×720 | 156,918 (q31) | 157,118 (q21) | 1280×720 | PASS |
| 23 | `w7-e23` | 渡劫 · 丹炉挡雷 | 1280×720 | 157,444 (q28) | 158,056 (q18) | 1280×720 | PASS |
| 24 | `w7-e24` | 渡劫 · 剑开天门 | 1280×720 | 159,370 (q34) | 157,584 (q22) | 1280×720 | PASS |
| 25 | `w7-e25` | 暮年 · 旧剑归鞘 | 1280×720 | 156,947 (q48) | 158,600 (q38) | 1280×720 | PASS |
| 26 | `w7-e26` | 暮年 · 灯下命簿 | 1280×720 | 157,021 (q45) | 158,596 (q43) | 1280×720 | PASS |
| 27 | `w7-e27` | 暮年 · 山巅望云 | 1280×720 | 157,627 (q55) | 157,716 (q53) | 1280×720 | PASS |
| 28 | `w7-e28` | 暮年 · 松下对坐 | 1280×720 | 159,319 (q40) | 157,958 (q34) | 1280×720 | PASS |
| 29 | `w7-e29` | 暮年 · 树下坐化 | 1280×720 | 156,864 (q60) | 157,682 (q60) | 1280×720 | PASS |
| 30 | `w7-e30` | 暮年 · 传灯 | 1280×720 | 159,410 (q57) | 158,240 (q62) | 1280×720 | PASS |

---

## 3. 命名表（与 E1 artKey 对齐用清单）

- 规则：`artKey = w7-e{n}`（n=1..30），运行时 `public/assets/cg/w7-e{n}.jpg` 与 `.webp`；建议 E1 高光事件卡写 `img: 'w7-e{n}'`（渲染器同时兼容 `cg` 字段旧写法）。
- 若 E1 给出的 `artKey` 命名/编号顺序不同：按 §2/§3 的主题与「瞬间」映射改名文件或建映射表即可，**不需重画**；`deliver/W7-B2/naming-map.json` 已列出逐张 `art_key / category / title_zh / moment_zh / suggested_img_field / files`。
- 预留对齐空间：30 张按 **山门 e1–e6 / 剑冢 e7–e12 / 后山 e13–e18 / 渡劫 e19–e24 / 暮年 e25–e30** 分 5 组 × 6 张。

| artKey | 成品文件（运行时） | 分类 · 标题 | 瞬间（人物 + 环境 + 光/动作） | 建议 E1 字段 |
|---|---|---|---|---|
| `w7-e1` | `public/assets/cg/w7-e1.jpg` / `.webp` | 山门 · 叩山门 | 新入门的剑修跪在湿青石阶上，以掌贴门槛、扶剑而立，第一束天光穿云落向山门。 | `img: 'w7-e1'`（或 `cg: 'w7-e1'`） |
| `w7-e2` | `public/assets/cg/w7-e2.jpg` / `.webp` | 山门 · 撞晨钟 | 小弟子在钟楼拉绳撞钟，巨钟与晨光压在头顶，云海在脚下展开。 | `img: 'w7-e2'`（或 `cg: 'w7-e2'`） |
| `w7-e3` | `public/assets/cg/w7-e3.jpg` / `.webp` | 山门 · 测灵石 | 少年一掌按上测灵石碑，石纹自掌下亮起青金裂纹，广场人群远远围着。 | `img: 'w7-e3'`（或 `cg: 'w7-e3'`） |
| `w7-e4` | `public/assets/cg/w7-e4.jpg` / `.webp` | 山门 · 屋檐罚跪 | 雨夜长廊下，少年跪在积水石板上，头顶一盏纸灯把雨丝照成金线。 | `img: 'w7-e4'`（或 `cg: 'w7-e4'`） |
| `w7-e5` | `public/assets/cg/w7-e5.jpg` / `.webp` | 山门 · 藏经阁夜读 | 深夜藏经阁，少年在齐顶书架之间就一盏孤灯偷读旧卷，光只照亮侧脸与书页。 | `img: 'w7-e5'`（或 `cg: 'w7-e5'`） |
| `w7-e6` | `public/assets/cg/w7-e6.jpg` / `.webp` | 山门 · 辞别山门 | 弟子背着行囊在门槛前回头望最后一眼，山门剪影框住远处云路与长阶。 | `img: 'w7-e6'`（或 `cg: 'w7-e6'`） |
| `w7-e7` | `public/assets/cg/w7-e7.jpg` / `.webp` | 剑冢 · 拔古剑 | 浅水剑冢中，剑修双手握住一柄插在石中的古剑，冷光从崖缝落下，水花与红绸同时扬起。 | `img: 'w7-e7'`（或 `cg: 'w7-e7'`） |
| `w7-e8` | `public/assets/cg/w7-e8.jpg` / `.webp` | 剑冢 · 万剑低鸣 | 剑修立于万剑环阵中央，四周古剑齐齐向中心倾斜低鸣，天光自正上方压成光柱。 | `img: 'w7-e8'`（或 `cg: 'w7-e8'`） |
| `w7-e9` | `public/assets/cg/w7-e9.jpg` / `.webp` | 剑冢 · 断剑重铸 | 炉火旁老匠与弟子对锤重铸断剑，赤红火星沿对角线飞溅，暗青洞窟只亮一炉。 | `img: 'w7-e9'`（或 `cg: 'w7-e9'`） |
| `w7-e10` | `public/assets/cg/w7-e10.jpg` / `.webp` | 剑冢 · 雾中剑灵 | 弟子背对镜头面对雾中巨型剑灵，万剑悬空，一道冷光斜贯两者之间。 | `img: 'w7-e10'`（或 `cg: 'w7-e10'`） |
| `w7-e11` | `public/assets/cg/w7-e11.jpg` / `.webp` | 剑冢 · 守剑婢点灯 | 守剑婢侧身把一盏小灯放在剑碑前，一排排古剑向深处退去，暖光只照她手边。 | `img: 'w7-e11'`（或 `cg: 'w7-e11'`） |
| `w7-e12` | `public/assets/cg/w7-e12.jpg` / `.webp` | 剑冢 · 雨中折剑 | 暴雨里剑修举剑劈向巨石，剑身折断、红绳崩开，闪电把断片照成白色。 | `img: 'w7-e12'`（或 `cg: 'w7-e12'`） |
| `w7-e13` | `public/assets/cg/w7-e13.jpg` / `.webp` | 后山 · 三界门开 | 提灯弟子站在三拱石门之前，中央门洞渗出幽青雾光，石阶与群鸟被光勾出轮廓。 | `img: 'w7-e13'`（或 `cg: 'w7-e13'`） |
| `w7-e14` | `public/assets/cg/w7-e14.jpg` / `.webp` | 后山 · 心渊塔垂降 | 弟子沿铁链垂降塔侧深渊，手中孤灯在巨塔与黑崖之间晃出一团暖光。 | `img: 'w7-e14'`（或 `cg: 'w7-e14'`） |
| `w7-e15` | `public/assets/cg/w7-e15.jpg` / `.webp` | 后山 · 黑潭照影 | 弟子蹲在黑潭边伸手触水，水面倒影却不是自己，月光束落在倒影与水纹之间。 | `img: 'w7-e15'`（或 `cg: 'w7-e15'`） |
| `w7-e16` | `public/assets/cg/w7-e16.jpg` / `.webp` | 后山 · 崖边灵草 | 弟子在崖壁采到发光灵草，雾中巨蛇之影自右上盘起，一束光只照亮手中草叶。 | `img: 'w7-e16'`（或 `cg: 'w7-e16'`） |
| `w7-e17` | `public/assets/cg/w7-e17.jpg` / `.webp` | 后山 · 旧阵眼启 | 俯看圆形旧阵窟，弟子跪在阵心嵌入断剑，阵纹自中心亮起青金光线，顶缝冷光直落。 | `img: 'w7-e17'`（或 `cg: 'w7-e17'`） |
| `w7-e18` | `public/assets/cg/w7-e18.jpg` / `.webp` | 后山 · 忘川放灯 | 弟子站在木栈桥头放走一盏纸灯，黑河上漂满灯火，红绳在指间垂下。 | `img: 'w7-e18'`（或 `cg: 'w7-e18'`） |
| `w7-e19` | `public/assets/cg/w7-e19.jpg` / `.webp` | 渡劫 · 雷云聚顶 | 孤峰石台上剑修独立，剑插石缝，头顶雷云旋成巨涡，衣袍与残幡被狂风掀起。 | `img: 'w7-e19'`（或 `cg: 'w7-e19'`） |
| `w7-e20` | `public/assets/cg/w7-e20.jpg` / `.webp` | 渡劫 · 第一道雷 | 剑修腾空斜斩向落雷，白蓝电光把剑身与人影照成剪影，碎石与雨向四周炸开。 | `img: 'w7-e20'`（或 `cg: 'w7-e20'`） |
| `w7-e21` | `public/assets/cg/w7-e21.jpg` / `.webp` | 渡劫 · 心魔镜 | 剑修跪坐在浮空黑镜前，镜中映出另一个自己，红绳缠腕，一道冷光横贯两人之间。 | `img: 'w7-e21'`（或 `cg: 'w7-e21'`） |
| `w7-e22` | `public/assets/cg/w7-e22.jpg` / `.webp` | 渡劫 · 同门护法 | 数名同门持剑围成护法阵，阵心弟子盘坐，青金屏障挡住圈外落雷，雨夜暖灯一点。 | `img: 'w7-e22'`（或 `cg: 'w7-e22'`） |
| `w7-e23` | `public/assets/cg/w7-e23.jpg` / `.webp` | 渡劫 · 丹炉挡雷 | 剑修以铜丹炉高举挡雷，炉口喷出药雾与符光，一条雷柱被炉盖劈成两股。 | `img: 'w7-e23'`（或 `cg: 'w7-e23'`） |
| `w7-e24` | `public/assets/cg/w7-e24.jpg` / `.webp` | 渡劫 · 剑开天门 | 剑修御剑冲入云海之上，剑光劈开雷云露出巨门，金光与红绸自下而上贯穿画面。 | `img: 'w7-e24'`（或 `cg: 'w7-e24'`） |
| `w7-e25` | `public/assets/cg/w7-e25.jpg` / `.webp` | 暮年 · 旧剑归鞘 | 白发老者坐在廊下台阶，把旧剑缓缓推回鞘中，一道低斜暖光穿过庭院照亮尘与落叶。 | `img: 'w7-e25'`（或 `cg: 'w7-e25'`） |
| `w7-e26` | `public/assets/cg/w7-e26.jpg` / `.webp` | 暮年 · 灯下命簿 | 雨夜窗边，老者就一盏油灯在旧命簿上落笔，红线系在册角，窗缝漏进一道冷光。 | `img: 'w7-e26'`（或 `cg: 'w7-e26'`） |
| `w7-e27` | `public/assets/cg/w7-e27.jpg` / `.webp` | 暮年 · 山巅望云 | 老者拄杖立在崖边远望云海落日，身影很小，天光与云海把画面拉得很宽。 | `img: 'w7-e27'`（或 `cg: 'w7-e27'`） |
| `w7-e28` | `public/assets/cg/w7-e28.jpg` / `.webp` | 暮年 · 松下对坐 | 两老者在古松下石桌对坐，一人把旧信物与红线推过桌面，树隙暖光落在两人手间。 | `img: 'w7-e28'`（或 `cg: 'w7-e28'`） |
| `w7-e29` | `public/assets/cg/w7-e29.jpg` / `.webp` | 暮年 · 树下坐化 | 老者在古树洞中盘坐，身形化作墨蝶与光尘缓缓散开，顶上一束光柱与远处弟子剪影。 | `img: 'w7-e29'`（或 `cg: 'w7-e29'`） |
| `w7-e30` | `public/assets/cg/w7-e30.jpg` / `.webp` | 暮年 · 传灯 | 山门雪夜，老者把一盏灯与一把旧剑交到年轻弟子手中，灯火在两人之间亮成唯一暖光。 | `img: 'w7-e30'`（或 `cg: 'w7-e30'`） |

---

## 4. 风格与卡面验收对照

| 卡面要求 | 落法 | 结果 |
|---|---|---|
| 30 张配 E1 高光事件卡，1:1 对应 | 30 张按 5 类 × 6 张成套，逐张主题见 §3；`naming-map.json` 给 E1 对齐 | ✅ 30 张 / 30 artKey |
| 每张独立当截图的瞬间（人物姿态+环境+一束光/一个动作），非氛围空镜 | 逐张指定人物动作/姿态 + 地貌/建筑/器物 + 一束光或动作（拔剑/撞钟/折剑/落雷/点灯/放灯/收剑/传灯…） | ✅ 逐张检视 30/30 |
| 同一批不出现「同构图换颜色」 | 构图类型：跪阶/仰拍钟楼/侧身石碑/俯拍雨院/内景书架/门洞回望/斜向拔剑/径向剑阵/侧向打铁/过肩巨灵/侧身放灯/雨中对角/对称三门/高塔垂降/贴水倒影/崖壁对角/俯视阵窟/栈桥灯河/孤峰低机位/腾空斜斩/左右镜像/圆形护法/前景丹炉/仰视飞升/廊下侧景/窗边内景/大远景崖边/松下双人/中央坐化/雪夜双人 | ✅ 见 contact sheet |
| 暗黑古风、墨色与朱砂、胶片颗粒、不要 AI 平滑渐变 | 与 B1 同源后处理：暗部压低+S 曲线、去饱和 0.80、朱砂/暖灯保护、墨青暗部；CC0 `paper.jpg` 高频纤维+低频云斑；单色胶片颗粒+色噪+尘点/细划痕；干笔轻锐化 | ✅ 与 B1 contact sheet 并置一致 |
| 16:9 可裁 + 事件卡上部显示 + 压暗安全区 | 1280×720；中央关键带 x12–88% / y22–78% 保持明亮（桌面 560×200≈2.8:1 裁切仍在安全区）；外 12% 左右/顶底压暗 ≤18%、椭圆暗角 0.30；主体动作在中央 | ✅ 见 `screenshots/` 1440/390 |
| 无文字、无印章、无伪字、无水印、无边框 | 正式图本体无字/印/logo/框；发现 e13 红布条伪字、e23 纸符伪字、e26 命簿伪字后已重生为纯空白无字；平台「AI生成」角标裁底部 9% | ✅ 人工复核 + `corners-watermark-check.png` |
| JPG ≤160KB + WebP 双份 | JPG 154,394–159,631 B；WebP 154,816–159,636 B；二分质量逼近上限 | ✅ 60/60 |
| 缺图统一「墨迹纹样」兜底，不得留白 | `cgBanner()` 外层为墨青/暖金/朱砂多层径向渐变墨迹底；`<picture>` 加载失败隐藏，露出墨迹纹样，不破版/不留白 | ✅ `fallback-ink-1440.jpg` + 程序断言 |
| 30 张全接入 + 截图 ≥8 张 | `src/scenes.js` 支持 `img` + WebP/JPG；现有 `?cg=` 通道与 `card.img` 双验证 30/30；截 8 张 1440 事件卡 + 1 张 390 + 1 张兜底 | ✅ 10 张截图 |

---

## 5. 落位建议

1. **运行时路径**：`public/assets/cg/w7-e{1..30}.{jpg,webp}`（卡面 `assets/cg/w7-e{n}.jpg` 对应 `public/assets/cg/`，Vite/`publish.sh` 已将 `cg` 纳入复制/发布白名单 `for d in ... cg ...`，无需改发布脚本）。
2. **E1 事件卡接线**：`card.img = 'w7-eN'`（或 `cg`）；`showEventCard` 取 `card.cg || card.img || 主线 id 派生`，`cgBanner()` 输出 `<picture>`：WebP 优先、JPG 兜底，200px 高、`object-fit: cover`，宽度随卡片（桌面 560 / 移动 390）。E1 若有独立 `artKey` 字段，可在事件数据里直接映射到 `img`。
3. **裁切安全区**：桌面横幅 560×200（约 2.8:1）会居中裁掉 16:9 的上下各约 18%，移动端 390×200（约 1.95:1）裁得更少；关键人物/动作/光束请保持在 **x 12–88%、y 22–78%**，外圈与顶底已压暗，适合卡片边缘过渡。
4. **缺图兜底**：`?cg=w7-missing` 可验；任何未落库/加载失败的 `img` 都显示统一墨迹纹样（不显示破图、不留白）。若后续要换统一纹样，改 `cgBanner()` 的 `ink` 渐变即可，一处生效。
5. **验收/预览**：现有美术验收通道 `scenes.html?cg=w7-eN` 可直接看单张事件卡；E1 合入后按真实事件卡再截 30 张/抽检 ≥8 张。
6. **图库/其他**：如需给 B8 图库或回顾面板复用，可直接引用同文件；本卡不新建 gallery 目录，避免与 B1/B8 落位冲突。

---

## 6. 改动文件清单与行号

| 文件 | 说明 / 关键位置 |
|---|---|
| `public/assets/cg/w7-e1..e30.jpg` / `.webp` | **新增 60 个运行时成品**（30 张 × JPG/WebP，1280×720，≤160,000 B） |
| `docs/review/w7/B2/w7-e1..e30.jpg` / `.webp` | 60 个证据副本（与运行时逐字节一致） |
| `docs/review/w7/B2/contact-sheet.png`、`contact-sheet-01..05.png` | 30 张总览 + 每册 6 张大图逐张检视 contact sheet |
| `docs/review/w7/B2/corners-watermark-check.png` | 30 张右下角裁切复核（确认「AI生成」标识已除） |
| `docs/review/w7/B2/inspection-report.json` / `.md` | 逐张检视报告（人工结论 + 程序指标） |
| `docs/review/w7/B2/manifest.json`、`integration-check.json`、`rights-ledger-verify.json`、`node-check.log` | 清单 / 接入验收 / 台账校验 / 语法检查证据 |
| `docs/review/w7/B2/screenshots/*.jpg` | 10 张接入截图：8 张 1440 事件卡（e1/e7/e12/e17/e20/e23/e26/e30）+ 1 张 390（e20）+ 1 张缺图兜底 |
| `deliver/W7-B2/prompts.json` | 30 条 prompt + 主题/构图/原始文件 sha256/尺寸/参数（raw 不入库） |
| `deliver/W7-B2/process_w7_b2.py` | 可复跑后处理脚本：裁标识/16:9/1280×720/调色/安全区/纸纤维/颗粒/尘点/二分压缩/contact sheet/manifest/检视报告 |
| `deliver/W7-B2/verify_w7_b2.py` | 可复跑验收脚本：文件门禁（60 文件、尺寸、体积、副本一致）+ 无头 Chrome 30/30 接入 + 10 张截图 + 缺图兜底断言 |
| `deliver/W7-B2/output-manifest.json` / `naming-map.json` | 逐张字节/sha256/质量/构图/主题；E1 对齐清单 |
| `src/scenes.js:7327–7340` | `cgBanner()`：改为 `<picture>`（WebP 优先 + JPG 兜底）+ 外层统一墨迹纹样渐变底；加载失败隐藏 picture 露出墨迹底；剥离扩展名/路径以兼容 E1 填值 |
| `src/scenes.js:7461–7462` | `cgName = card.cg || card.img || 主线 id 派生`：支持 E1 的 `img` 字段；不新增存档 key（仍写既有 `cgSeen`） |
| `docs/packaging/L-02-rights-ledger.json` | 追加 60 条 `group=w7_b2`（130→190 条）；全部 `clearance=BLOCKED`；更新 `scope_note` 计数 190 |
| `docs/packaging/L-02-rights-ledger.md` | 顶部 W7-B2 增补说明 + §0 计数/一致率 + §0.1 表新增 W7-B2 行（60 / 9,466,258 B；合计 190 / 45,705,657 B）+ 190 计数同步 |
| `docs/handoff/REPORT_W7-B2.md` | 本报告 |

明确未改：`deliver/W7-B1`、`public/assets/art/w7/**`、B3/B4 相关文件、路由（`scenes.html?first=1` / `yujian.html?from=index` / `shijing.html?from=index` / `panorama.html`）、存档 key（`lingxu.save.v1` 等）、`src/life.js`、`src/style.css`、`index.html`、`scenes.html`。

---

## 7. 逐张检视与证据索引

- 逐张检视报告：`docs/review/w7/B2/inspection-report.md`（表格版，含每张构图、体积、中心/边缘亮度比与人工备注）与 `inspection-report.json`（机器可读）。
- Contact sheet：
  - `docs/review/w7/B2/contact-sheet.png`（6×5 总览，1920×1080）
  - `docs/review/w7/B2/contact-sheet-01.png`（e1–e6）、`-02`（e7–e12）、`-03`（e13–e18）、`-04`（e19–e24）、`-05`（e25–e30）
  - `docs/review/w7/B2/corners-watermark-check.png`（30 张右下角复核）
- 逐张结论：**30/30 PASS**。共性检查：人物姿态 + 环境 + 光束/动作明确；非空镜；16:9 可独立截图；无文字/印章/伪字/水印/边框；边缘与顶底压暗、中央主体清晰；画风与 B1 对齐。
- 重生记录：`e13`（红布条首版带黑字→纯朱砂无字）、`e23`（纸符首版带黑字→空白无字纸片）、`e26`（命簿/卷轴首版带伪字→空白纸页）；最终图已人工复核。
- 接入截图（`docs/review/w7/B2/screenshots/`）：`event-card-1440-w7-e1.jpg`、`-e7`、`-e12`、`-e17`、`-e20`、`-e23`、`-e26`、`-e30`（8 张），`event-card-390-w7-e20.jpg`（1 张），`fallback-ink-1440.jpg`（1 张缺图墨迹纹样）。卡面横幅裁切后主体均在安全区，未见拉伸/白边/横向滚动。

---

## 8. 复跑命令与实测结果

> 环境：Linux / Python 3.13（Pillow/numpy/playwright）/ Node v22.23.4 / Chrome 157（`/opt/google/chrome/chrome`）。生图原始 JPG 不入库；`--src` 指向 30 张原始输出（`w7-e1.jpg..w7-e30.jpg`，2560×1440）。若需从零重生，按 `deliver/W7-B2/prompts.json` 的 prompt 逐张调用平台 `GenerateImage` 保存为 `w7-eN.jpg`（工具不返回模型/种子）。

```bash
# 1) 后处理（裁标识/16:9/1280×720/调色/安全区/纸纤维/颗粒/压缩/contact sheet/manifest/逐张检视）
python3 deliver/W7-B2/process_w7_b2.py --src /tmp/w7b2/raw

# 2) 文件门禁 + 30/30 事件卡接入 + 10 张截图（自带临时静态站点，无需 npm ci）
python3 deliver/W7-B2/verify_w7_b2.py

# 3) L-02 授权台账校验（应 190/190、100.00%）
node scripts/verify-rights-ledger.mjs

# 4) 语法检查（改了 src/scenes.js）
node --check src/scenes.js
```

| 命令 | 结果 | 证据 |
|---|---|---|
| `python3 deliver/W7-B2/process_w7_b2.py --src /tmp/w7b2/raw` | 30/30 输出 1280×720；JPG 154,394–159,631 B、WebP 154,816–159,636 B；全部 ≤160,000 B | `deliver/W7-B2/output-manifest.json`、`docs/review/w7/B2/manifest.json` |
| `python3 deliver/W7-B2/verify_w7_b2.py` | **pass: true**；文件 30 JPG + 30 WebP、尺寸/体积/副本一致通过；浏览器加载 **30/30**（`card.img`、WebP 优先）、缺图兜底通过、截图 10 张 | `docs/review/w7/B2/integration-check.json`、`docs/review/w7/B2/screenshots/` |
| `node scripts/verify-rights-ledger.mjs` | **pass: true**；`matched=190`；`consistency_percent=100.00%`；missing/extra/hash/size/dup/incomplete 全 0；60 条 B2 `BLOCKED` | `docs/review/w7/B2/rights-ledger-verify.json` |
| `node --check src/scenes.js` | 通过（exit 0） | `docs/review/w7/B2/node-check.log` |

---

## 9. 残留待拍板

1. **生图条款/模型来源归档（BLOCKED，与 B1 同处置）**：平台 `GenerateImage` 未返回模型名/种子/权重许可；**60 条 L-02 全部标 `clearance=BLOCKED`，不伪标 CLEAR**。需 lead/W7-G5 法务补平台生图商用条款、模型卡/权重许可与 Steam 预生成 AI 披露回执后再改 CLEAR。
2. **「AI生成」标识裁除**：原始输出右下角自带平台标识，本卡按卡面「无水印」裁底部 9% 去除；若平台条款要求保留标识，需 lead 拍板替换或调整（与 B1 同一待拍板项）。
3. **E1 `artKey` 命名对齐**：E1 的 30 条高光事件与 artKey 建议可能晚于本卡；当前按 `w7-e1..w7-e30` 出成套并附 `naming-map.json`。E1 到位后若命名/顺序不同，按主题映射或重命名文件即可（不改画风/不需重画）；若 E1 的 30 个事件主题与 §3 有出入，需要按 E1 的真实事件微调个别画面或补拍。
4. **`src/scenes.js` 为多卡共用热文件**：本卡只做 2 处最小改动（7327–7340 `cgBanner`、7461–7462 `cgName` 支持 `img` + WebP/JPG + 墨迹兜底）。合入时需与 E1/其他 W7 卡的 `scenes.js` 改动对齐；若 E1 也改了 `cgName`，请保留 `card.cg || card.img` 与 `cgBanner` 兜底。
5. **真实事件卡截图**：E1 事件数据未合入本分支，30/30 接入与 8+ 截图通过现有 `?cg=` 验收通道 + `card.img` 注入验证；E1 落库后建议在真实事件卡再抽检 ≥8 张（尤其桌面 560×200 与 390 移动端安全区）。
6. **L-02 台账合并**：本分支基线 130 + B2 60 = 190；B1 分支另有 12 条 `w7_b1`。合并后应为 202 文件，需 lead 保留两边条目并重算 `scope_note`/合计（本卡未碰 B1 文件）。
7. **少量侧脸/正脸画面**：e3/e5/e6/e25/e28/e30 等含侧脸或正脸（其余多为背影/剪影/远景）；卡面未禁止露脸、B1 以背影为主。如美术口径要求一律背影/不露正脸，请 lead 拍板后可针对这 6 张重出（不影响其余 24 张）。
8. **低 q 图与细节**：因 160KB 上限 + 全幅颗粒，e12/e20/e22/e23 等雨/雷/炉火高细节图 JPG q28–37（视觉复核无明显块状，WebP 同源更平滑）；若后续允许提高体积上限（如 200KB）或降低颗粒，可释放更高压缩质量——当前严格按卡面 ≤160KB。
