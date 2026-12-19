# REPORT_W7-B4 · 统一图标系统（40 枚）

- 日期：2026-12-19（Asia/Shanghai）
- 基线：`lingxu/integration` @ `2d1fa4f`
- 依据：`DISPATCH_W7_BRILLIANT.md` W7-B4 卡面（`git fetch origin main`，main @ `b348172` 及最新文档）+ `RULINGS_2026-12-18.md`（含 R-18-08）
- 交付分支：`deliver/W7-B4`
- 范围：**只做 B4**；未动 B1 主视觉 / B2 插画 / B3 立绘；未改路由与存档 key；未 push `integration` / `main`、未 force。
- 结论：**完成 · 40/40 枚 32px 可辨 PASS**；深色 / 高对比两套、SVG 源 + 16/32/48/64 PNG、sprite、预览图、四档对照图、逐枚检查、旧图标替换表与落位证据齐全。

---

## 1. 交付摘要

| 项 | 结果 |
|---|---|
| 枚数 | **40 枚**（30–40 区间内；按卡面八类覆盖：命格 14 / 境界 4 / 行动 6 / 账本 4 类 / 技能 4 / 图鉴 10 类（3 新 + 复用 7）/ 资源 7 项 / 成就 7 组（覆盖卡面「5 类」口径）） |
| 统一规范 | `viewBox 0 0 32 32`、线宽 `1.75`、圆头圆角、透明底、线性 + 低透明填色；古风器物语汇（剑/葫芦/香炉/铜钱/符节/竹简/丹炉/兽面/鹿首等），不用现代扁平图标或 emoji |
| 两套主题 | 深色：描边 `#e8c98a` / 填色 `#e8c98a` 18%；高对比：描边 `#fff8e8` / 填色 `#ffe7a6` 30% |
| 尺寸档 | SVG 母版 + PNG `16 / 32 / 48 / 64` 四档（每枚 × 双主题 = 8 张 PNG） |
| 透明底 | 40 × 2 × 4 = 320 张 PNG 全 RGBA，四角 alpha=0；SVG 无背景矩形、无 `<text>`、无外链 |
| 命名 | `w7-<category>-<key>`；SVG `svg/<theme>/<name>.svg`，PNG `png/<theme>/<name>-<size>.png`，sprite `sprite-<theme>.svg` |
| 落位 | 主界面已接入：底栏六行动 + 破境、顶栏 HUD 六键、更多抽屉 10 入口、命格卡/名录/图鉴/详情、境界底栏/人物卡/人物页、因果账 4 类分栏与账行、本事技能行、图鉴 16 类（旧 10 + 新 6）、资源 7 项、成就分组与已达成印面、秘境地图符号 |
| 32px 可辨 | **40 / 40 PASS**；32px 两两像素差不高于阈值的成对审查项 **0 组**（详见 §3） |
| 证据 | `deliver/W7-B4/`、`docs/review/w7/B4/`（shots / logs / comparison / checks / replacement-table / manifest） |
| 既有门禁 | 未改玩法逻辑、路由、存档 key；`npm run build:all` exit 0；`npm run release:check` 全部通过；相关测试全绿（见 §5） |

### 40 枚清单

