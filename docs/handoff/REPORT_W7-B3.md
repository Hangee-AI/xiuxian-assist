# REPORT_W7-B3 · 核心 12 人立绘统一 + 阿蘅 4 表情

- 卡号：**W7-B3**（P0，B 轨美术）
- 日期：2026-12-19
- 基线：`lingxu/integration @ 2d1fa4f`（工作分支从该 commit 起；未 push `integration`/`main`，未 force）
- 交付分支建议：`deliver/W7-B3`（本报告与 `deliver/W7-B3/`、`docs/review/w7/B3/`、`public/assets/npc/w7/`、`src/scenes.js`、L-02 台账同一提交；合入冲突由 lead 处理）
- 范围：**只做 B3**。未改 B1 `public/assets/art/w7/**`、未改 A3 `index.html` / `src/main.js`、未碰 B2/B4；未改路由、存档 key、数值判定。
- 结论：**16/16 张落位、全链路透明底 PNG8 且 ≤200KB、人物面板/事件卡/命簿/结局登场已接线、无「立绘暂缺」、32 张（16×2 视口）实机截图全部加载成功**；生图模型/条款拿不到 → 按 B1 口径 L-02 全标 **BLOCKED**（未伪标 CLEAR）。

---

## 1. 做了什么（结果先看）

1. **12 人立绘 + 阿蘅 4 表情**共 16 张，落 `public/assets/npc/w7/*.png`：
   - 12 人基础立绘：`aheng`（阿蘅·静/基础）、`shen` 沈三、`qingwu` 青梧、`baitang` 白棠、`xiaoman` 小满、`peiqi` 裴七、`zhouyan` 周砚、`zhaoyu` 赵阈、`jiangyi` 绛衣、`swordmaid` 守剑婢、`lib_clerk` 老执事、`zongzhu` 宗主。
   - 阿蘅 4 表情：`aheng-jing.png`（静）/ `aheng-xiao.png`（笑）/ `aheng-shang.png`（伤）/ `aheng-jue.png`（决）。四张来自**同一张 2×2 表情分镜**裁切，保证同一张脸；情绪差靠眼/眉/嘴角/头肩姿态/手部动作共同拉开（见 §4）。
2. **运行时落位（`src/scenes.js`）**：
   - 新增 `W7B3_PORTRAITS` 接入层，优先于原 H-04R / 旧立绘回退链；`portraitUrl / portraitSrcset / portraitIsH04r / portraitFbAttr / portraitAttrs` 增加 `hint` 参数，用于区分共用 `art=b_01.png` 的沈三/周砚（周砚按 `id/who='zhouyan'|'周砚'` 命中 `zhouyan.png`）。
   - 人物面板（`.pp-art` 116/118×152/154）、人物栏头像（30px）、命簿「身边人」小卡（34px）、事件卡立绘位（128×172）、结局登场（72px）、命簿主角头像与 HUD 阿蘅头像全部复用这 16 张；W7 立绘沿用 `img.h04r` 的旧纸底色（`#efe2c4`）作为**统一底**，透明底 PNG 叠在统一纸底上，不再出现白边/透明漏底。
   - 阿蘅 4 表情：命簿「人物」页新增**立绘表情**四选切换（静/笑/伤/决），仅页面内存态，**不写存档**；事件卡可用 `art:'aheng-jing.png'` 等直接复用（`artMap` 已登记）。
   - 事件卡遇到 W7 立绘时不再渲染背后的「立绘暂缺」占位层（`hasW7 ? '' : ...`），视觉和 DOM 都不出现「立绘暂缺」。
3. **风格硬约束**：暗黑古风、墨线 + 有限色（墨黑 / 青绿 / 朱砂 / 旧纸 / 暖金），平台生图 + 后处理统一 768×1024 透明底；面部与手部保留手绘墨线与枯笔纹理，非塑料/非 3D 光滑；3 张不合格试稿已弃用重出（见 §5）。
4. **授权台账**：16 条 `group=w7_b3` 写入 `L-02-rights-ledger.json` 与 md；`clearance=BLOCKED`（原因见 §7），`verify-rights-ledger` 100% 一致。

