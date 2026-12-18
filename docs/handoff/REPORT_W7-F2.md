# REPORT W7-F2 · 商店页 2.0（对外文案 / 截图 / 胶囊 / 合规披露）

> 2026-12-19 · W7-F2（P0，F 传播/包装轨）· 基线 `lingxu/integration@2d1fa4f` · 交付分支 `deliver/W7-F2`
> 已 `git fetch origin main` 读 `main@b348172` 的 `DISPATCH_W7_BRILLIANT.md` F2 卡面与 `RULINGS_2026-12-18`（含 R-18-08）。
> 范围：商店页 2.0 文档、10 张 1920×1080 + 3 张 390×844 实机截图、7 件胶囊/头图/库资产、对外文案口径与合规状态；未改 B1/B2/B3/B4/F4 分支文件；未改路由与存档 key；未 push `integration`/`main`；未 force；未跑 `build-*`/`vite`/`release-check`/`publish.sh`。

---

## 0. 结论

- **商店页 2.0 已交付**：`docs/packaging/P-27-store-page-2.0.md`（P-2x 编号；短描述 3 版 / 长描述 8 段 / What's new / 10+3 截图位 / 7 件胶囊 / 20 标签 / 系统需求 / 语言表 / 合规声明）。
- **数字只用 R-18-08 口径**：事件 **717**（含 E1 新增 30）、心事 **265**、人物 **44**（栏 27 / NPCS 11）、开篇 **42** + 回响链 **46**、主线 **54**、图鉴 **244** 去重 **190**、中文 **322,508** 字；时长按 **117 卡 / 实读 64 分（raw 59）/ 含决策实读 79 分（raw 74）**。旧事件/字数数字未出现在交付文档与 README。
- **截图已补拍**：线上 `https://xiuxian1-a10.pages.dev`（1.0-rc，`entry_js index-zR0I_6LY.js`，`scenes.js sha1 d3b60f4370…`）实拍 **10 张 1920×1080 + 3 张 390×844 竖图**；console error 0、390 无横向滚动；W6-12 的 28 张 v0.4.0 图保留作补充。
- **胶囊/头图已派生**：由 W7-B1 主视觉裁切 + 字标「灵墟」/朱砂「墟」印，交 **7 件**（Main / Header / Small / Library / Hero / Logo / Icon）；继承 B1 的 `BLOCKED`，不宣称已清权。
- **合规写明**：AI 生成内容披露（与 P-02 §4-Q7 / P-04 §2 / `src/legal-config.js` 同文）；**W7 新增台账 88 条 BLOCKED**（B1 12 + B2 60 + B3 16）；**真人试玩 0/5**；游戏未上 Steam、价格/日期/主体/发行商均 `[待 lead 定]`。
- **自检**：`python3 deliver/W7-F2/verify_f2.py` → **PASS 86 / 86**；`python3 deliver/W7-F2/capture-store-shots.py --verify` → **13/13 OK**。
- **已知待拍板**：线上标题页页脚实拍仍显示 `v0.4.0`（与 `LEAD_NOTES` 的 `v1.0.0-rc.1` 不一致）；E1/B1/B2/B3/B4/F4 尚未合入基线，What's new 对应条目合入前不得标为已上线；胶囊底图继承 B1 的 AI 标识/条款待确认。

---

## 1. 每个字段的来源