- **命格 14**：`w7-fate-jiangu` 剑骨、`yaoren` 药人之体、`tiansha` 天煞孤星、`fuyuan` 福缘深厚、`shoucai` 守财奴、`canjuan` 残卷命格、`zaohui` 早慧、`wancheng` 晚成、`qingzhong` 情种、`danxin` 丹心、`jianghu` 江湖客、`kuxiu` 苦修者、`wuzi` 无字命、`chengye` 承业
- **境界 4**：`w7-realm-zhuji` 筑基、`realm-jindan` 金丹、`realm-yuanying` 元婴、`realm-huashen` 化神（练气沿用 `w7-act-seclude` 静修吐纳，避免造第 41 枚）
- **行动 6**：`w7-act-seclude` 静修、`travel` 游历、`visit` 访友、`work` 营生、`explore` 探秘境、`rest` 休养
- **账本 4 类**：`w7-ledger-debt` 借出去的钱、`favor` 人情、`grudge` 仇、`pact` 约
- **技能 4**：`w7-skill-dan` 丹道、`fu` 制符、`zhen` 阵法、`sword` 剑意
- **图鉴补充 3 + 复用**：`w7-codex-people` 众生、`beast` 百妖、`mount` 坐骑；其余 7 类复用 `fate-qingzhong` / `ledger-pact` / `skill-dan` / `res-scroll` / `act-travel` / `fate-wuzi` / `fate-danxin`
- **资源 5 + 复用**：`w7-res-lingshi` 灵石、`herb` 草药、`tally` 信物、`material` 材料、`scroll` 神功/残页；丹药/护身符复用 `skill-dan` / `skill-fu`
- **成就 7 组（覆盖卡面 5 类）**：`start` → `fate-jianghu`、`rank` → `realm-jindan`、`years` → `act-rest`、`endings` → `fate-wuzi`、`bonds` → `fate-qingzhong`、`meta` → `fate-chengye`、`play` → `act-explore`；已达成单字印面 60 个旧字形经 `W7_ACH_CHAR` 映射，未命中按分组兜底

---

## 2. 做了什么 / 改动文件与行号

| 文件 | 行号 / 位置 | 改动 |
|---|---|---|
| `scripts/art/build-w7-b4-icons.py` | 新增 | 40 枚矢量造型定义、统一规范生成 SVG（dark/hc）、Chromium 栅格化 16/32/48/64 PNG、sprite、spritesheet、预览图、四档对照图、manifest、逐枚 checks、`src/icons-w7.js` |
| `src/icons-w7.js` | 新增（生成） | 40 枚内联 SVG 数据 + `w7Icon` / `w7FateIcon` / `w7RealmIcon` / `w7ActionIcon` / `w7LedgerIcon` / `w7SkillIcon` / `w7ResourceIcon` / `w7CodexIcon` / `w7AchGroupIcon` / `w7AchIcon` 映射（`currentColor`，高对比由 CSS 变量切换） |
| `public/assets/icons/w7/` | 新增 | SVG 源（dark/hc 各 40）、PNG（双主题 × 四档共 320）、`sprite-dark.svg` / `sprite-hc.svg`、spritesheet |
| `src/scenes.js` | L39-40 | 引入 `icons-w7.js` |
| `src/scenes.js` | L51-62 | `hydrateW7Icons()`：静态 HTML `data-w7-icon` 占位注入 SVG |
| `src/scenes.js` | L336-338 | `iconHtml()` 由 H-04R 位图/字形回退改为 `w7SkillIcon`（保留 `lx-ico` 类兼容布局） |
| `src/scenes.js` | L1338-1342、L1681-1682、L6517 | 人物卡境界、底栏境界、人物页境界行接入 `w7RealmIcon` |
| `src/scenes.js` | L1390、L6546 | 顶栏资源条 6 项 + 人物页资源条 7 项接入 `w7ResourceIcon` |
| `src/scenes.js` | L1831 | 年度行动面板标题接入 `w7ActionIcon` |
| `src/scenes.js` | L6265-6285、L6317-6322 | 本事面板技能行（丹/符/阵）与神功条目接入 `w7-skill-*` / `w7-res-scroll` |
| `src/scenes.js` | L6445、L9558、L9575、L9668、L9682 | 人物页命格行、命格卡、命格名录、命格图鉴条目/详情头替换旧字形为 `w7-fate-*` |
| `src/scenes.js` | L9315-9322、L11097、L11129 | 命簿总览、每条账行、因果账分栏标题接入 `w7-ledger-*` |
| `src/codex.js` | L42、L547-550、L596、L611、L619 | 引入图标模块；`cxIcon` 位图改 `w7SkillIcon`；图鉴 16 类分类摘要与详情头接入 `w7CodexIcon` |
| `src/achievements.js` | L23、L505、L511 | 引入图标模块；已达成印面改 `w7AchIcon`；分组头接入 `w7AchGroupIcon` |
| `src/realm_map.js` | L17、L727、L809、L931-932、L1020-1022 | 秘境地图 `✦ ? 匣 门 殿 药` 改 `w7Icon`，图例同步；`.rm-glyph` 继承格子色 |
| `scenes.html` | L3901-3940 | `.w7-ico` / `.w7-fill` / `.w7-solid` / 高对比变量 / 各入口尺寸与布局样式 |
| `scenes.html` | L3972-3978、L4000-4005、L4011-4020 | 底栏六行动+破境、顶栏 HUD、更多抽屉添加 `data-w7-icon` 占位 |
| `deliver/W7-B4/` | 新增 | 图标 SVG/PNG、sprite、spritesheet、preview、四档对照图、manifest、checks |
| `docs/review/w7/B4/` | 新增 | 与上方同源证据 + UI 截图 + 日志 + `replacement-table.md` |
| `docs/handoff/REPORT_W7-B4.md` | 新增 | 本报告 |

