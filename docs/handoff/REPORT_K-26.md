# REPORT_K-26 · 成就系统（43 项 · 本地键 · 面板 · Steam 映射表）

- 卡：K-26 ｜ 轨：K ｜ 分支：`deliver/K-26`（基于 `origin/main` @ `432bc85`）
- 交付文件：新 `src/data_achievements.js`（345 行 · 43 条定义）＋ 新 `src/achievements.js`（336 行）＋ `src/scenes.js`（仅入口，+10/−2）＋ `scenes.html`（+35，按钮与 `.ach-*` 样式）＋ 新 `docs/packaging/K-26-achievements.md`（179 行）
- 没做的事：没碰 K-27 / K-28，没改 `src/life.js` / `src/save-keys.js` / W3 ext 文件，没跑 vite / build-* / release-check / publish，没碰 `.publish-token` / `keystore` / `dist/` / `assets/`。

## 1. 完成内容（逐条对卡面）

| 卡面要求 | 落地 |
|---|---|
| 30+ 成就 | **43 条**，6 组：初入山门 8 · 境界 4 · 年月 6 · 收场 12 · 人间 8 · 跨世 5 |
| 定义 `src/data_achievements.js` | 每条 `{ id, group, name, desc, hint, hidden, steam, icon, test }`；12 个结局 key 与 `life.endingOf` / `heirEnding` 对齐；全库 id / steam / name 唯一 |
| 逻辑 `src/achievements.js` | `observe(state)` 折 facts → 判条件 → 写 `lingxu.ach.v1` → 返回新解锁；`announce()` 出 HUD 一句；`panelHtml()` 出面板；`setUnlockSink(fn)` 给 K-30 留钩子 |
| 本地存档键 `lingxu.ach.v1` | 独立键，**不写 `lingxu.save.v1`**；字段 `{ v, unlocked, endings, seeds, ended, codexSeeded, stats }`；隐私模式 / 配额满退回内存，不挡游戏 |
| 解锁提示 | `syncHud()` 末尾调 `observe`，有新解锁才 `toast('成就解锁 · …')`；超过 3 项收成「等 N 项」 |
| 面板入口 | HUD「更多 → 成就」（`#btn-achievements` → `openPanel('achievements')`）；宽面板；死亡页也允许打开（与命簿/图鉴同口径） |
| Steam 成就映射 | `docs/packaging/K-26-achievements.md`：43 行 API Name 全表 + 后台建项 / 图标规格 / Electron 接入示意 / K-30 边界 |
| 不改 `lingxu.save.v1` 语义 | 已做到：模块只读 state，只写 `lingxu.ach.v1` |
| 不改 W3 ext 文件 | 已做到：W3 ext 文件零改动 |

### 1.1 跨世与隐藏规则

- `seeds` 记每一世的 `life.seed`（老档退回 `bornAt`），用于「第五世」；`ended` 防同一世重复计死/计年。
- `endings` 记见过的结局；第一次运行从 `lingxu.codex.v1` **只读补种**旧结局、旧世 seed、`totalYears`、`finished`。老玩家的「六种/十二种收场、两百载、第五世」能接上；「三回死」从 K-26 起算（百册没有死因）。
- 12 个结局成就全部 `hidden: true`，未达成只显示「？？？」；达成后才显示名字与描述。
- 普通寿终（没上台、没徒弟）**不**误判成 12 类结局，但会计入死亡次数与累计年数。

### 1.2 `src/scenes.js` 只加了这些入口

1. `import * as achievements from './achievements.js';`
2. `syncHud()` 末尾 3 行：`observe` + 有新解锁时 `toast`。
3. `openPanel` 的 `fns` 注册 `achievements`，宽面板数组加 `achievements`。
4. `#btn-achievements` 点击 → `openPanel('achievements')`。
5. 死亡页白名单加 `achievements`（`id !== 'achievements'`）。

## 2. 条数统计 / 自检原始输出

