# REPORT_K-05 · W3 存档健壮性（多档位 / 自动备份 / 导出导入 / 坏档恢复）

> 分支：`deliver/K-05`（基于 `deliver/K-04` @ `91b7036`，未从 `origin/main` 重开）。
> 只动卡内文件：`src/save-keys.js`、`src/scenes.js`、`src/main.js`；新增 `scripts/test-save.mjs`、本报告与 `docs/handoff/artifacts/K-05/`。
> `scenes.html` 本卡未改：备份列表与损坏留底都由 `src/scenes.js` 动态渲染，不需要新增 DOM。
> 未碰 `src/data_ledger*.js`、`life.js`、剑狱线、`dist/assets/public`；未跑构建/发布；未推 `main`，未 force。

## 给 lead 的短版

- **主档格式没变**：仍是 `lingxu.save.v1`，只是 `saveVersion` 补到 2；老存档照常进游戏，不需要迁移脚本。
- **新增两个独立键**：`lingxu.save.backup.v1`（自动备份，**最多 3 份**，总字符上限 20 万）、`lingxu.save.corrupt.v1`（损坏留底，只留最近一次，超长截断）。老代码不认识也不影响。
- **坏档开场自动救**：`recoverSaveIfNeeded()` 先验主档，读不出来依次试自动备份 → 槽位；救回来写回主档并 toast，救不回来把原文留底、移走主键让新一世能开，不再白屏。
- **导出/导入统一口径**：导入走 `parseSaveJSON()`（BOM / 空串 / 坏 JSON / 缺 `life` 或灵根都拦），覆盖前先备份，`tryWriteSave()` 写完回读校验；失败不覆盖当前这一世。
- **`flushSaveFromDisk` 语义原样保留**（`src/save-keys.js` L81–87 一字未动）：只读主档、补版本、原样写回，不碰备份/槽位，不会把别的标签页或调试写入吃掉。
- **上限**：槽位固定 9 个（读/写都清洗，坏项置空）；备份 3 份；备份总字符 20 万；损坏留底 20 万字符。配额满时先丢备份保主档，仍写不进再把 chronicle 截到最近 60 行重试，最后失败只告警、旧主档不动。
- **实测**：Node 破坏性用例 **15 PASS / 0 FAIL**；浏览器 1280×800 走完坏档恢复、备份列表、备份恢复确认、导出、导入、坏 JSON 拒绝、槽位存删、干净开场，**控制台 0 错 / pageerror 0**（唯一 404 是测试脚本自己访问的同源种子页 `/__seed`）。
- **想请 lead 实机确认**：见 §9（备份节流 60 秒、配额时先丢备份、恢复后落点是舆图、损坏留底本身也占空间）。

---

## 1. 改动文件清单