未改动：`src/life.js`、`src/data_*.js`（旧 `glyph` 字段保留兼容，界面不再渲染）、路由、存档 key、`integration` / `main`、B1/B2/B3 素材与代码。

---

## 3. 四档可辨结论（16 / 32 / 48 / 64，逐枚检查）

- 对照图：
  - 深色：`docs/review/w7/B4/comparison-16-32-48-64-dark.png`（实际像素）与 `-dark-2x.png`（2× 审查）
  - 高对比：`docs/review/w7/B4/comparison-16-32-48-64-hc.png` 与 `-hc-2x.png`
  - 同样副本在 `deliver/W7-B4/`
- 逐枚表：`docs/review/w7/B4/checks-32px.md`（40 行逐枚备注）与 `checks-32px.json`
- 程序化核验（`manifest.json`）：320 张 PNG 尺寸精确、RGBA、四角透明；32/48/64 档无贴边裁切；SVG 全部同规格（可复查 `manifest.json.spec`）。
- 32px 相似度：以 32px RGBA 平均绝对差（0..255）审查，阈值 ≤18 的成对结论 **0 组**；最近 8 对 MAD 20.58–23.58，目检均可区分（`ledger-pact` 符节锯齿轮廓 vs `res-scroll` 横卷中结；`res-lingshi` 晶石棱面 vs `res-tally` 玉牌垂穗等）。
- 审查中主动改过的 3 枚：`fate-qingzhong`（双心 → 双环同心结+垂穗，避开与 `fate-danxin` 近似）、`fate-wuzi`（加云纹/缺口，避开与 `skill-fu` 竖长矩形近似）、`res-material`（手提箱感 → 束口袋）。
- 16px 辅助档：40 枚均保留可识轮廓，细笔画自然收敛；本卡硬要求为 32px 可辨，已全部通过。

