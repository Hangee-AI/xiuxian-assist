# REPORT_P-20 · 商店素材 v1 重对齐（v0.3.0 · 28 张实机截图）

- 卡：P-20 ｜ 轨：P（包装） ｜ 分支：`deliver/P-20`
- 基线：`main = 5e6c969`；合并 `origin/lingxu/integration` @ `56e379d`（含 LX-INT11）；共享截图提交 `fa695b3`
- 结论：**PASS（文档与玩家可见证据齐备；美术成品与定价等外部依赖列残留）**
- 交付：`docs/packaging/P-20-store-assets-v1.md`、`docs/handoff/REPORT_P-20.md`、`docs/review/P-20/`（28 张截图 + `screenshots.tsv` + `tools/`）
- 性质：未改源码、未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署、未推 `main`。

## 1. 改了哪些处（old → new）

| 项 | 旧（W4 交付） | 新（W5 重对齐） |
|---|---|---|
| 版本口径 | 0.2.1 网页试玩版 | **v0.3.0**（`package.json` / `index.html` / 截图标题一致） |
| 截图 | 全部 PENDING，仅 8+2 清单；1920×1080 需实拍 | **28 张 READY**：14 条卖点 × 1440×900 / 390×844，当前集成版实机；文件名含 `v0.3.0` 与分辨率；纳入 G-02/G-03/G-04/G-05/J-00/H-04Y/G-10 卖点 |
| 截图证据 | 无实图 | 每条卖点 1440 与 390 各一张，路径与画面见文档 §2 / `screenshots.tsv` |
| 内容数字 | 旧口径（已作废） | 只用权威口径：637 / 265 / 44（ORDER 27）/ 开篇 42 / 回响 46 / 主线 54 / 命格 14 / 图鉴 244 / 去重 190 / 中文字符 261,185 / 40 世中位 113 张 / 21,876 字 / 纯读 49 分 / 含决策 64 分 |
| 单世时长 | 旧版写「未实测不写分钟数」 | 按 W5 权威口径写 40 世中位 49 分 / 64 分，不再写旧说法 |
| 描述文案 | 旧版短/长描述 | 短描述 ≤120 字 + 约 400 字长描述，全部按权威口径重写 |
| 禁用词 | 旧版未过 W5 清单 | 无夸大或极限类用语、无与已实现内容不符的功能宣称、无回报或销量承诺、无旧口径数字 |
| 重复交付 | `deliver/P-20/` 旧副本（含过期 captions/manifest） | **删除旧副本**，只保留 `docs/` 主文档与 `docs/review/P-20/` 证据；新增复跑工具 |
| 胶囊/头图/库资产 | 规格待定 + PENDING | 规格定稿（2 主尺寸 + 7 官方尺寸）；美术成品仍 PENDING |
| 定价 | 内部建议 + 商店页占位 | 保留内部建议；不落具体数字，统一 `¥[待定]` / `$[待定]`；引用 Steamworks 定价文档（访问 2026-12-17） |
| AI 披露 | 引用 P-02 Q7 | 逐字引用 P-02 §4-Q7 / P-04 §2；补 BGM 4 首已移除的现状说明（包内 BGM 0、回退合成古琴） |

## 2. 玩家可见（对应 V 轨）

- V1/V2 对应：标题（S01）、首张事件卡（S03）、命簿/人物（S13）、年度六行动（S02）、因果账（S04）、回响（S05）、命格三选一（S06）、试炼斗法（S07）、丹道制符（S08）、后山秘境（S10）、云游（S09）、结局 CG（S11）、图鉴 2.0（S12）、渡劫三问（S14）。
- 每条卖点在文档 §2 有 1440 与 390 实机截图；截图来自当前集成版 v0.3.0，非旧版画面、非美术验收页、非合成 UI。

## 3. 截图清单（`docs/review/P-20/`）