| 文件 | 位置 | 改了什么 |
|---|---|---|
| `src/save-keys.js` | L36–37 | 新增 `BACKUP_KEY` / `CORRUPT_KEY`（都在新键上，不动主档） |
| `src/save-keys.js` | L41–45 | `SLOT_MAX=9`、`BACKUP_MAX=3`、`BACKUP_MAX_CHARS=200000`、`CORRUPT_MAX_CHARS=200000` |
| `src/save-keys.js` | L53–58 | `isValidSave()`：`life` 或带灵根的 `spirit` 才算可读，数组/空值拒绝 |
| `src/save-keys.js` | L61–67 | `migrateSave()`：坏数据返回 null；低于 2 补到 2；**未来版本（如 v99）保留原值，不再被降级** |
| `src/save-keys.js` | L98–101 | `exportSaveText()`：统一缩进 2 空格的纯 JSON，旧导入器仍可读 |
| `src/save-keys.js` | L103–112 | `parseSaveJSON()`：BOM / 空串 / 坏 JSON / 缺 `life`、灵根都在这里拦 |
| `src/save-keys.js` | L130–166 | `listBackups()`：新→旧，坏条目直接丢弃，最多回 3 份 |
| `src/save-keys.js` | L169–190 | `backupCurrentSave()`：内容与最新一份相同不重复写；按总字符上限从新到旧保留 |
| `src/save-keys.js` | L192–211 | `pruneBackups()` / `removeBackup()`：配额时先丢备份；UI 单删 |
| `src/save-keys.js` | L214–236 | `readCorrupt()` / `stashCorrupt()` / `clearCorrupt()`：只留最近一次，超长截断 |
| `src/save-keys.js` | L240–275 | `sanitizeSlots()` / `readSlotStore()` / `writeSlotStore()`：槽位固定 9，坏项变空，合法项补版本 |
| `src/save-keys.js` | L280–301 | `tryWriteSave()`：先验结构→写→回读比对；失败默认清备份重试一次，`allowPrune:false` 用于恢复中保护唯一备份 |
| `src/save-keys.js` | L308–343 | `recoverSaveIfNeeded()`：主档→备份→槽位，救回写回主档，救不回留底并移走主键 |
| `src/scenes.js` | L182–186 | 改从 `save-keys.js` 引入恢复/解析/写入/备份 API |
| `src/scenes.js` | L188, L217–221 | `SLOT_COUNT = SLOT_MAX`；槽位读写改走 `readSlotStore` / `writeSlotStore` |
| `src/scenes.js` | L261–269 | 开场 `recoverSaveIfNeeded()`；recovered / corrupt 延迟 900ms toast，不压开场 |
| `src/scenes.js` | L300–319 | `save()`：每 60 秒最多一份 `backupCurrentSave('auto')`；写失败截 chronicle>60 再试；仍失败只告警 |
| `src/scenes.js` | L6764–6780 | `saveText()` 走 `exportSaveText`；`importSaveText()` 走 `parseSaveJSON` + `life.ensure` + 备份 + `tryWriteSave` |
| `src/scenes.js` | L6954–6986 | 命簿面板：占用估算、`sizeText()`（不足 1KB 显示 B）、备份列表（恢复/删除）、损坏留底（下载/丢弃） |
| `src/scenes.js` | L7077–7086 | 「自动备份 · 最近 n/3」分区与说明 |
| `src/scenes.js` | L7232–7258 | 备份恢复/单删、损坏留底下行/丢弃的点击绑定 |
| `src/scenes.js` | L7420–7431 | `bak:i` 二次确认分支：解析→`life.ensure`→先备份当前→`tryWriteSave`→落舆图 |
| `src/scenes.js` | L7212–7226 | 槽位存入/读取/删除；存入与读取前也会先备份当前这一世 |
| `src/main.js` | L11–14 | 引入 `recoverSaveIfNeeded` / `parseSaveJSON` / `exportSaveText` / `tryWriteSave` / `backupCurrentSave` |
| `src/main.js` | L162 | 标题页导出改用 `exportSaveText()`（与游戏内同一口径） |
| `src/main.js` | L184–195 | 标题页导入：`parseSaveJSON` 拦坏档，备份后 `tryWriteSave`，失败不覆盖 |
| `src/main.js` | L599–606 | 标题页 boot 先 `recoverSaveIfNeeded()`，用恢复后的 data 生成「继续命途」摘要；recovered / corrupt 各一条 toast |
| `scripts/test-save.mjs` | 新增 220 行 | Node 破坏性用例 15 条，含配额、跨版本、导出再导入、外部写入同步 |
| `docs/handoff/artifacts/K-05/` | 6 张 png + `browser-result.json` | 浏览器实测证据与原始结果 |

`git diff --stat`（不含新增测试/报告/截图）：

```
 src/main.js      |  34 ++++---
 src/save-keys.js | 291 +++++++++++++++++++++++++++++++++++++++++++++++++++++--
 src/scenes.js    | 153 +++++++++++++++++++++++------
 3 files changed, 431 insertions(+), 47 deletions(-)
```

---

## 2. 存储布局与上限