```text
$ for f in src/data_achievements.js src/achievements.js src/scenes.js; do node --check "$f"; done
(node --check: 无输出，退出码 0)

$ node scripts/validate-content.mjs | tail -6
   oldblade   新格式  回响 2 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================

$ node scripts/test-ledger.mjs | tail -3
PASS L15b 转手不算清账 · got=0 want=0

===== 222 PASS / 0 FAIL =====

$ node scripts/sim-events.mjs 40 | tail -3
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 79，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40

$ node /tmp/k26-test.mjs
PASS 定义数量 >= 30
PASS id / steam / name 唯一
PASS 分组与字段完整
PASS 十二种结局各有一条成就
PASS 空档不误解锁
PASS 测灵根解锁且只提示一次
PASS 年份/剑/丹/心事/账/路线/境界批量解锁
PASS 结局判定：渡劫成功 -> 碑
PASS 结局判定：寿终有徒 -> 传；死亡计数一次
PASS 渡劫失败后寿终有徒，仍按「传」收场
PASS 结局判定：走出门 -> 出
PASS 结局判定：渡劫失败 -> 雷
PASS 结局判定：守井 -> 井
PASS 普通寿终不误判为结局，但计入死亡与年数
PASS 百册补种旧结局/旧世/累计年数
PASS 全部十二种结局 -> 十二种收场
PASS 面板：进度、隐藏名、解锁后显名
PASS 只写 lingxu.ach.v1，不碰主档
PASS announce 截断

===== 19 PASS / 0 FAIL =====
成就总数：43 · 分组：6 · 结局键：12
```

- K-26 专项测试脚本在仓库外：`/tmp/k26-test.mjs`（未提交）；用内存 `localStorage` 桩跑真实 `life.js` + `achievements.js`。
- `sim-events` 的「事件种类」随抽样随机波动（同命令见过 78 / 79 / 80；本卡未改事件池）。
- 静态一致性：43 条 Steam API Name 在 `K-26-achievements.md` 中各出现 1 次，43 个 id 在总表均有行（Node 校验 `total 43 bad 0`）。

## 3. 与谁有依赖 / 待 lead 定事项

- **K-21 尚未合入**：本卡不依赖它，也没有引用 `scripts/test-first-hour.mjs` 或 K-21 的任何产物；基线就是 `origin/main @ 432bc85`。
- **K-27 / K-28 未动**：`src/scenes.js` / `scenes.html` 的改动只围绕成就入口；与 K-27/K-28 同文件合并时，请 lead 按「先合者优先」处理冲突。
- **K-30**：本卡只给映射表与 `setUnlockSink(fn)` 钩子，不做 Steamworks 实装、云存档、Rich Presence；App ID / 密钥仍按 K-30 的规则构建期注入，不进库。
- 待 lead 拍板：
  1. 「三回死」是否要追溯 K-26 之前的死亡（需要给百册加死因字段，会动 `codex.js` / 存档语义，本卡未做）。
  2. 成就是否给数值回报（悟/道行/寿元）。本卡只记录与展示，没有奖励，避免影响平衡。
  3. 12 个结局是否全部隐藏。本卡按「全隐藏」处理；若商店页需要展示部分结局名，改 `hidden` 即可。
  4. 正式成就图标（64×64 两态）与 256×256 源图未出，属于 L-04 / Steam 后台资产。

## 4. 已知不足 / 下一步

1. **没有实机浏览器走查**：本卡自检是 Node（真实 `life.js` + 内存 localStorage）与静态检查；面板的视觉/响应式需要 lead 在合入后看一眼（入口：更多 → 成就；窄屏 390×844）。
2. **多标签页补种只做一次**：`codexSeeded` 只在第一次 `observe` 时从百册补旧结局；同一浏览器另一个标签页新达成的旧结局不会实时并入成就。当前 tab 自己达成的结局不受影响。
3. **面板不做筛选/搜索**：43 条按组平铺；若嫌长，后续可加「只看未达成」（只改 `panelHtml`）。
4. **`thunder` 口径跟随百册**：渡劫失败即记「雷」，即便后来重试成功；这是现有 `codex.record` 的口径，本卡未另立规则。
5. **Steam 侧未实装**：`setUnlockSink` 已留，K-30 接上后需逐项 `activate` 再统一 `storeStats`，并处理首次补种的批量上报。

## 5. 回退

- 删 `src/achievements.js`、`src/data_achievements.js`；摘掉 `scenes.js` 的 import、`syncHud` 末尾 3 行、`openPanel` 注册与宽面板项、`#btn-achievements` 监听、死亡白名单项；删 `scenes.html` 的按钮与 `.ach-*` 样式；删 `docs/packaging/K-26-achievements.md`。
- `lingxu.ach.v1` 留在玩家本机也无害：没有代码读它，不影响主档与结局。