| 编号 | 1440×900 | 390×844 |
|---|---|---|
| S01 title | `p20-s01-title-v0.3.0-1440x900.png` | `p20-s01-title-v0.3.0-390x844.png` |
| S02 map | `p20-s02-map-v0.3.0-1440x900.png` | `p20-s02-map-v0.3.0-390x844.png` |
| S03 event | `p20-s03-event-v0.3.0-1440x900.png` | `p20-s03-event-v0.3.0-390x844.png` |
| S04 ledger | `p20-s04-ledger-v0.3.0-1440x900.png` | `p20-s04-ledger-v0.3.0-390x844.png` |
| S05 echo | `p20-s05-echo-v0.3.0-1440x900.png` | `p20-s05-echo-v0.3.0-390x844.png` |
| S06 fate | `p20-s06-fate-v0.3.0-1440x900.png` | `p20-s06-fate-v0.3.0-390x844.png` |
| S07 duel | `p20-s07-duel-v0.3.0-1440x900.png` | `p20-s07-duel-v0.3.0-390x844.png` |
| S08 craft | `p20-s08-craft-v0.3.0-1440x900.png` | `p20-s08-craft-v0.3.0-390x844.png` |
| S09 yujian | `p20-s09-yujian-v0.3.0-1440x900.png` | `p20-s09-yujian-v0.3.0-390x844.png` |
| S10 backhill | `p20-s10-backhill-v0.3.0-1440x900.png` | `p20-s10-backhill-v0.3.0-390x844.png` |
| S11 ending | `p20-s11-ending-v0.3.0-1440x900.png` | `p20-s11-ending-v0.3.0-390x844.png` |
| S12 codex | `p20-s12-codex-v0.3.0-1440x900.png` | `p20-s12-codex-v0.3.0-390x844.png` |
| S13 people | `p20-s13-people-v0.3.0-1440x900.png` | `p20-s13-people-v0.3.0-390x844.png` |
| S14 trib | `p20-s14-trib-v0.3.0-1440x900.png` | `p20-s14-trib-v0.3.0-390x844.png` |

共 28 张；全部 1440×900 / 390×844（PNG），1440 与 390 下 `scrollWidth === innerWidth`；无横向滚动。

## 4. 复跑 / 核对方法

```bash
# 截图校验（28 张存在、PNG 尺寸、文件名含 v0.3.0）
python3 docs/review/P-20/tools/capture-p20-shots.py --verify
# 期望：P-20 screenshots verify: 28/28 OK, 0 bad

# 禁用词 / 旧口径数字 / 截图存在性
python3 docs/review/P-20/tools/check-w5-packaging.py
# 期望：P-20 shots: 28 valid / 28 found (expect 28); files checked: 2 issues: 0

# 数字复跑
node -e "import('./src/life.js').then(m=>console.log(m.EVENTS.length,m.MINDS.length,m.LEDGER_OPENERS.length,Object.keys(m.LEDGER_RETURNS).length,m.STORY.length,m.FATE_ORDER.length))"
# 期望：637 265 42 46 54 14

# 重新截取（需 Playwright + Chrome + Node；仅本地预览，不跑构建/发布）
node docs/review/P-20/tools/make-states.mjs /tmp/lxstates
python3 docs/review/P-20/tools/capture-p20-shots.py
```

## 5. 残留 / 待 lead 定

1. 胶囊 / 头图 / 库资产美术成品 PENDING（依赖 H-03/L-02），本卡只定规格。
2. EA 或 1.0 结构、价格、折扣、发售日、地区、联系方式、发行主体待 lead 拍板；文档只留占位。
3. 截图使用当前集成版源码在本机静态预览截取；镜像 clone 缺少部分旧立绘/开场海报，已优先选用包内可用的 H-04R 人物与 v3 场景图；lead 可在完整工作区用同命名重拍覆盖。
4. 预告片成片见 P-23（PENDING）；新 BGM 见 P-28/P-24（包内 BGM 0）。

## 6. 推送与 ls-remote 证据

- 交付内容提交（本地 `git rev-parse HEAD`）：`b6abb244df88883085e2958bcb80b1cc67eb2ae8`
- `git ls-remote origin refs/heads/deliver/P-20` 原始输出：

```text
b6abb244df88883085e2958bcb80b1cc67eb2ae8	refs/heads/deliver/P-20
```

- 说明：以上为交付内容提交；本报告回填证据为同分支后续 fast-forward 提交，最终分支 tip 以 `git ls-remote` 当前值为准（无 403，未走 bundle）。
