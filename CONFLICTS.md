# LX-INT 合流冲突清单

- 集成分支：`lingxu/integration`
- 起点：`deliver/G-12B` @ `6b39f85`
- 合流顺序：H-03 → A-18F → J-00 → F-01 → F-02 → F-03 → F-04 → F-07

## 1. H-03（场景与主视觉重制）

| 文件 | 谁的改动 | 冲突原因 | 怎么解 |
|---|---|---|---|
| `README.md` | HEAD（G-12B 基线） vs `deliver/H-03`（继承自 `4f134a1` 的 README 数字统一） | H-03 分支本身没有改 README；它基于 `4f134a1`，带入的是主线旧版数字口径（637/265/44、图鉴 190）。HEAD 已有 G 轨合流后的更新口径（命格 14 项、图鉴旧册 244/190 + 新玩法 73 = 全册 317/263，剧情文本 261,185 字等）。两边改到同一批统计行。 | 取 HEAD（G-12B）版本。H-03 的 15 张 v3 图、`deliver/H-03/`、`docs/art/H-03-scenes-refresh.md`、`docs/handoff/REPORT_H-03.md` 以及 `4f134a1` 带入的云游文档均正常合入。 |

## 2. A-18F（性能/移动/离线）

无冲突。23 个文件（`index.html`、`src/style.css`、`shijing.html`、`src/scenes-mobile-fix.css`、`sw.js`、`pfx-lite.js`、构建/发布脚本等）自动合入。

## 3. J-00（独立御剑 slice）

无冲突。17 个文件（`yujian.html`、`src/yujian/*.js`、`scripts/build-yujian.mjs`、`scripts/publish.sh` / `scripts/release-check.mjs` 增量、截图与报告）自动合入。

## 4. F-01（章节签名卡 / 链开头 / 可达性报告）

无冲突。自动合并 `src/life.js`；合并后相对第一父提交无有效 diff（F-01 内容已由 `deliver/G-12B` 基线内的主线合入 `6da81ea` 完整包含）。

## 5. F-02（结局 P0 修复 + test-endings）

无冲突。自动合并 `src/life.js`、`src/scenes.js`；合并后无有效 diff（已由基线内主线合入 `6da81ea` 完整包含）。

## 6. F-03（A-25 文案校对）

无冲突。自动合并 `src/scenes.js`；合并后无有效 diff（已由基线内主线合入 `7418ff0` 完整包含）。

## 7. F-04（对外口径修复）

F-04 分支基于 `e9d7e94`，其数字口径（588 卡 / 42 人 / 240,121 字 / 图鉴 188）早于主线 `4f134a1` 的数字统一（637 卡 / 44 人 / 261,185 字）与 G 轨合流后的统计；HEAD 已包含 F-04 的对外口径修复及更新后的数字。以下 13 个文件冲突，全部取 HEAD（保留更新口径）：

| 文件 | 谁的改动 | 冲突原因 | 怎么解 |
|---|---|---|---|
| `README.md` | F-04 对外口径 vs HEAD 更新口径 + G 轨新玩法 | 同一批数字行（事件 588/637、人物 42/44、图鉴 188/317、字数 24 万/26 万） | 取 HEAD |
| `docs/packaging/P-01-product-truth.md` | 同上 | 同上 | 取 HEAD |
| `docs/packaging/P-02-steam-page.md` | 同上 | 同上 | 取 HEAD |
| `docs/packaging/P-05-market-pricing.md` | 同上 | 同上 | 取 HEAD |
| `docs/packaging/P-07-social-devlog.md` | 同上 | 同上 | 取 HEAD |
| `docs/packaging/P-08-press-kit.md` | 同上 | 同上 | 取 HEAD |
| `docs/packaging/P-10-community.md` | 同上 | 同上 | 取 HEAD |
| `docs/packaging/P-11-store-copy.md` | 同上 | 同上 | 取 HEAD |
| `docs/packaging/P-13-glossary.md` | 同上 | 同上 | 取 HEAD |
| `docs/packaging/P-16-press-kit.md` | 同上 | 同上 | 取 HEAD |
| `docs/packaging/P-17-localization.md` | 同上 | 同上 | 取 HEAD |
| `docs/packaging/P-18-demo-and-changelog.md` | 同上 | 同上 | 取 HEAD |
| `docs/packaging/P-19-community-execution.md` | 同上 | 同上 | 取 HEAD |

合并后相对第一父提交无有效 diff（HEAD 已包含 F-04 内容，仅数字更新覆盖旧数字）。

## 8. F-07（A-21 授权台账补证）

无冲突。自动合入 `docs/packaging/A-21-rights-ledger.md`、`docs/packaging/A-21-user-provided-list.md`、`docs/handoff/REPORT_F-07.md`；无有效 diff（已由基线内主线合入 `d96ec8a` 完整包含）。

## 9. 结论

- 实际人工解冲突仅 2 处批次：H-03 的 `README.md`（1 文件）、F-04 的对外口径文档（13 文件），均采用「保留 HEAD 的新口径」。
- 无冲突标记残留；`git diff --check` 仅报 H-03 原始交付文件 `deliver/H-03/selection.json:46` 一处行尾空格（非冲突，保留原样）。
- A-18F / J-00 为纯增量合入；F 轨 5 条在基线中已存在对应内容，重放合并不产生额外代码/文档改动。

## 10. LX-INT2（G-06 + W4-TXT 收口合入）

- 起点：`lingxu/integration` @ `b2b94d1`（LX-INT 合流完成）
- 输入 1：`deliver/G-06` @ `747852a`（`b2b94d1` 的直系子提交，新增 `src/life.js` 年拍余事排期、`src/scenes.js` 三处接线、`scripts/sim-pace.mjs`）
- 输入 2：`deliver/W4-TXT` @ `407ec1b`（`747852a` 的直系子提交，46 个 `src/data_*.js` + `src/life.js` 正文加厚、`docs/handoff/REPORT_W4-TXT.md`）
- 合入方式：以 `deliver/W4-TXT` 为终点，对 `lingxu/integration` 执行 `git merge --ff-only 407ec1b`（fast-forward）。
- **冲突文件数：0。既有改动 diff：0。** 因 `b2b94d1` 是 `747852a` 的祖先、`747852a` 是 `407ec1b` 的祖先，合并无需人工解任何文件；无冲突标记残留，`git diff --check b2b94d1..407ec1b` 无输出。
- 相对 `b2b94d1` 净变化：**51 files changed, 1315 insertions(+), 504 deletions(-)**（G-06 4 文件 + W4-TXT 48 文件，`src/life.js` 合并计 1 文件）。
- A-19R：`/trae/shared/agv2_f15dc815ec75bb45107e3bf6787ec4890bc54a10/A-19R/` 不存在，按约定跳过，无 P0 修补项。