---

## 2. 改动文件 + 行号

### 2.1 运行代码（热文件，顶部已加标注段）

| 文件 | 位置 | 改动 |
|---|---|---|
| `src/scenes.js` | L1–L8 | **W7-B3 触碰标注段**（范围/回滚方式/不改路由存档 key） |
| `src/scenes.js` | L278–L343 | `W7B3_PORTRAITS`（16 槽、`artMap`、`hintMap`、`heroExpr`、`heroExpr` 内存态、`w7b3Key/w7b3SlotUrl/w7b3HeroUrl/w7b3HeroExprBar`） |
| `src/scenes.js` | L345–L394 | `portraitUrl / portraitSrcset / portraitIsH04r / portraitFbAttr / portraitAttrs` 增 `hint`，W7 优先、原 H-04R/旧图回退保持 |
| `src/scenes.js` | L411–L415 | `heroFaceUrl(expr)` / `heroFaceHasH04r(expr)` 支持阿蘅表情 |
| `src/scenes.js` | L6460 | 命簿「身边人」小卡传 `pp.id` hint（阿蘅主角头像等） |
| `src/scenes.js` | L6577、L6591 | 命簿主角头像接阿蘅表情；插入 `w7b3HeroExprBar()` 四表情切换条 |
| `src/scenes.js` | L6702–L6718 | `bindBio()` 绑定 `[data-hero-expr]`，仅内存切换，不改档 |
| `src/scenes.js` | L7560–L7576 | 事件卡：`artHint = card.who / pid / id`；W7 图不渲染「立绘暂缺」 |
| `src/scenes.js` | L8098、L8106 | 结局登场筛选/渲染传 `p.id` hint |
| `src/scenes.js` | L9099–L9104 | `preloadArt(name, hint)` 走 W7 URL |
| `src/scenes.js` | L10452、L10823、L10844、L10916 | 命簿小卡、事件卡角色、人物栏头像、人物面板立绘传 id hint |

**不碰**：`index.html`、`src/main.js`（A3 标题页）、`public/assets/art/w7/**`（B1）、B2/B4 文件、任何路由表/存档 key（`lingxu.save.v1` 未变）。

### 2.2 新增资产（16 张）

`public/assets/npc/w7/`（合计 **2,677,888 B**，全部 768×1024 PNG8 透明底）：

| key / 文件 | 角色 | 字节 | 调色板 | 透明像素占比 | 备注（识别点） |
|---|---|---:|---:|---:|---|
| `aheng.png` | 阿蘅（基础/静） | 184,001 | 128 色 | 见 verify-report | 19 岁，墨青弟子袍+朱砂领/发带，高发髻，腰挂竹简 | 
| `aheng-jing.png` | 阿蘅·静 | 192,196 | 128 色 | 同上 | 平视、肩放松、嘴角收住 |
| `aheng-xiao.png` | 阿蘅·笑 | 187,712 | 128 色 | 同上 | 眼弯、头微倾、手抚衣领、肩松 |
| `aheng-shang.png` | 阿蘅·伤 | 169,849 | 128 色 | 同上 | 眉上扬、眼湿红、低头、手攥前襟 |
| `aheng-jue.png` | 阿蘅·决 | 169,259 | 128 色 | 同上 | 咬牙、眉压低、下颌抬、肩前倾 |
| `shen.png` | 沈三 | 136,495 | 96 色 | 同上 | 27 岁男，胡茬、懒笑、灰褐短袍、背后白布缠剑、酒葫芦 |
| `qingwu.png` | 青梧 | 182,074 | 128 色 | 同上 | 21 岁女，淡青纱裙、白玉簪、药篮+旧卷、溪边柔笑 |
| `baitang.png` | 白棠 | 171,417 | 128 色 | 同上 | 22 岁女，米白劲装、高马尾、铜丝缠旧剑鞘、缠布伤手 |
| `xiaoman.png` | 小满 | 129,142 | 96 色 | 同上 | 15 岁，矮小圆脸雀斑、泥点、双短辫、药篓+药草、缺牙笑 |
| `peiqi.png` | 裴七 | 152,023 | 96 色 | 同上 | 30 岁男，风霜脸、蓑衣、扁担药筐、腰间暖灯 |
| `zhouyan.png` | 周砚 | 182,474 | 128 色 | 同上 | 20 岁男，干净高髻、靛青剑修袍、竖持亮剑、冷静 |
| `zhaoyu.png` | 赵阈 | 185,026 | 128 色 | 同上 | 24 岁男，清瘦黑眼圈、低束发、深青内门袍、旧书、白孝绳、墨指 |
| `jiangyi.png` | 绛衣 | 181,528 | 128 色 | 同上 | 27 岁女，玄黑朱红暗袍、松散发+旧银簪、手指半块碎玉、讥笑 |
| `swordmaid.png` | 守剑婢 | 175,651 | 128 色 | 同上 | 22 岁女，灰蓝粗布婢装、紧低髻布带、双手竖抱无名剑、腰插抹布 |
| `lib_clerk.png` | 老执事 | 139,029 | 96 色 | 同上 | 70 岁男，驼背、灰白长须、旧靛袍、旧书+卷轴、墨黑手指 |
| `zongzhu.png` | 宗主 | 140,012 | 128 色 | 同上 | 48 岁男，玄黑金纹宗主袍、金冠髻、短须、背手、腰挂青玉牌 |