| 字段 | 交付内容 | 来源 / 依据 |
|---|---|---|
| 短描述（3 版） | A 24 字 / B 29 字 / C 27 字（均 ≤30） | `P-27-store-page-2.0.md` §1；卡面 F2「短描述（30 字内）」 |
| 长描述 · 钩子 | 十六岁上山、寿元簿、山门「墟」、剑冢半截剑 | `P-01 §0`、`P-02 §2.1-2.2`、`README.md` |
| 长描述 · 5 条卖点 | 账本到期 / 渡劫三问 / 寿元成本 / 斗法丹符破境 / 水墨与跨世 | `P-01 §2`、`P-02 §2.4`、`src/life.js`、`src/craft.js`、`src/settings.js` |
| 长描述 · 玩法 | 六行动、账本、三问、四路、三途（丹 10 方 / 符 6 方 / 阵 14 图）、后山五景、云游三段 | `README.md`、`src/data_dan.js` `DAN_RECIPES=10`、`src/data_runes.js` `RUNE_RECIPES=6` / `ARRAY_RECIPES=14`、`src/shijing/data.js`、`src/craft.js` |
| 长描述 · 内容量 | 717 / 265 / 44（27+11）/ 42+46 / 54 / 244→190 / 322,508 | R-18-08（用户 2026-12-19 明确 717 含 E1 新增）；`assistant/W7-E1:REPORT_W7-E1.md`；`src/data_*.js` 实测 322,508 |
| 长描述 · 时长 | 40 世中位 117 卡；纯读实读 64（raw 59）；含决策实读 79（raw 74） | R-18-08；`REPORT_INT19.md` / `REPORT_INT22.md` 的 117 / 59 / 74、实读 64 / 79 |
| 长描述 · 结局 | 12 类终局列表；1.0-rc 280 世 11/12 + `out` 定向 PASS；1.0 必须 12/12 | R-18-08；`src/codex.js` `ENDINGS`；`REPORT_INT22.md` |
| 长描述 · 无障碍 | 字号三档、高对比、减少动效、键位重绑、Esc 兜底、触控 ≥44px、离线回退 | `src/settings.js` `TEXT_SCALES` / `KEY_ACTIONS` / `applyAccessibility`；`P-18-demo-and-changelog.md` |
| 长描述 · AI 披露 | 5 条分项 + 首句 + 收尾，与 P-02/P-04/legal-config 同文 | `docs/packaging/P-02-steam-page.md` §4-Q7、`P-04-assets-ai-legal.md` §2、`src/legal-config.js` `aiDisclosure` |
| What's new | 30 张高光事件（山门 6/剑冢 7/后山 6/渡劫 6/暮年 5，21,903 汉字）、30 张插画、3 主视觉、12+4 立绘、40 图标、分享卡；基线 1.0-rc 系统项 | `assistant/W7-E1:REPORT_W7-E1.md`；`deliver/W7-B1` / `B2` / `B3` / `B4` 报告；`deliver/W7-F4:REPORT_W7-F4.md`；`P-18` |
| 截图位 | 10 张 1920×1080 + 3 张 390×844 | 本卡实拍：`docs/review/w7/F2/screenshot-manifest.json`、`screenshots/`；W6-12 28 张保留为补充 |
| 胶囊 / 头图 | 7 件（1232×706 / 920×430 / 462×174 / 600×900 / 3840×1240 / 1280×720 / 184×184） | 由 `deliver/W7-B1` 的 `keyart-title-16x9.jpg`、`keyart-title-9x16.jpg`、`keyart-backhill-16x9.jpg` 派生；规格见 `store-assets/CAPSULE-ASSETS-SPEC.md` |
| 标签 | 20 个；排除开放世界/多人/动作/类魂/沙盒/roguelike | `P-02 §3` 18 个 + `情感` / `卡牌战斗`；卡面 F2「20 标签」 |
| 系统需求 | Windows 10/11 64 位、双核 2.0GHz、4/8GB、WebGL2、2GB、16:9 | `P-02 §5`（暂定，待 K-02 桌面壳实测回填） |
| 语言表 | 简体中文界面+字幕；无全程配音；其他语言不做承诺 | `P-17`、`P-22`、`src/legal-config.js` |
| 合规 · AI | 预生成 AI、运行时无模型、无真人配音/克隆、不模仿在世艺术家/不含第三方 IP | `P-04 §2`、`src/legal-config.js` |
| 合规 · 授权 | 基线 130 CLEAR；W7-B1 12 + B2 60 + B3 16 = **88 条 BLOCKED**；W6-15 发布树 247 BLOCKED | `docs/review/w7/F2/compliance-evidence.md`；各 W7 分支 `L-02-rights-ledger.json` 实测 |
| 合规 · 试玩 | **真人试玩 0/5（BLOCKED）**；不编造 | `REPORT_P-21.md`、`REPORT_GATE-040.md`、`P-21` |
| 合规 · 其他 | 未上 Steam；价格/日期/地区/主体/发行商/邮箱 `[待 lead 定]`；12+；无账号/联机/内购/广告/遥测 | `P-22`、`src/legal-config.js`、`P-04 §4` |

---

## 2. 改动文件与位置