| 键 | 内容 | 上限 |
|---|---|---|
| `lingxu.save.v1`（不变） | 主档，`saveVersion: 2`；`life` / `spirit` / 未知字段全部原样保留 | 无硬上限；写失败时截 chronicle 到 60 行重试 |
| `lingxu.save.backup.v1`（新） | `[{ at, reason, year, raw }]`，`raw` 是主档原文 | **3 份**；总字符 **20 万**；单份过大只留 1 份 |
| `lingxu.save.corrupt.v1`（新） | `{ at, bytes, raw }`，最近一次读不出来的原文 | **1 份**；**20 万字符**，超出截断 |
| `lingxu.slots.v1`（不变） | `[{ at, label, data }]` | 固定 **9** 槽，读写都清洗 |
| 其余（settings / session / codex / 心渊等） | 未改 | 未改 |

配额策略（按顺序）：

1. `tryWriteSave()` 写主档 → 回读比对；失败且允许清备份时 `pruneBackups(0)` 再试一次。
2. `scenes.save()` 仍失败 → 把 `life.chronicle` 截到最近 60 行再试。
3. 仍失败 → `console.warn('存档写不进去。')`，旧主档保持原样（`setItem` 抛错发生在替换前，回读也不会通过）。
4. 备份自身写入超配额 → 只保留最新 1 份；再不行就放弃备份，绝不挤掉主档。

---

## 3. 迁移路径

**旧档（v1）→ 本版**

- 不换键、不改结构：`migrateSave()` 只把 `saveVersion` 补到 2，玩法字段一个不动。
- 升级后第一次开场：`recoverSaveIfNeeded()` 判定 `ok`，不弹任何提示；第一次 `save()` 会顺手写一份 `auto` 备份（`lastAutoBackup=0`）。
- 老档里的未知字段、老版本 `spirit`（无 `purity`）都原样保留；`isValidSave` 只要求 `life` 或带灵根的 `spirit` 之一。

**新档 → 旧代码（回滚/旧标签页）**

- 主档多出的只有 `saveVersion: 2`，旧代码 `migrateSave` 只补不降，能正常读。
- 两个新键旧代码完全不认识，不会读写，也不会报错。

**跨版本**

- `migrateSave()` 对 `saveVersion > 2` 保留原值（测试 A2：v99 仍是 99），避免新档被旧页面误标成 v2。
- 导入时同样走 `migrateSave()`，导出再导入不丢年岁与未知字段（测试 A11）。

**外部写入同步（明确保留）**

- `flushSaveFromDisk()`（`src/save-keys.js` L81–87）与 K-04 前完全一致：读主档→补版本→原样写回，**不碰备份/槽位**。
- 备份只写 `BACKUP_KEY`，`storage` 事件只监听 `SAVE_KEY`，不会因为写备份触发跨标签页循环。
- 测试 A12 专门验证：另一个标签页写进主档的新字段，`flushSaveFromDisk()` 之后仍在。

**导出 / 导入**

- 导出：`exportSaveText()` → 缩进 2 空格的纯 JSON，旧导入器直接可读。
- 导入：`parseSaveJSON()` 统一拦截 → `life.ensure()` 补字段 → 先 `backupCurrentSave('before-import')` → `tryWriteSave()`；写不进就返回错误，当前这一世不动。
- 标题页与游戏内共用同一套解析/写入函数，不再各写一份 `JSON.parse`。

---

## 4. 破坏性测试（`scripts/test-save.mjs`，Node 无 DOM）

运行：`node scripts/test-save.mjs`（内存版 localStorage，可设配额模拟 `QuotaExceededError`）。

覆盖：坏 JSON、缺字段、配额满、跨版本、导出后再导入、备份上限、槽位清洗、坏档恢复、`flushSaveFromDisk` 外部写入。

原始输出：

