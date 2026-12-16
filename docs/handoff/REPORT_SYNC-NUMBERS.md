# REPORT_SYNC-NUMBERS · 四份包装稿数字口径同步

- 任务：SYNC-NUMBERS ｜ 分支：`deliver/SYNC-NUMBERS` ｜ 基线：`origin/main` @ `4f134a1`（2026-12-16）
- 权威口径（R-16-01 / 2026-12-16）：事件 **637** / 心事 **265** / 人物 **44**（人物栏 `PEOPLE_ORDER` **27**）/ 开篇卡 **42** + 回响链 **46** / 图鉴 **10 类**、去重 **190 条**（原始 244）/ 文本 **261,185 字（约 26 万字）**
- 旧值 `588 / 42（人物）/ 188 / 240,121` 一律作废。
- 范围：只改下列四份包装稿中的数字、单位与随之过期的口径状态注记；未改文案结构，未改源码、README/P-01/P-02 及其它文档，未跑 build/vite/release-check/publish，未部署、未 push。

## 一、交付与文件来源说明

四份文档在 `origin/main` 中均不存在（main 的 `docs/packaging/` 无 P-20/P-25/P-26/P-27），但存在于团队共享盘的本地交付版：

- `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-20/P-20-store-assets-v1.md`
- `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-25/P-25-press-kit.md`
- `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-26/P-26-community-devlog.md`
- `/trae/shared/agv2_4b4b9800d4a28307567ff33a00866025daa5eb15/P-27/P-27-store-page-design.md`

已从对应 `deliver/P-20` / `deliver/P-25` / `deliver/P-26` / `deliver/P-27` 分支取出同文副本，与共享盘 sha256 一致，作为本轮修改底稿。四份均存在，无跳过文件。

## 二、改了多少处 / 哪些文件

**共改 14 行，涉及 4 个文件；数字/单位变更 14 处（old→new 替换 11 处 + 补列 3 处），另同步口径状态/自检注记 7 处。**

| 文件 | 改动行 | 数字 old→new / 补列 | 口径注记/自检 |
|---|---:|---:|---:|
| `docs/packaging/P-20-store-assets-v1.md` | 4 | 5（4 替换 + 1 补列） | 2 |
| `docs/packaging/P-25-press-kit.md` | 3 | 0（原已全为新口径） | 3 |
| `docs/packaging/P-26-community-devlog.md` | 6 | 4（4 替换） | 2 |
| `docs/packaging/P-27-store-page-design.md` | 1 | 5（3 替换 + 2 补列） | 0 |
| **合计** | **14** | **14（11 替换 + 3 补列）** | **7** |

### 2.1 每处 old→new 明细（逐行）

`docs/packaging/P-20-store-assets-v1.md`
- L48：`588 张事件卡` → `637 张事件卡`
- L48：`42 位人物` → `44 位人物（人物栏 27 位）`
- L48：`图鉴 188 条` → `图鉴去重 190 条`
- L48：`（原缺 心事/开篇回响/文本数）` → `265 条心事 / 开篇卡 42 + 回响链 46 / 文本 261,185 字`（补列）
- L432：`约 24 万字` → `261,185 字（约 26 万字）`

`docs/packaging/P-25-press-kit.md`
- 数字替换：**0 处** —— 原文通篇已是 `637 / 265 / 44 / 42+46 / 190 / 261,185`（含 §0 速用表、§2.2 事实表、§7 两版新闻稿、§9 复跑输出），无需改数。

`docs/packaging/P-26-community-devlog.md`
- L557：`588（README/P-01 旧）；474（P-19 旧）` → `637`
- L558：`42（ORDER 25）` → `44（ORDER 27）`
- L559：`去重 188` → `10 类，原始 244 / 去重 190`
- L560：`240,121` → `261,185`

`docs/packaging/P-27-store-page-design.md`
- L210：`588 张事件卡` → `637 张事件卡`
- L210：`42 位人物` → `44 位人物（人物栏 27 位）`
- L210：`去重后 188 条` → `去重后 190 条`
- L210：`（原缺开篇卡/回响链）` → `42 张开篇因果卡 + 46 条回响链`（补列）
- L210：`（原缺文本字数）` → `文本 261,185 字（约 26 万字）`（补列）

### 2.2 同步的口径状态 / 自检注记（7 处，非数字替换）