| 文件 | 位置 / 内容 |
|---|---|
| `docs/packaging/P-27-store-page-2.0.md` | 新增，全文 285 行；§0 结论、§1 短描述、§2 长描述、§3 What's new、§4 截图位、§5 胶囊、§6 标签、§7 系统需求、§8 语言表、§9 合规、§10 自检、§11 待补 |
| `README.md` | L69 事件 717；L78 文本 322,508；L79-81 节奏 117 / 实读 64（raw 59）/ 含决策 79（raw 74）；L169 事件池 717 / 322,508；L170 真人试玩 0/5；L180-181 授权 88 条 BLOCKED / AI 披露 |
| `deliver/W7-F2/capture-store-shots.py` | 新增；截图脚本（10×1920 + 3×390，线上只读） |
| `deliver/W7-F2/build-capsules.py` | 新增；胶囊/头图/库资产派生脚本 |
| `deliver/W7-F2/verify_f2.py` | 新增；文案/合规/截图/胶囊/禁用数字自检 |
| `deliver/W7-F2/store-page-2.0.md` | 新增；`P-27` 交付副本 |
| `deliver/W7-F2/screenshots/` | 新增 13 张（10×1920×1080 + 3×390×844） |
| `deliver/W7-F2/capsule/` | 新增 7 件 PNG + `capsule-manifest.json` + `capsule-contact-sheet.png` |
| `deliver/W7-F2/screenshot-manifest.json` / `compliance-evidence.md` / `verify-report.json` / `manifest.json` | 新增；清单/证据/自检 |
| `docs/review/w7/F2/screenshots/` | 新增 13 张证据副本 |
| `docs/review/w7/F2/capsule/` | 新增 7 件 + manifest + contact sheet |
| `docs/review/w7/F2/screenshot-manifest.json` | 新增；逐图尺寸/字节/sha256/console error/warnings/复现路径/指纹 |
| `docs/review/w7/F2/compliance-evidence.md` | 新增；R-18-08 口径、88 BLOCKED、0/5、线上指纹原始输出 |
| `docs/review/w7/F2/verify-report.json` | 新增；86 项自检明细 |

未改：`src/**`、`index.html`、`scenes.html`、路由、存档 key、`public/assets/**`、`deliver/W7-B1`/`B2`/`B3`/`B4`/`F4` 分支文件、`main`/`lingxu/integration`。

---

## 3. 怎么验（命令 + 结果）

```text
$ python3 deliver/W7-F2/capture-store-shots.py
live fingerprint: {"base":"https://xiuxian1-a10.pages.dev","checked_at":"2026-12-19T01:12:59+08:00","entry_js":"index-zR0I_6LY.js","entry_css":"index-C8bpnKBU.css","scenes_js_sha1":"d3b60f4370a4460d7d431f81a192b3f87760b45b","scenes_js_bytes":2653157,"title":"灵墟 · 仙途"}
S03 1920 OK ... errs=0
S03 390  OK ... errs=0
S02/S05/S04/S14/S06/S07/S08/S09/S01 ... OK errs=0
W7-F2 screenshots verify: 13/13 OK, 0 bad -> docs/review/w7/F2/screenshots

$ python3 deliver/W7-F2/build-capsules.py --src /tmp/w7f2-src
OK capsule_main_1232x706.png (1232, 706) 1717992
OK capsule_header_920x430.png (920, 430) 814099
OK capsule_small_462x174.png (462, 174) 167947
OK capsule_library_600x900.png (600, 900) 963837
OK hero_library_3840x1240.png (3840, 1240) 7220674
OK logo_library_1280x720.png (1280, 720) 18723
OK icon_community_184x184.png (184, 184) 5172

$ python3 deliver/W7-F2/verify_f2.py
W7-F2 verify: PASS 86/86
```

补充实测：

```text
$ node -e "import('./src/life.js').then(l=>console.log(l.MINDS.length,l.LEDGER_OPENERS.length,l.STORY.length))"
265 42 54
# 事件：基线事件池 + E1 新增 30 = 717（口径见 R-18-08 / 用户 2026-12-19）
$ python3 - <<'PY'  # src/data_*.js 中文求和
322508
PY
$ git show origin/deliver/W7-{B1,B2,B3}:docs/packaging/L-02-rights-ledger.json
B1 142 (CLEAR 130 / BLOCKED 12) · B2 190 (130 / 60) · B3 146 (130 / 16) → 合计 BLOCKED 88
```

未跑：`build-*`、`vite`、`release-check`、`publish.sh`（按边界）；未部署；未改线上。

---

## 4. 证据路径