- 单张最小 **129,142 B**，最大 **192,196 B**（≤200KB/张，含 2KB 安全余量）。
- 透明通道保留半透明边缘（PNG8 调色板 alpha），不是二值抠图；背景为真透明（纸白底已抠除）。
- 原始平台输出尺寸 1680×2240；成品统一 768×1024（3:4 半身），人物底边对齐画布底边，水平居中。
- `docs/review/w7/B3/` 另存 16 张复核副本 + 总览 `contact-sheet.png` + 阿蘅表情对照 `expressions-aheng.png` + 去标识检查 `watermark-check.png`。
- `deliver/W7-B3/`：`process_w7_b3.py`（可复跑后处理）、`capture_w7_b3_screens.py`（截图）、`verify_w7_b3.py`（自检）、`output-manifest.json`（逐张字节/哈希/落位坐标）、`prompts.json`（16 条 prompt + 原始 raw 哈希 + 弃稿原因）。

### 2.3 L-02 授权台账

| 文件 | 改动 |
|---|---|
| `docs/packaging/L-02-rights-ledger.json` | 追加 16 条 `group=w7_b3`、`clearance=BLOCKED` 条目；`scope_note` 更新为 146 文件 |
| `docs/packaging/L-02-rights-ledger.md` | L5–L6 增补 W7-B3 行；L14–L15、L36–L37 计数 130→146 / 36,239,399→38,917,287；L216 同步 146；末尾新增 §16 W7-B3 增补（生成方式/去标识/授权 BLOCKED/落位/校验） |

> 当前基线 `lingxu/integration@2d1fa4f` 未含 B1 台账增补（B1 在独立 `deliver/W7-B1` 分支）；本卡只在本基线 130 条上追加 16 条 → 146 条。若 B1 先合入，合并时把本卡 16 条保留、计数按 158 重算即可（无字段冲突，group 不同）。

---

## 3. 落位与复用（人物面板 / 事件卡 / 名场面 / 命簿）

