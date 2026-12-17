# LX-INT4 合流冲突清单

- 集成分支：`lingxu/integration`
- 起点：`9a1e4f3`（LX-INT3）
- 合流顺序：W4-TXT2 `5774d2c` → A-19F `9fd68b6` → K-20R `54f5927` → H-04W `7ea5af1`
- 范围：本卡只合上述四条。K-19S（构建修复）与 A-19F2 按约定未合入，本卡未对其边界做任何改动。

## 1. W4-TXT2（正文与选项回响扩容）@ `5774d2c`

- 合入方式：`git merge --ff-only deliver/W4-TXT2`（`9a1e4f3` 是 `5774d2c` 的直系祖先，快进到 `5774d2c`）。
- 改动：13 个文件（`src/life.js` + 11 个 `src/data_*.js` + `docs/handoff/REPORT_W4-TXT2.md`），源码净增 629 / 删 415。
- 冲突：**0 文件**，无人工解冲突。

## 2. A-19F（390/1440 触达与渡劫口径修复）@ `9fd68b6`

- 基点：`deliver/H-03W` @ `7000261`；merge-base 为 `7000261`。
- 合入方式：`git merge --no-edit deliver/A-19F`（合并提交 `62359ac`）。
- 改动：3 个源码文件（`src/scenes.js`、`scenes.html`、`src/scenes-mobile-fix.css`）+ 报告与 `deliver/A-19F/evidence/*`（门禁日志、截图、测量 JSON、触摸测试）。
- 与已有集成的文件交集：A-19F 改 `scenes.html` / `src/scenes.js` 的触控尺寸与渡劫四事口径；W4-TXT2 不改这两个文件，`scenes.html` / `src/scenes.js` 与 A-19F 基点之后无其它集成改动（J-00E 只改 `index.html`/`src/main.js`，W4-QA 只改数据与 `src/life.js`）。
- 冲突：**0 文件**，无人工解冲突。自动合并后复核 `TRIB_PLACES` / `TRIB_NEED`、`.dock-act` 44px、死选择器清理均在。

## 3. K-20R（合规收口）@ `54f5927`

- 基点：`deliver/H-03W` @ `7000261`；merge-base 为 `7000261`。
- 合入方式：`git merge --no-edit deliver/K-20R`（合并提交 `18b6c0d`）。
- 改动：10 个文件（`src/legal-config.js`、`src/legal.js`、`src/main.js`、`src/scenes.js`、`src/style.css`、`index.html`、4 个 `docs/` 文件）。
- 自动合并成功：`index.html`（H-03W 主视觉 + J-00E 御剑提示条 + K-20R 12+ 徽标/健康忠告/合规页脚并集）、`src/scenes.js`（K-20R 顶部 import 与 `settingsBody` 合规段）。
- **冲突 1 文件：`src/main.js`（3 处冲突块）**，与 J-00E 的御剑入口改动重叠：
  1. `openAbout(opts = {})`：保留 J-00E 的 `opts.appendix` 参数，并入 K-20R 的 `age` / `op` 配置变量。
  2. 说明面板 `set-rows`：保留 J-00E 的「云游 · 御剑」入口与附录链接（`#about-yujian`），并入 K-20R 的动态适龄、运营主体占位与「合规与授权」5 个入口按钮；附录 `details` 保留 `appendixOpen` 展开控制与御剑/剑狱两个直达链接，并吸收 K-20R 的「风回原已冻结、主入口隐藏」与剑狱落账说明。
  3. 制作名单 `cr-rows`：改用 K-20R 的配置化制作/运营/引擎(MIT)/字体(OFL) 行，场景行保留 J-00E 的「云游 · 御剑」。
- 解冲突耗时在 20 分钟限制内；`node --check src/main.js` 通过；`boot()` 中 `setupYujianHint()` 与 `mountTitleLegal()` 自动合并为两侧并集。
- 人工解冲突：**1 文件 / 3 处**。

## 4. H-04W（H-04C 立绘/图标接入）@ `7ea5af1`

- 基点：`9a1e4f3`；先 cherry-pick H-04C `adbae57`（`461c03c`），再接入（`89c7b48`）。
- 合入方式：`git merge --no-edit deliver/H-04W`（合并提交 `6fa6027`）。
- 改动：75 个文件（`src/scenes.js`、`src/codex.js`、`scenes.html`、`public/assets/npc/h04r/` 24 个资产、`docs/art/gen/h04c/*`、`scripts/art/*`、报告）。
- 与已有集成的文件交集：`src/scenes.js` / `scenes.html` 同时含 A-19F、K-20R 改动。Git 自动合并成功（无冲突标记）：
  - `src/scenes.js`：A-19F 的 `TRIB_PLACES` / `TRIB_NEED`（渡劫四事）与 K-20R 的 `legalSettingsHtml` import/settingsBody 均保留；H-04W 的 `H04R_PORTRAITS` / `H04R_ICONS` / 头像图标 helper 与渲染接线全部进入。
  - `scenes.html`：A-19F 的 44px 触控规则与 H-04W 追加的 `.h04r` / `.lx-ico` / `.end-cast` 样式同时保留。
  - `src/codex.js`：仅 H-04W 改动，无交集。
- 冲突：**0 文件**，无人工解冲突（自动合并后已按文件边界逐项复核）。

## 5. 文件边界总表

| 文件范围 | 负责卡 | 合并记录 |
|---|---|---|
| `src/life.js`、`src/data_*.js` | W4-TXT2 | ff-only 合入，内容与 `deliver/W4-TXT2` 一致 |
| `scenes.html`、`src/scenes-mobile-fix.css`、`src/scenes.js`（渡劫/触控） | A-19F | 自动合入，改动保留 |
| `src/legal-config.js`、`src/legal.js`、`src/style.css`、`docs/packaging/K-20R-*` | K-20R | 自动合入 |
| `src/main.js` | J-00E + K-20R | **人工解冲突 3 处**，两侧改动均为并集 |
| `index.html` | H-03W + J-00E + K-20R | 自动合并为并集，复核通过 |
| `src/scenes.js`（立绘/图标）、`src/codex.js`、`scenes.html`（`.h04r` 等） | H-04W | 自动合入，与 A-19F/K-20R 改动共存 |
| `public/assets/npc/h04r/*`、`docs/art/gen/h04c/*`、`scripts/art/*` | H-04W | 新增 |
| K-19S / A-19F2 相关文件 | 未合入（晚一步） | 本卡未触碰 |

## 6. 校验结论

- 全树无冲突标记（`<<<<<<<` / `>>>>>>>`）残留。
- `git diff --check 9a1e4f3..HEAD` 仅报 A-19F 自带证据日志 `deliver/A-19F/evidence/gates/*.log` 中 9 处行尾空格（原始交付内容，未改动），源码无空白错误。
- **冲突文件 1 个（`src/main.js`）、人工解冲突 3 处；其余文件均自动合并。**
