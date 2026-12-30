# R-41 · 宗门撤背景 + 年度行动整屏页（1.0.0-rc.16）

日期：2026-12-30 · 分支：`relay/r35-a`

## 1. 用户反馈
- 对 R-40 批 1 宗门页截图回「这个背景什么鬼 太难看了 删掉」，随后「然后继续」。
- 处理：宗门页撤掉 `sect-map-v3.webp` 山景背景；接着做队列下一项「年度行动」。

## 2. 玩家可见改动

### 2.1 宗门页去背景（`src/scenes.js` / `scenes.html`）
- 新增 `BARE_PAGE_IDS = ['sect']`：`openPanel()` 对宗门不再输出 `.scene-stage-bg` / `.scene-stage-shade`，也不退回普通居中 `.panel`，而是 `scene-stage scene-stage-page scene-stage-bare` + `.scene-page` 铺满整屏。
- 删除「灵墟山门」中央空洞列与左栏「山门」水印；桌面改双栏内容（左：位子/长老/徒弟，占 64%；右：山门年景/出门历练/执事房差事，占 136%），手机上下两段通栏。
- 墨色页面底：低饱和蓝墨径向微光 + 细纸纹 + 深墨渐变，无任何山景图片。
- 炼丹房/制符台（`alchemy` / `fu`）背景未动，仍保留场景图。

### 2.2 年度行动改整屏「岁计」页（`src/scenes.js` / `scenes.html #r41-annual-page`）
旧的「底部大对话框 + 右下窄签条」布局（390 仅 140px 宽选项、10px 级小字、上方 60% 空地图）整体替换为三套整屏页：

1. **三张行动卡（`data-d4-mode="hand"`）**
   - 顶栏：印章「年」+ 第 N 年 · 岁数 · 年度行动 + 「今年怎么过」；右侧余寿 + 返回舆图 Esc。
   - 桌面三列大卡（393×380 @1440），手机单列通栏（326 宽 @390）可滚动；每张卡含编号、标签、推荐、行动名+做法、描述、收益/风险/耗时三行、「选这张 · N 种做法 →」。
   - 修正旧版「耗时 耗 1 年」重复文案，改「耗时：1 年 · 寿元 -1 年」。
2. **确认页（`data-d4-mode="confirm"`）**
   - 顶栏「决」+ 第 N 年 · 年度行动 · 确认 +「这一年会失去什么」。
   - 左「要付出去的」逐条列寿元/光阴/必付；右「换来的 / 仍要担的」两块；桌面双栏居中，手机纵向。
   - 底部粘性操作条：主按钮金底深字「就这一年，去做（寿元 -N 年）」；手机竖排主按钮置顶、次按钮在下。保留 `[data-d4-back]` 文案「再想想 · 返回三张卡 / 再想想 · 返回」、「换一种做法」、「进这一处」。
3. **底栏直入的单项做法页（`data-d4-mode="action"`）**
   - 左侧说明 + 耗/得/险 + 推荐提示；右侧每项做法一张大卡（名称、说明、收益/风险/耗时），手机单列；右上「返回 · 收起 Esc」`[data-close]`。
- 键盘操作保留：Esc（手牌关/确认回退/选项页关）、数字选牌、方向键换焦点、Enter 确认；`data-d4-ready-ms` / `data-d4-degrade` / `d4-degraded` 保留。
- 覆盖全局 `#panel-root > .panel:not(.ev-vn){padding:62px 18px 28px !important}` 与 `.panel` 半透明背景：`#panel-root > .panel.annual-page` 固定铺满 100vw×100dvh、`padding:0 !important`、实色墨底。

## 3. 验证与证据
- `npm run build:all` exit 0。
- `npm run release:check` 全过；`validate-content.mjs` 0 ERROR / 2 既有 WARN；`test-first-hour.mjs` 87 PASS / 0 FAIL / 2 WARN。
- `qa-walk.mjs --vp 1440,390 --yearms 900 --maxiter 600`：**198 PASS / 0 FAIL**（含三张卡→确认→返回三张卡、底栏直入→确认→返回、当前行动返回文案、无横向溢出）。
- `/tmp/r41-annual-geo.mjs`：8 视口（1440/1280/1024/900/820/760/390/360）× hand/confirm/action = 24 组，`issues 0`（面板铺满、padding 0、无横溢、无按钮出界/裁切、0 pageerror）。
- `/tmp/r40-geometry.mjs`：7 视口 × 3 页 `bad=[]`（宗门去背景后仍满屏无溢出）。
- 实拍：`docs/review/r40-alch-sect/after-bare/{1440,390}-sect.png`；`docs/review/r41-annual/{before,after}/{1440,390}-{hand,confirm,action}.png`；`docs/review/r41-annual/geometry.json`、`qa-walk/`、`qa-walk.log`。`docs/review/` 不入 git。

## 4. 未做 / 如实说
- 仅做宗门去背景 + 年度行动整屏页；炼丹房/制符台仍保留场景背景。
- 队列后续「事件卡 → 底栏」本轮未动。
- 版本仍 `1.0.0-rc.16`，线上仍 `1.0.0-rc.15`，未上线、未跑 verify-live。