| 场景 | 代码位置 | 表现 |
|---|---|---|
| 人物面板立绘 | `scenes.js` L10916 (`panelPerson`, `.pp-art`) | 116×152（实机 118×154）显示 11 人；周砚按 `p.id='zhouyan'` 区分沈三 |
| 人物栏头像 | L10844（`renderPeopleRail`, `.pr-face`） | 30px 圆头像复用同一张；`rail` 可见小满/白棠/沈三/绛衣/裴七/赵阈等 |
| 命簿「身边人」小卡 | L6460（`.bh-people`） | 34px 头像复用（沈三/小满/白棠等） |
| 事件卡立绘位 | L7560–L7576（`showEventCard`） | 128×172；阿蘅 5 张（基础+4 表情）由 `art:'aheng*.png'` 直接命中；W7 卡不渲染「立绘暂缺」 |
| 结局登场 | L8098/L8106（`endingCastBlock`） | 72px 头像，已见过且有立绘的人物按亲疏排三张 |
| 命簿主角头像 / HUD | L6577/L411 | 默认 `aheng-jing.png`，可切静/笑/伤/决，仅内存态 |
| 命簿表情切换 | L6591 + L6702–L6718 | 「立绘表情 静/笑/伤/决」四个按钮；不写 localStorage、不改存档 key |

已实机验证：
- 11 人人物面板逐人打开，`img.src` 均以 `/assets/npc/w7/<key>.png` 结尾、`naturalWidth=768`、面板内无「立绘暂缺」。
- 阿蘅基础+4 表情在事件卡逐张开图；命簿切换 4 表情后 `img.src` 依次变为 `aheng-xiao/shang/jue/jing.png`。
- 周砚事件卡用旧数据共用 `art:'b_01.png'` + `who:'周砚'`，实际落到 `zhouyan.png`（不误用沈三）。
- 1440/390 两视口显示尺寸：人物面板 118×154，事件卡 128×172；390 下无横向滚动、面板正常显示。

---

## 4. 风格与 12 人可辨识性 / 阿蘅表情差分

- **硬约束落地**：暗黑古风、墨线 + 有限色（墨黑/青绿/朱砂/旧纸/暖金）；无高饱和霓虹、无 3D 塑料高光。脸部是手绘墨线+淡彩+枯笔肌理；手部做逐张检查，发现多指/畸形或画风偏动漫的 3 张弃稿重出（赵阈 v1 多指→v2 单手持书五指；绛衣 v1 偏中性/玉不明确→v2 明确女性+碎玉；小满 v1 偏水彩萌系→v2 窄眼墨线+泥点缺牙）。
- **12 人一眼分清**（年龄/体型/衣饰/职业痕迹）：
  - 阿蘅 19 岁墨青朱领+竹简；沈三 27 岁胡茬懒笑+灰褐袍+背后白缠剑+酒葫芦；青梧 21 岁淡青纱+白玉簪+药篮旧卷；白棠 22 岁米白劲装+高马尾+缠布伤手+铜丝旧鞘；小满 15 岁矮小圆脸雀斑泥点+双辫+药篓；裴七 30 岁风霜+蓑衣+扁担药筐+暖灯；周砚 20 岁干净高髻+靛青袍+竖剑；赵阈 24 岁清瘦黑眼圈+低束发+旧书+白孝绳+墨指；绛衣 27 岁玄黑朱红+松散发+旧银簪+半块碎玉；守剑婢 22 岁灰蓝粗布+紧髻布带+竖抱无名剑+抹布；老执事 70 岁驼背灰白长须+旧靛袍+旧书卷+黑指；宗主 48 岁玄黑金纹+金冠短须+背手+青玉腰牌。
- **阿蘅 4 表情不是只换嘴**：
  - 静：平视、眉平、唇闭、肩正、双手收在身前；
  - 笑：眼弯卧蚕、眉尾松、嘴角扬+露齿、头微侧、肩松、手轻抚领口；
  - 伤：眉心蹙上扬、眼湿发红、眼角下垂、低头、唇抿、手攥前襟；
  - 决：眉压低、目光直刺、咬牙、下颌抬、上身前倾、发带与衣领带风势。

---

## 5. 生图与后处理（可复跑）