```
PASS A1 坏数据 migrateSave 返回 null
PASS A2 跨版本：v1 升到 v2，v99 保留
PASS A3 缺 life 但有 spirit 仍算可读；life 不是对象则拒绝
PASS A4 导入 JSON：BOM/坏 JSON/缺字段
PASS A5 自动备份上限 3 份，新的在前
PASS A6 坏主档 + 有效备份：自动恢复、留底、未知字段不丢
PASS A7 没有备份时从槽位恢复
PASS A8 坏档且无可恢复：主键移除、留底、返回 corrupt
PASS A9 配额满：先清自动备份再写主档
PASS A10 配额仍不够：返回失败，旧主档不被破坏
PASS A11 导出后再导入：年岁与未知字段保留
PASS A12 外部写入同步：flushSaveFromDisk 只补版本，不吞外部数据
PASS A13 槽位清洗：最多 9 个，坏项变空，合法项保留
PASS A14 单份存档超过备份上限时只留 1 份，不无限长
PASS A15 损坏留底可清掉；备份可单删

===== 15 PASS / 0 FAIL =====
```

> 这组用例是先写、先跑红（API 不存在时 A1–A15 多数失败），实现后再跑绿的；A9 的配额阈值一开始设 2400 偏高、主档写不进去，改成 1200 后才真正测到「先清备份再写主档」。

---

## 5. 浏览器实测（1280×800，无头 Chrome 157）

测试副本：`/tmp/k05/site`，仅两处 shim——`scenes.html` 的脚本指向 `./src/scenes.js`、`main.js` 去掉 `import './style.css'`；仓库源文件不含这两处。缺失的 `assets/` 由测试服务返回 1×1 占位图。

原始结果：`artifacts/K-05/browser-result.json`。

| 场景 | 步骤 | 结果 |
|---|---|---|
| S1 坏主档 + 有效备份 | 主档写成 `{"life":{"year":33,`（截断 JSON），备份放 year=33 的 v1 原文，打开 `scenes.html` | toast「命簿读不出来，已从自动备份恢复。」；主档 year=33、`saveVersion=2`；未知字段 `__K05_KEEP` 仍在；坏原文进 `lingxu.save.corrupt.v1` |
| S2 命簿面板 | 打开命簿 | 备份区「自动备份 · 最近 2/3」，2 条备份各有「恢复 / 删除」；损坏留底有「下载 / 丢弃」（因为开场恢复后又自动备份了一份，所以是 2 份） |
| S2 单删 | 点第 1 条「删除」 | 列表 2→1，落盘数量 2→1 |
| S2 恢复确认 | 点剩下那条「恢复」→ 确认「确定用自动备份 1 覆盖当前这一世？当前这一世会先留一份自动备份。」→ 确定 | 跳到 `scenes.html?scene=map`，主档 year 仍 33，备份总数 3（触上限不再增长） |
| S3 导出 | 命簿 →「下载 .json」 | toast「已导出这一世。」 |
| S3 导入 | textarea 粘 year=47、带 `__K05_IMPORT` 的 JSON →「导入这段 JSON」 | 页面重载后主档 year=47、`saveVersion=2`、标记字段保留；键仍是 `lingxu.save.v1` |
| S3 坏导入 | 粘 `not json at all` → 导入 | 面板顶部提示「不是有效的 JSON。」；主档 year 仍 47、标记字段仍在，未被覆盖 |
| S4 槽位 | 存档位 1 → 删除 | `lingxu.slots.v1` 长度固定 9，槽 1 有 data（year 47）；删除后槽 1 为 null |
| S5 干净开场 | 清空 localStorage 后重开 | 正常写 year=16 新档；无 corrupt 键、0 份备份、无误报 toast |

控制台：**0 条 error / warning，pageerror 0**。`errors` 里只有测试脚本自己访问同源种子页 `GET /__seed 404`（用于在进游戏前摆 localStorage，非产品请求）。

截图（`docs/handoff/artifacts/K-05/`）：

![坏档开场自动恢复](artifacts/K-05/K05-01-recovered.png)
![命簿 · 自动备份与损坏留底](artifacts/K-05/K05-02-archive-backup.png)
![恢复备份二次确认](artifacts/K-05/K05-03-confirm-restore.png)
![坏 JSON 导入被拒](artifacts/K-05/K05-04-bad-import.png)
![干净开场](artifacts/K-05/K05-05-clean-boot.png)
![标题页从备份恢复](artifacts/K-05/K05-06-title-recovered.png)

