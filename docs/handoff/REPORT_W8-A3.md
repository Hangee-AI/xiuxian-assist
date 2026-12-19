# REPORT W8-A3 · 存档兼容与迁移终验

结论：PASS
分支：`deliver/W8-A3`（从 `deliver/W8-A1@9a6b906` 拉出）
日期：2026-12-19

## 1. 交付内容

扩展 `scripts/test-save.mjs`（原 15 项保持通过，新增 14 项 → **29 PASS / 0 FAIL**）：
- 0.3.1 / 0.4.0 / 1.0-rc1 / 1.0-rc2 四代旧档夹具 → 1.0.0 读取，每个版本 3 组断言：
  1. 命簿 / 账本 / 心事 / 后山 / 剑狱 / 设置：`migrateSave` 升版本、未知字段保留；`life.ensure` 为旧账补 `chain/stage/shown/scene` 且不动合法值；`ledgerDone` / `mindDone` / `keepsakes` / flags / story / shijing 保留或补默认；`life.syncDungeon` 消费 `lingxu.dungeon.last.v1` 回山；设置 `textScale=small` 折算 `standard`、其它字段与未知字段保留；
  2. 图鉴 / 成就 / 多档 / 云游 / 风回原 / 后山侧键：图鉴旧 v1 档可统计（`totals().got≥1`、`all≥244`）；成就已解锁与跨世统计可读；槽位清洗/迁移/读取（含 spirit-only 旧档与 `loadSlot`）；云游进度 + 落地奖励 `computeYujianClaim`；风回原 `readSave` 保留最好成绩与合法图鉴（过滤非法 id）；后山 `npc/trial/diff` 侧键原样可读；
  3. 导出/导入封套：`exportSaveText → parseSaveJSON` 主档升版本 + 侧键（图鉴/成就）完整带走 + 未知字段保留。
- 损坏档安全降级：主档坏 JSON → `recoverSaveIfNeeded` 返回 `corrupt`、主键移除、原文留底；图鉴/成就/设置/云游/风回原/槽位坏值均回退安全默认不抛错。
- 未来版本档安全降级：`saveVersion=99` 不降级、不丢顶层/`life` 未来字段、`readSave` / `recoverSaveIfNeeded` / `life.ensure` / `parseSaveJSON` 均可读可用且保持 99。
- 未改存档 key、未改 `src/`、未改路由/数值。

## 2. 改动文件 / 热文件标注

| 文件 | 是否热文件 | 说明 |
|---|---|---|
| `scripts/test-save.mjs` | 否 | 扩展旧档迁移/损坏档/未来档断言（+14 项） |
| `docs/review/w8/A3/test-save.log` | 否 | 全量测试原始输出 |
| `docs/handoff/REPORT_W8-A3.md` | 否 | 本报告 |

未碰热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）。

## 3. 验收证据

命令与原始输出：

```bash
node --check scripts/test-save.mjs
node scripts/test-save.mjs
```

`docs/review/w8/A3/test-save.log`（尾部）：

```text
PASS A15 损坏留底可清掉；备份可单删
PASS B-0.3.1 命簿 / 账本 / 心事 / 后山 / 剑狱 / 设置 旧档迁移
PASS B-0.3.1 图鉴 / 成就 / 多档 / 云游 / 风回原 / 后山侧键 旧档读取
PASS B-0.3.1 导出/导入封套：主档 + 侧键完整带走
PASS B-0.4.0 命簿 / 账本 / 心事 / 后山 / 剑狱 / 设置 旧档迁移
PASS B-0.4.0 图鉴 / 成就 / 多档 / 云游 / 风回原 / 后山侧键 旧档读取
PASS B-0.4.0 导出/导入封套：主档 + 侧键完整带走
PASS B-1.0-rc1 命簿 / 账本 / 心事 / 后山 / 剑狱 / 设置 旧档迁移
PASS B-1.0-rc1 图鉴 / 成就 / 多档 / 云游 / 风回原 / 后山侧键 旧档读取
PASS B-1.0-rc1 导出/导入封套：主档 + 侧键完整带走
PASS B-1.0-rc2 命簿 / 账本 / 心事 / 后山 / 剑狱 / 设置 旧档迁移
PASS B-1.0-rc2 图鉴 / 成就 / 多档 / 云游 / 风回原 / 后山侧键 旧档读取
PASS B-1.0-rc2 导出/导入封套：主档 + 侧键完整带走
PASS B-损坏档 安全降级：主档损坏逐级恢复/留底，各侧键坏值不崩
PASS B-未来版本档 安全降级：不降级版本、不丢字段、可读可用

===== 29 PASS / 0 FAIL =====
```

| 验收项 | 结果 | 证据 |
|---|---|---|
| 0.3.1 / 0.4.0 / 1.0-rc1 / 1.0-rc2 → 1.0.0 读取 | PASS | 4 版本 × 3 组断言全 PASS |
| 覆盖：命簿 / 账本 / 心事 / 图鉴 / 成就 / 多档 / 云游 / 后山 / 风回原 / 剑狱 / 设置 | PASS | 见 B-* 断言逐项 |
| 损坏档安全降级断言 | PASS | `B-损坏档 安全降级` PASS |
| 未来版本档安全降级断言 | PASS | `B-未来版本档 安全降级` PASS |
| 全 PASS | PASS | 29 PASS / 0 FAIL（exit 0） |
| 回归 `test-endings` | PASS | 107 PASS / 0 FAIL |

## 4. 提交与分支

- 实现提交：`8bf579038a6ffc7c16e0eb2395bf4cfb860db57f`（`W8-A3: 存档兼容与迁移终验（0.3.1/0.4.0/1.0-rc1/1.0-rc2 → 1.0.0）`）；本报告回填提交为其后一笔文档提交，分支 tip 以 `git ls-remote origin refs/heads/deliver/W8-A3` 为准。
- 推送：`git push -u origin deliver/W8-A3`（未 push main / integration，未 force）。