- 生成：平台 `GenerateImage`（2026-12-19；模型/seed 未由工具返回）；raw 1680×2240，13 张（12 人 + 1 张 2×2 阿蘅分镜）；另有 3 张弃稿（`zhaoyu.jpg` / `jiangyi.jpg` / `xiaoman.jpg`，原因见 `prompts.json`）。
- 去角标：raw 右下角有「AI生成」标识，按 B1 同口径在抠底前裁除（单张裁底部 200px；四格分镜每格裁顶部分隔线 20px + 底部 190px）；成品 `watermark-check.png` 检查底部条带无角标。
- 抠透明底：中性纸白从边缘漫水 → 轮廓 36px 内按白度量做软 alpha（消除深色 UI 白边）→ 青梧白玉簪用保护框保留；白棠因白裳偏暖，改用中性纸白判底避免啃白衣；厚实白色道具/白衣未被吃掉。`keep_big_components` 去掉纸面噪点/孤立墨点。
- 输出：重排 768×1024 透明底 → PNG8 调色板量化（优先 128 色，超 198KB 自动降 96/72/64 色），单张 ≤200KB。
- raw 不入库；`deliver/W7-B3/prompts.json` 记录 16 条 prompt 与原始 raw 文件大小/sha256；复跑时把 raw 放 `--src` 目录即可。

### 复跑命令

```bash
# 0) 依赖：python3 + Pillow + numpy（生成原始图需要平台 GenerateImage；raw 不入库）
python3 -m pip install pillow numpy

# 1) 后处理（需 raw 目录：aheng_base/shen/qingwu/baitang/xiaoman_v2/peiqi/zhouyan/zhaoyu_v2/jiangyi_v2/swordmaid/lib_clerk/zongzhu .jpg + aheng-sheet.jpg）
python3 deliver/W7-B3/process_w7_b3.py --src /tmp/b3raw
# 产出：public/assets/npc/w7/*.png（16）、docs/review/w7/B3/*.png、deliver/W7-B3/output-manifest.json

# 2) 实机截图（Playwright Firefox/Chromium；脚本会自动生成临时 dev HTML 并清理）
npx vite --host 127.0.0.1 --port 5174 --strictPort
python3 deliver/W7-B3/capture_w7_b3_screens.py --base http://127.0.0.1:5174/.tmp-b3-dev.html
# 产出：docs/review/w7/B3/screens/{1440,390}/*.png + screens.json

# 3) 一键验收（资产/透明/SHA/代码落位/未碰禁改文件/台账/32 张截图）
python3 deliver/W7-B3/verify_w7_b3.py
# 产出：docs/review/w7/B3/verify-report.json（pass=true）

# 4) 台账与回归
node --check src/scenes.js
node scripts/verify-rights-ledger.mjs
node scripts/test-save.mjs          # 15 PASS / 0 FAIL
node scripts/test-probe-html.mjs    # 6 PASS / 0 FAIL
node scripts/test-first-hour.mjs    # 88 PASS / 0 FAIL / 1 既有 WARN
```

### 本次实际结果

- `process_w7_b3.py`：16 张 → 全部 768×1024 PNG，最大 192,196 B，合计 2,677,888 B。
- `verify_w7_b3.py`：`pass=true`；`assets=16`、`asset_bytes=2677888`、`asset_max_bytes=192196`、`screens_pairs=32`、`warnings=0`、`errors=[]`；台账 `match 146/146, package_bytes=38917287`。
- `node --check src/scenes.js`：通过。
- `verify-rights-ledger.mjs`：`pass=true`，146/146，100.00%。
- `test-save.mjs` 15 PASS；`test-probe-html.mjs` 6 PASS；`test-first-hour.mjs` 88 PASS / 0 FAIL（1 既有 WARN：陈执事记忆点排期，非本卡引入）。
- 浏览器实机：1440×900 / 390×844 两档；16 张×2 = 32 张必交截图全部加载（`naturalWidth=768`）、`placeholder=false`；另附 `bio-aheng`（命簿表情条）、`eventcard-zhouyan`（周砚/沈三共用 art 区分）、`people-overview`（人物栏）共 38 条记录（`screens.json`）。

---

## 6. 证据路径