| # | 图标 | 中文 | 分组 | 16 | 32 | 48 | 64 | 结论 |
|---:|---|---|---|---|---|---|---|---|
| 01 | `w7-fate-jiangu` | 剑骨 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 02 | `w7-fate-yaoren` | 药人之体 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 03 | `w7-fate-tiansha` | 天煞孤星 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 04 | `w7-fate-fuyuan` | 福缘深厚 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 05 | `w7-fate-shoucai` | 守财奴 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 06 | `w7-fate-canjuan` | 残卷命格 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 07 | `w7-fate-zaohui` | 早慧 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 08 | `w7-fate-wancheng` | 晚成 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 09 | `w7-fate-qingzhong` | 情种 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 10 | `w7-fate-danxin` | 丹心 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 11 | `w7-fate-jianghu` | 江湖客 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 12 | `w7-fate-kuxiu` | 苦修者 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 13 | `w7-fate-wuzi` | 无字命 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 14 | `w7-fate-chengye` | 承业 | 命格 | 可辨 | PASS | PASS | PASS | PASS |
| 15 | `w7-realm-zhuji` | 筑基 | 境界 | 可辨 | PASS | PASS | PASS | PASS |
| 16 | `w7-realm-jindan` | 金丹 | 境界 | 可辨 | PASS | PASS | PASS | PASS |
| 17 | `w7-realm-yuanying` | 元婴 | 境界 | 可辨 | PASS | PASS | PASS | PASS |
| 18 | `w7-realm-huashen` | 化神 | 境界 | 可辨 | PASS | PASS | PASS | PASS |
| 19 | `w7-act-seclude` | 静修 | 行动 | 可辨 | PASS | PASS | PASS | PASS |
| 20 | `w7-act-travel` | 游历 | 行动 | 可辨 | PASS | PASS | PASS | PASS |
| 21 | `w7-act-visit` | 访友 | 行动 | 可辨 | PASS | PASS | PASS | PASS |
| 22 | `w7-act-work` | 营生 | 行动 | 可辨 | PASS | PASS | PASS | PASS |
| 23 | `w7-act-explore` | 探秘境 | 行动 | 可辨 | PASS | PASS | PASS | PASS |
| 24 | `w7-act-rest` | 休养 | 行动 | 可辨 | PASS | PASS | PASS | PASS |
| 25 | `w7-ledger-debt` | 借出去的钱 | 账本 | 可辨 | PASS | PASS | PASS | PASS |
| 26 | `w7-ledger-favor` | 人情 | 账本 | 可辨 | PASS | PASS | PASS | PASS |
| 27 | `w7-ledger-grudge` | 仇 | 账本 | 可辨 | PASS | PASS | PASS | PASS |
| 28 | `w7-ledger-pact` | 约 | 账本 | 可辨 | PASS | PASS | PASS | PASS |
| 29 | `w7-skill-dan` | 丹道 | 技能 | 可辨 | PASS | PASS | PASS | PASS |
| 30 | `w7-skill-fu` | 制符 | 技能 | 可辨 | PASS | PASS | PASS | PASS |
| 31 | `w7-skill-zhen` | 阵法 | 技能 | 可辨 | PASS | PASS | PASS | PASS |
| 32 | `w7-skill-sword` | 剑意 | 技能 | 可辨 | PASS | PASS | PASS | PASS |
| 33 | `w7-res-lingshi` | 灵石 | 资源 | 可辨 | PASS | PASS | PASS | PASS |
| 34 | `w7-res-herb` | 草药 | 资源 | 可辨 | PASS | PASS | PASS | PASS |
| 35 | `w7-res-tally` | 信物 | 资源 | 可辨 | PASS | PASS | PASS | PASS |
| 36 | `w7-res-material` | 材料 | 资源 | 可辨 | PASS | PASS | PASS | PASS |
| 37 | `w7-res-scroll` | 神功/残页 | 资源 | 可辨 | PASS | PASS | PASS | PASS |
| 38 | `w7-codex-beast` | 百妖 | 图鉴 | 可辨 | PASS | PASS | PASS | PASS |
| 39 | `w7-codex-mount` | 坐骑 | 图鉴 | 可辨 | PASS | PASS | PASS | PASS |
| 40 | `w7-codex-people` | 众生 | 图鉴 | 可辨 | PASS | PASS | PASS | PASS |

---

## 4. 旧图标 → 新图标替换表与落位（摘要；完整版见 `docs/review/w7/B4/replacement-table.md`）