标题页单独验证：坏主档 + 有效备份 → 「继续命途」可点，摘要显示「第 41 年 · 女 · 寿元 80」，toast 同上，主档写回 `saveVersion=2`，损坏原文留底。

> 截图里备份大小显示 `112 B` / 损坏留底 `19 B`：本卡顺手把「不足 1 KB 显示 0 KB」改成按字节显示，避免玩家以为没存上。

---

## 6. 自检原始输出

```
$ node --check src/save-keys.js && node --check src/scenes.js && node --check src/main.js
SYNTAX_OK
$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====
$ node scripts/test-ledger.mjs
PASS K15 Q7 第二笔链账不再锁 · got=true want=true

===== 169 PASS / 0 FAIL =====
$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 ×40
事件种类 62，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

`sim-events 40` 的事件种类从 K-04 报告里的 60 变成 62，是内容侧新增事件，不是本卡改的（本卡只碰存档三件套）。

---

## 7. 与 K-04 / K-01R 的叠加关系

- 分支基于 `deliver/K-04` @ `91b7036`，K-04 的首局漏斗、`?first=1` 兜底、18px 正文原样保留；本卡只在 `scenes.js` 的开场段插入 `recoverSaveIfNeeded()`，不碰 `_openFirstRun` 系列。
- K-01R 的账本逻辑与 169 条用例未改；`data_ledger*` 未碰。
- `scenes.js` 的 `save()` 仍由原来的调用点触发，只加了「最多每 60 秒一份备份」和写失败重试；账本增长逻辑不变。
- `main.js` 的「继续命途」仍走 `panorama.html`，只是摘要改用恢复后的数据。

---

## 8. 回滚

- 代码：把 `src/save-keys.js`、`src/scenes.js`、`src/main.js` 回退到 `91b7036`，并删除 `scripts/test-save.mjs`、`docs/handoff/REPORT_K-05.md`、`docs/handoff/artifacts/K-05/` 即可。
- 数据：回滚后新键不会被读；主档只多一个 `saveVersion: 2`，旧代码照常读。如需彻底清理，控制台执行：
  ```js
  localStorage.removeItem('lingxu.save.backup.v1');
  localStorage.removeItem('lingxu.save.corrupt.v1');
  ```
- 不需要迁移/回填；没有改 `package.json`、构建脚本、发布脚本。

---

## 9. 需要 lead 实机确认的点

1. **自动备份节流 60 秒**：现在只在 `save()` 且距上次 ≥60 秒时留备份，另外在导入、读槽位、读备份、清档前各留一份。如果 lead 希望「每次重大选择后都备份」，需要加触发点（会更快顶到 3 份上限）。
2. **配额满时先丢备份**：`tryWriteSave()` 失败会 `pruneBackups(0)` 清空自动备份再写主档。对玩家来说主档优先是合理的，但意味着「存储快满时，备份会先消失」；如果希望保留最新 1 份，改成 `pruneBackups(1)` 即可（代价是配额极紧时可能救不回主档）。
3. **恢复后的落点**：从备份/槽位恢复后统一跳 `scenes.html?scene=map`，当前没结算的卡会丢。若 lead 希望「恢复到备份里记录的场景」，需要把场景写进备份元数据（会改备份结构）。
4. **损坏留底也占空间**：坏原文最多留 20 万字符；如果主档本身就接近配额，留底可能失败（`stashCorrupt` 返回 false），此时主键会被移除、原文丢失。是否需要「留底失败就不移除主键、改为提示玩家手动导出」，需要玩法侧拍板。
5. **toast 文案**：开场恢复用「命簿读不出来，已从自动备份恢复。」，损坏用「命簿损坏，原文已留底；这一世从头开始。」（标题页是「……可新开一世，或从命簿导入。」）。文案可调。
6. **未来版本不降级**：`migrateSave()` 现在保留 `saveVersion > 2` 的原值。如果后续版更时需要强制降级，请在新卡里明确。

---

## 10. commit

- 分支：`deliver/K-05`
- 基线：`deliver/K-04` @ `91b7036`
- commit：见 push 后的分支 HEAD（本报告随 commit 一起入库）