- 成品预览：`docs/review/w7/B3/contact-sheet.png`（16 张总览）、`docs/review/w7/B3/expressions-aheng.png`（阿蘅 4 表情）、`docs/review/w7/B3/watermark-check.png`（底部去角标检查）。
- 实机截图：
  - `docs/review/w7/B3/screens/1440/`：11 张 `person-*.png` + 5 张 `eventcard-aheng*.png` + `bio-aheng.png`、`eventcard-zhouyan.png`、`people-overview.png`（19 张）。
  - `docs/review/w7/B3/screens/390/`：同上 19 张。
  - 记录：`docs/review/w7/B3/screens.json`（每张 src / naturalSize / displaySize / placeholder）。
- 自检：`docs/review/w7/B3/verify-report.json`、`docs/review/w7/B3/verify-rights-ledger.json`。
- 交付脚本/清单：`deliver/W7-B3/process_w7_b3.py`、`capture_w7_b3_screens.py`、`verify_w7_b3.py`、`output-manifest.json`、`prompts.json`。
- 原始 16 张复核 PNG：`docs/review/w7/B3/<key>.png`。

---

## 7. 授权台账（按 B1 处置：BLOCKED）

- 16 条均写入 `docs/packaging/L-02-rights-ledger.json`，`group=w7_b3`，`status=in_package`，`clearance=BLOCKED`；md §0/§16 同步。
- BLOCKED 原因：`GenerateImage` 工具**未返回模型名称/权重/版本/seed/商用条款**，无法像 H-03/H-04R（DreamShaper-8+LCM）那样归档 license 全文与官方权重哈希；原始输出右下角带「AI生成」角标已按 B1 同口径裁除，但平台条款是否要求保留标识、输出能否商用/需何披露均**拿不到凭证**。
- 按用户要求：**不伪标 CLEAR**；待 lead/用户补平台模型/条款凭证与 Steam 预生成 AI 披露回执；若条款要求保留「AI生成」标识，需拍板是保留标识还是替换为已清权素材（当前成品已裁角标）。
- 未引入任何第三方素材；原始生成提示词/哈希记录在 `deliver/W7-B3/prompts.json`。

---

## 8. 已知限制 / 残留待拍板

1. **模型与条款 BLOCKED（P0）**：平台生图模型/条款/商用许可与 Steam AI 披露回执需 lead 补齐；补齐前这 16 条不得对外宣称「已清权」。
2. **「AI生成」角标处置**：按 B1 先裁除并记入 `modifications`；若平台条款要求保留，需 lead 二选一（保留角标重出 / 换已清权源）。
3. **统一底口径**：卡面写「统一底」，你补充「透明底」。当前交付为**透明底 PNG**，游戏内通过既有 `img.h04r` 旧纸底 `#efe2c4` 统一展示；如果 lead 希望统一成深墨底而非旧纸底，只需改 `scenes.js` 里 W7 的 `class`/一小段 CSS（或回炉加底色），素材透明层无需重出。
4. **阿蘅基础立绘 vs 四表情**：`aheng.png` 为单独出的高发髻基础稿（人物面板/HUD 默认用），四表情来自同一分镜（脸/衣/发一致，构图略近）；若希望基础稿与四表情完全同源，可删 `aheng.png` 并把基础映射到 `aheng-jing.png`（1 行 `files.aheng` 改动），但验收会出现两张同图，故当前保留独立基础稿。
5. **周砚与沈三共用旧 `art=b_01.png`**：已在所有现存人物面板/事件卡/结局/命簿调用点传 `id/who` hint 区分；若后续新代码只传 `art` 不传 hint，会回落到沈三——建议 E5 新增卡片时统一走 `who` 或把周砚 `art` 改为独立值（涉及旧数据，本卡未改）。
6. **无 256/40 派生档**：为保持「12+4 张」计数与台账干净，16 张均单档 768×1024（129–192KB）；人物栏 30px 头像会复用主图（同 URL 浏览器缓存，实测可读）。若后续 G-03 性能门禁要求缩略图独立档，可补 `w7/derived/` 并同步台账。
7. **阿蘅主线文案中的表情触发**：本卡只接立绘层与命簿切换；事件/主线按情绪选用 `aheng-jing/xiao/shang/jue.png` 的挂接留给 E5/W7 内容卡（`artMap` 已可用）；本卡未改任何事件文本或判定。