| 入口 | 旧图标 / 旧呈现 | 新图标 | 落位 |
|---|---|---|---|
| 命格 14 | `data_fates.js` 单字 `剑/药/煞/缘/财/卷/慧/晚/情/丹/客/修/无/业` | `w7-fate-*` 14 枚 | `src/scenes.js` L6445 / L9558 / L9575 / L9668 / L9682；`src/data_fates.js` 仅留数据 |
| 境界 4 | 纯文字（无图标） | `w7-realm-zhuji/jindan/yuanying/huashen`；练气 → `w7-act-seclude` | `src/scenes.js` L1341 / L1682 / L6517 |
| 行动 6 | `data_actions.js` 字形 `静/游/访/营/探/养` + 纯文字底栏 | `w7-act-seclude/travel/visit/work/explore/rest` | `scenes.html` L3972-3978；`src/scenes.js` L1831；`scenes.js` L54 注入 |
| 账本 4 类 | 纯文字标题 | `w7-ledger-debt/favor/grudge/pact` | `src/scenes.js` L9319 / L11097 / L11129 |
| 技能 4 | 旧位图 `h04r-icon-pill/talisman/sword.png`；阵法纯文字 | `w7-skill-dan/fu/zhen/sword` | `src/scenes.js` L336 / L6266+；`src/codex.js` L547 |
| 图鉴 10 类 | 无图标 | 旧 10 类：`codex-people`、`fate-qingzhong`、`ledger-pact`、`codex-beast`、`skill-dan`、`res-scroll`、`act-travel`、`codex-mount`、`fate-wuzi`、`fate-danxin`；新玩法 6 类同类映射 | `src/codex.js` L596 / L611 / L619；`src/scenes.js` L9682 |
| 资源 7 | 纯文字标签 | 灵石 `res-lingshi` / 丹药 `skill-dan` / 护身符 `skill-fu` / 草药 `res-herb` / 信物 `res-tally` / 材料 `res-material` / 神功 `res-scroll` | `src/scenes.js` L1390 / L6546 |
| 成就 5 类（7 组） | `.ach-seal` 单字印（60 个旧字形）+ 分组无图标 | 分组 7 枚映射 + `W7_ACH_CHAR` 字形映射 | `src/achievements.js` L505 / L511；`src/icons-w7.js` |
| 舆图符号 | `✦ ? 匣 门 殿 药` | `res-tally` / `fate-fuyuan` / `res-material` / `act-travel` / `realm-huashen` / `res-herb` | `src/realm_map.js` L727 / L809 / L931-932 |
| HUD / 底栏 / 更多 | 纯文字按钮 | 见 `replacement-table.md` §10（21 个 `data-w7-icon` 占位） | `scenes.html` L3972-3978 / L4000-4005 / L4011-4020 |

---

## 5. 怎么验（复跑命令 + 本次结果）

### 5.1 重新生成图标体系与对照图

```bash
python3 scripts/art/build-w7-b4-icons.py
```

本次输出：`✓ W7-B4 icons built: 40 icons × 2 themes × 4 sizes`；`32px review pairs (pixel MAD <= 18): 0`。

### 5.2 语法 / 逻辑 / 构建 / 门禁

```bash
# 全量 JS 语法
for f in $(git ls-files '*.js' '*.mjs' '*.cjs'); do node --check "$f" || exit 1; done

# 相关测试（全量 scripts/test-*.mjs 本次逐个跑过）
node scripts/test-fates.mjs
node scripts/test-codex.mjs
node scripts/test-actions.mjs
node scripts/test-ledger.mjs
node scripts/test-first-hour.mjs
node scripts/test-alchemy.mjs
node scripts/test-duel.mjs
node scripts/test-endings.mjs
node scripts/test-goals.mjs
node scripts/test-risk.mjs
node scripts/test-save.mjs
node scripts/test-shijing.mjs
node scripts/test-yujian.mjs

# 构建与发布门禁
npm run build:all
node scripts/test-sw-nav.mjs
npm run release:check
```

本次结果：
- 全量 `node --check`：**PASS**（日志 `docs/review/w7/B4/logs/node-check.log`）
- 上述测试全部 exit 0（日志 `docs/review/w7/B4/logs/`）：fates 87 PASS、codex 80 PASS、actions 75 PASS、ledger 222 PASS、breaking 108 PASS、duel 115 PASS、endings 99 PASS、risk 97 PASS、shijing 125 PASS、yujian 39 PASS 等
- `npm run build:all`：exit 0（日志 `logs/build-all-tail.log`）
- `node scripts/test-sw-nav.mjs`：10 PASS / 0 FAIL（先 `build:all` 后）
- `npm run release:check`：**全部通过**（日志 `logs/release-check.log`）

### 5.3 UI 落位截图与图标渲染检查（headless Chrome + CDP）

```bash
# 本地预览（不提交产物）
npx esbuild src/scenes.js --bundle --format=esm --target=es2020 --outfile=scenes.js
mkdir -p /tmp/w7serve && ln -sf "$PWD/scenes.html" /tmp/w7serve/scenes.html \
  && ln -sf "$PWD/scenes.js" /tmp/w7serve/scenes.js && ln -sf "$PWD/public/assets" /tmp/w7serve/assets
python3 -m http.server 8124 --bind 127.0.0.1 --directory /tmp/w7serve
node scripts/art/w7-b4-ui-shots.mjs http://127.0.0.1:8124
```