- 截图：`docs/review/w7/F2/screenshots/`（13 张）与 `deliver/W7-F2/screenshots/`；清单 `docs/review/w7/F2/screenshot-manifest.json`。
- 胶囊：`docs/review/w7/F2/capsule/`（7 件 + `capsule-contact-sheet.png` + `capsule-manifest.json`）与 `deliver/W7-F2/capsule/`。
- 合规/口径：`docs/review/w7/F2/compliance-evidence.md`。
- 自检：`docs/review/w7/F2/verify-report.json`、`deliver/W7-F2/verify-report.json`、`deliver/W7-F2/manifest.json`。
- 文档：`docs/packaging/P-27-store-page-2.0.md`、`deliver/W7-F2/store-page-2.0.md`。

---

## 5. 已知限制 / 待 lead 定

1. **线上标题页版本号**：实拍页脚显示 `v0.4.0`，与 `LEAD_NOTES` 的 `v1.0.0-rc.1` 不一致（`scenes.js sha1 d3b60f4370…` 本身是 1.0-rc）。商店正式发布前需 lead 确认版本字符串并重拍/替换 S01 标题截图。
2. **W7 分支未合入**：E1 / B1 / B2 / B3 / B4 / F4 尚在各自分支；What's new 与 §2.2 第 5 条（12 人立绘 / 阿蘅 4 表情 / 40 图标 / 分享卡 / 30 高光插画）按 1.0 合入口径撰写，合入前不得标为已上线。
3. **授权**：W7 新增 **88 条 BLOCKED**（B1 12 / B2 60 / B3 16）+ W6-15 发布树 247 条 BLOCKED；平台条款、生成记录、Steam AI 披露回执（G-04/G-08）待补。胶囊底图来自 B1，同标 BLOCKED；B1 原始输出带「AI生成」标识已按 B1 裁除，若平台条款要求保留需 lead 决定替换/重做。
4. **真人试玩 0/5**：用户组织 5 位真人并回填；未完成前不写「已验证好玩」、不编造时长/推荐率。
5. **定价/版本/主体**：EA 或 1.0 直发、价格/折扣/发售日/地区/主体/发行商/联系邮箱全部 `[待 lead 定]`；系统需求为暂定值，待 K-02 桌面壳实测回填。
6. **截图选择**：按卡面交 10 张 1920×1080 主图 + 3 张 390×844 竖图；W6-12 的 28 张 v0.4.0 图保留作补充，未删除。线上 1.0-rc 未含 W7 新 CG/立绘/图标，待合入后可补拍 B2/B3/B4 画面替换。
7. **文档边界**：未改 P-01/P-02/P-04 旧档（含旧口径数字），本卡以 `P-27-store-page-2.0.md` 为新口径交付；若 lead 要求旧档同步，需另开清理单（避免与旧卡改动冲突）。

---

## 6. 是否影响既有门禁

- 未改 `src/**`、路由、存档 key、`public/assets/**`；`README.md` 仅改对外数字/合规文字；`docs/packaging/` 与 `docs/review/` 仅新增/更新文档与截图。
- 未跑构建/发布门禁；无 JS 改动，不涉及 `node --check` / `test-*` 回归。
- 不修改 `main` / `lingxu/integration`；不 force；推送记录见 §7。

---

## 7. 推送记录

- 交付分支：`deliver/W7-F2`（基于 `lingxu/integration@2d1fa4f`）。
- 提交：`5a3ac0dc37ce9d1183b12e43aaeafe7c499ea81c`（`feat(W7-F2): 商店页 2.0 — 短/长描述、10+3 截图、胶囊/头图、20 标签、AI/授权/试玩合规披露`）。
- 推送：`git -c credential.helper= push origin deliver/W7-F2:refs/heads/deliver/W7-F2`（token 仅经临时 `GIT_ASKPASS`，推送后已删除）→ **成功**（非 403，未用 bundle）。
- `git ls-remote` 实测：

```text
5a3ac0dc37ce9d1183b12e43aaeafe7c499ea81c	refs/heads/deliver/W7-F2
2d1fa4fec060c0daf404aae9ff39698c41dabf6d	refs/heads/lingxu/integration
60b7e3abd7e160971e56ede01dc412d49b8c5a16	refs/heads/main
```

- 本报告 §7 回填后会有一次仅改报告的快进追加提交；未 push `main` / `lingxu/integration`，未 force。