- P-20 L48：标题由「口径冲突提醒（待 lead 同步…）」改为「口径同步说明（2026-12-16）」，删除对 P-27/P-02 仍偏旧的陈述。
- P-20 L517：D-20-11 由「旧文档由 lead 同步」改为「已由 lead 2026-12-16 按 R-16-01 统一（637/265/44/42+46/190/261,185）」。
- P-20 L571：文档自查 grep 由旧数模式改为新口径正向检查模式。
- P-25 L6：删除「README §四停在较早快照」，改为已由 lead 按 R-16-01 统一。
- P-25 L123：删除「README/P-01 停留在较早快照」，改为已统一为本表数值。
- P-25 L473：§10-9「旧数同步」标为已由 lead 2026-12-16 按 R-16-01 解决。
- P-26 L38 / L563：删除「README/P-01 仍停在较早快照」「同步留给 lead」，改为已按 R-16-01 统一、旧快照作废。

## 三、需 lead 同步清单（未在上列四份文件内，本卡未改）

扫描 `docs/packaging/`、`README.md` 及 `docs/`，以下文档仍有与本表不一致的旧数或旧口径表述，**未擅自修改**：

| # | 文件 / 行 | 现状 | 建议 |
|---|---|---|---|
| 1 | `docs/packaging/P-10-community.md` L15 | 正文写「人物 44 位」，但同格依据括号内复跑输出仍为 `people 42` | 括号内 `people 42` 改为 `people 44`（`PEOPLE_ORDER` 27） |
| 2 | `docs/packaging/P-16-press-kit.md` L338 | 自检输出仍写 `TOTAL 240121` | 改为 `TOTAL 261185` |
| 3 | `docs/packaging/P-22-store-final.md` L46 / L544 / L565 | 仍写「P-01 的 282/57/18 与当前 main 实测（588/93/54）」；D-13 未按 R-16-01 补「已由 R-16-01 解决」注 | 按 R-16-01 更新或保留历史条目并补「已由 R-16-01 解决」注 |
| 4 | `docs/packaging/P-15-consistency.md` L3 | 历史报告头注的「现行口径」仍写事件 588 / 人物 42 / 文本 240,121 | 改为指向 R-16-01（637/265/44/42+46/190/261,185）；正文 W3 旧值属历史留档 |
| 5 | `docs/packaging/P-08-press-kit.md` L231 | 自检串 `637 / 265 / 46（42 开头卡）/ 42 / 12 / 261,185` 中第 4 项 42 为旧人物数 | 改为 `... / 44 / 12 / 261,185`；另 L243 的「二十万字级/二十五万字级」待删或改「约 26 万字」 |
| 6 | `docs/packaging/P-07-social-devlog.md` L198 | 内容量写「二十万字级（`data_*.js` 口径 261,185 字）」 | 按 R-16-01 统一为「约 26 万字（261,185 字）」 |

**历史归档说明（非对外口径，是否处理由 lead 定）**：
- `docs/packaging/P-18-demo-and-changelog.md` 的 v0.2 历史数（474/93/28）已按 R-16-01 保留并加「当前实测」注，符合裁决，无需改。
- `docs/packaging/P-01-product-truth.md` L55、`P-16-press-kit.md` L41 的「历史口径，保留勿引用」段属主动留档，无需改。
- `docs/release-grade-deep-dive.md`（269 事件/28 人/54 心事等）、`docs/lore/w4-content-blueprint.md`（474/135/30/28）、`docs/density-report.md`、`docs/handoff/REPORT_*.md` 均含旧快照，属历史规划/审计记录，未改、未列入对外材料。

## 四、自检（未跑构建 / 未部署）

```bash
cd /workspace/repo
for f in docs/packaging/P-20-store-assets-v1.md \
         docs/packaging/P-25-press-kit.md \
         docs/packaging/P-26-community-devlog.md \
         docs/packaging/P-27-store-page-design.md; do
  grep -nE '588|240,121|240121|188 条|188条|42 位人物|42位人物|ORDER 25|25 位|约 24 万' "$f"
done
# 结果：四个文件均无输出（旧值 0 命中）
```

```bash
rg -n '637|265|44 位|42 张|46 条|190|261,185|26 万' \
  docs/packaging/P-20-store-assets-v1.md docs/packaging/P-25-press-kit.md \
  docs/packaging/P-26-community-devlog.md docs/packaging/P-27-store-page-design.md | wc -l
# 结果：四份文档均含 637 / 265 / 44 / 42 / 46 / 10 类 / 190 / 261,185（约 26 万字）口径
```

- 只改文档，未触碰源码、README、其它 packaging 文档；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署、未 push。
- 交付：分支 `deliver/SYNC-NUMBERS`（基于 `origin/main` @ `4f134a1`）+ 本报告；共享盘 bundle 见回执。