本次输出（`docs/review/w7/B4/shots/ui-check.json`）：12 张截图（`map-1440`、`fate-1440`、`codex-1440`、`ach-1440`、`skill-1440`、`bio-1440`、`ledger-1440`、`map-390`、`fate-390`、`map-hc-1440`、`codex-hc-1440`、`fate-hc-1440`）；所有场景 `overflowX=0`，高对比场景 `contrast=high`；图标渲染计数 29–63 个/页；无图标资产 404。

> 注：最小测试根只挂了 `scenes.html` + `assets`，因此 `ui-check.json.badUrls` 里的 6 个 404（`favicon.ico`、`/assets/hero/hero_face.png`、`abyss/dungeon/petal2d/shijing.html`）均为基线既有缺失 / 子页未挂载，不是本次图标资源；`assets/icons/w7` 无 404。

---

## 6. 证据与交付路径

- 交付：`deliver/W7-B4/`
  - `icons/svg/dark/` + `icons/svg/hc/`（各 40 枚 SVG 源）
  - `icons/png/dark/` + `icons/png/hc/`（各 160 张：40 × 16/32/48/64）
  - `icons/sprite-dark.svg`、`icons/sprite-hc.svg`、`icons/spritesheet-dark-64.png`、`icons/spritesheet-hc-64.png`
  - `preview.html`、`preview-dark.png`、`preview-hc.png`
  - `comparison-16-32-48-64-dark.png` / `-hc.png`（及 `-2x` 审查图）
  - `manifest.json`、`checks-32px.md`、`checks-32px.json`
- 证据：`docs/review/w7/B4/`
  - `comparison-16-32-48-64-*.png`、`preview-*.png`、`preview.html`、`manifest.json`
  - `checks-32px.md` / `.json`（逐枚四档结论）
  - `replacement-table.md`（旧→新全量替换表与落位）
  - `shots/`（12 张 UI 截图 + `ui-check.json`）
  - `logs/`（node-check / 相关测试 / build-all / release-check / test-sw-nav）
- 生成脚本：`scripts/art/build-w7-b4-icons.py`、`scripts/art/w7-b4-ui-shots.mjs`
- 主界面资产副本：`public/assets/icons/w7/`（与 `deliver/W7-B4/icons/` 同源）

---

## 7. 已知限制 / 残留待拍板

1. **火候四字未图标化**：`src/scenes.js` L4347 炼丹火候的 `文/武/猛/煨` 仍是文字印面，不在 B4 八类清单；如统一可 1.0.1 补 4 枚火候图标。
2. **旧 H-04R 位图保留**：`public/assets/npc/h04r/h04r-icon-{pill,talisman,sword}.png` 仍被 L-02 台账 / slim-manifest 引用，未删；主界面已改走 `w7-skill-*`，无请求。
3. **子页 / 3D 页符号未动**：`shijing.html` 的 `✕`、`walk.js` 的 `✦`、`dungeon.html` 的 `▲▼/✓✕` 属其他卡/3D 页，按边界未改。
4. **斗法六式 `data_duel.js` 的 `glyph`**：当前界面未渲染；`src/icons-w7.js` `W7_SKILL` 已备映射（攻→`skill-sword`、守→`skill-zhen`、借势→`fate-fuyuan`、用符→`skill-fu`、服丹→`skill-dan`、退→`act-travel`），接面板时可直接用。
5. **L-02 素材登记**：本卡 40 枚为本卡原创矢量（脚本生成、无外部素材）；按交付纪律未改发布树/台账，新增图标登记建议随 W7-G5 合规收口统一并入 L-02。
6. **高对比 / 移动端**：已在 `1440×900` 与 `390×844` 截图核验无横向溢出；未跑 375/414/768/820/1100 全宽度矩阵（B7 移动端卡负责全量）。
7. **`verify-rights-ledger` 基线 exit 1**：由基线既有 11 条未授权音频 / 发布树台账状态导致（R-18-08 口径），与 B4 无关；本卡未改 L-02 与发布树。
