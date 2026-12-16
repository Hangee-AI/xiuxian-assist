# K-26 · 成就系统与 Steam 成就映射

> 轨道：K ｜ 依赖：无（K-21 尚未合入，本卡不依赖它）｜ 落地：`src/data_achievements.js` + `src/achievements.js` + `src/scenes.js`（仅入口）+ `scenes.html`（样式/挂载）
> 口径：43 项成就，6 组；本地键 `lingxu.ach.v1`；不改 `lingxu.save.v1` 语义，不改 W3 ext 文件。

## 0. 一句话

成就只在本机记账：每次 HUD 同步读一遍这一世的状态，满足条件就解锁、写 `lingxu.ach.v1`、在画面一角闪一句；面板在「更多 → 成就」。Steam 的实装留给 K-30，本页给全量映射表与接入步骤。

## 1. 本地实现

| 项 | 做法 |
|---|---|
| 定义 | `src/data_achievements.js`：43 条 `{ id, group, name, desc, hint, hidden, steam, icon, test }`；分组 `ACHIEVEMENT_GROUPS` 6 组；结局键 `ENDING_KEYS` 12 个 |
| 逻辑 | `src/achievements.js`：`observe(state)` 折 facts → 判条件 → 落盘 → 返回新解锁；`announce()` 出一句 HUD 提示；`panelHtml()` 出面板；`setUnlockSink(fn)` 给 Steam 留钩子 |
| 存档键 | `lingxu.ach.v1`：`{ v, unlocked, endings, seeds, ended, codexSeeded, stats }`。与主档分开，清成就不会动存档，清存档也不会抹成就 |
| 触发 | `scenes.js` 的 `syncHud()` 末尾调用一次 `observe(state)`；只在有新解锁时 `toast()` 一句 |
| 面板 | `更多 → 成就`（`#btn-achievements` → `openPanel('achievements')`），宽面板；死亡页也允许打开（与 `命簿`/`图鉴` 同口径） |
| 不做什么 | 不联网、不上传、不写主档、不改任何数值；不改 `lingxu.save.v1`；不改 W3 ext 文件 |

### 1.1 跨世怎么记

- `seeds`：见过的每一世（`life.seed`，老档退回 `bornAt`），用于「第五世」。
- `ended`：每一世结算一次（寿终 / 渡劫站住 / 走出门），防重复计死、计年。
- `endings`：见过的结局集合；判定口径与 `life.endingOf` / `heirEnding` / 百册一致。
- `stats`：`deaths`（寿终次数）、`finished`（收场次数）、`totalYears`（累计活过年数）、`bestYear`、`bestRank`。
- 第一次运行时从 `lingxu.codex.v1` **只读补种**：旧结局、旧世 seed、`totalYears`、`finished`。因此老玩家的「六种收场 / 十二种收场 / 两百载 / 第五世」能接得上；「三回死」从 K-26 起算（百册没有死因）。
- 隐藏成就未达成前只显示「？？？」；达成后才显示名字与描述。

## 2. 成就总表（43）

> `data_achievements.js` 是文案与条件的唯一真值；本表用于验收、Steam 后台建项。所有 Steam API Name 全库唯一。

### 2.1 初入山门（8）

| ID | 名称 | 达成条件 | 隐藏 | Steam API Name |
|---|---|---|---|---|
| root | 开山第一印 | 测出灵根 | 否 | `LINGXU_FIRST_ROOT` |
| first_event | 第一张卡 | 走过任意一张事件卡 | 否 | `LINGXU_FIRST_EVENT` |
| first_year | 又一年 | 年份走到 17 | 否 | `LINGXU_FIRST_YEAR` |
| sword | 手中有剑 | 在剑冢择一柄剑 | 否 | `LINGXU_FIRST_SWORD` |
| pill | 第一炉丹 | 炼成一炉丹（有 `pillGrade`） | 否 | `LINGXU_FIRST_PILL` |
| mind | 了一件心事 | 了结任意一件心事 | 否 | `LINGXU_FIRST_MIND` |
| ledger | 头一笔账 | 清掉任意一笔因果账 | 否 | `LINGXU_FIRST_LEDGER` |
| way | 十八择路 | 选择修行路线 | 否 | `LINGXU_FIRST_WAY` |

### 2.2 境界（4）

| ID | 名称 | 达成条件 | 隐藏 | Steam API Name |
|---|---|---|---|---|
| zhuji | 筑基 | 境界到筑基（`realmIndex ≥ 1`） | 否 | `LINGXU_REALM_FOUNDATION` |
| jindan | 金丹 | 境界到金丹（`≥ 2`） | 否 | `LINGXU_REALM_GOLDEN` |
| yuanying | 元婴 | 境界到元婴（`≥ 3`） | 否 | `LINGXU_REALM_NASCENT` |
| huashen | 化神 | 境界到化神（`≥ 4`） | 否 | `LINGXU_REALM_SPIRIT` |

### 2.3 年月（6）

| ID | 名称 | 达成条件 | 隐藏 | Steam API Name |
|---|---|---|---|---|
| age20 | 弱冠 | 活到 20 岁 | 否 | `LINGXU_AGE_20` |
| age30 | 而立 | 活到 30 岁 | 否 | `LINGXU_AGE_30` |
| age40 | 不惑 | 活到 40 岁 | 否 | `LINGXU_AGE_40` |
| age50 | 知天命 | 活到 50 岁 | 否 | `LINGXU_AGE_50` |
| age60 | 花甲 | 活到 60 岁 | 否 | `LINGXU_AGE_60` |
| age70 | 古稀 | 活到 70 岁 | 否 | `LINGXU_AGE_70` |

### 2.4 收场（12，全部隐藏）

| ID | 名称 | 达成条件（结局 key） | 隐藏 | Steam API Name |
|---|---|---|---|---|
| end_stele | 碑 | `stele`：渡劫成功且账上干净 | 是 | `LINGXU_END_STELE` |
| end_return | 还 | `return`：把道行还回井里 | 是 | `LINGXU_END_RETURN` |
| end_push | 推 | `push`：让别人替你上台 | 是 | `LINGXU_END_PUSH` |
| end_back | 回 | `back`：下山后又回来站住 | 是 | `LINGXU_END_BACK` |
| end_nameless | 无名 | `nameless`：站住了但没有明确的路 | 是 | `LINGXU_END_NAMELESS` |
| end_thunder | 雷 | `thunder`：天劫里没有站住 | 是 | `LINGXU_END_THUNDER` |
| end_out | 出 | `out`：从门后走出去 | 是 | `LINGXU_END_OUT` |
| end_bound | 账 | `bound`：站住了但账没清 | 是 | `LINGXU_END_BOUND` |
| end_well | 井 | `well`：守井到最后一刻 | 是 | `LINGXU_END_WELL` |
| end_lamp | 灯 | `lamp`：接下守台老人的火 | 是 | `LINGXU_END_LAMP` |
| end_demon | 魔 | `demon`：用邪门的路站住 | 是 | `LINGXU_END_DEMON` |
| end_heir | 传 | `heir`：寿终时有徒弟接着活 | 是 | `LINGXU_END_HEIR` |

### 2.5 人间（8）

| ID | 名称 | 达成条件 | 隐藏 | Steam API Name |
|---|---|---|---|---|
| marry | 结为道侣 | 与一位同行者结契（`daoLv`） | 否 | `LINGXU_BOND_MARRY` |
| disciple | 收徒 | 收一个徒弟（`disciple`） | 否 | `LINGXU_BOND_DISCIPLE` |
| elder | 坐上长老位 | 成为宗门长老（`elder`） | 否 | `LINGXU_BOND_ELDER` |
| mount | 收服坐骑 | 收服一只坐骑（`mount`） | 否 | `LINGXU_BOND_MOUNT` |
| dungeon_clear | 剑狱走到底 | `dungeon.cleared` | 否 | `LINGXU_DUNGEON_CLEAR` |
| dungeon_deep | 剑狱第八层 | `dungeon.deepest ≥ 8` | 否 | `LINGXU_DUNGEON_DEEP` |
| jiazi | 甲子一问 | 参加过一次甲子问 | 否 | `LINGXU_JIAZI` |
| dsl_five | 大比五连胜 | `dsl.best ≥ 5` | 否 | `LINGXU_DSL_FIVE` |

### 2.6 跨世（5）

| ID | 名称 | 达成条件 | 隐藏 | Steam API Name |
|---|---|---|---|---|
| deaths3 | 三回死 | 累计寿终 3 次 | 否 | `LINGXU_META_DEATHS3` |
| years200 | 两百载 | 累计活过 200 年 | 否 | `LINGXU_META_YEARS200` |
| lives5 | 第五世 | 见过 5 个不同的 seed | 否 | `LINGXU_META_LIVES5` |
| end_six | 六种收场 | 累计见过 6 种结局 | 否 | `LINGXU_META_END6` |
| end_all | 十二种收场 | 累计见过 12 种结局 | 否 | `LINGXU_META_END12` |

合计：8 + 4 + 6 + 12 + 8 + 5 = **43**。

## 3. Steamworks 接入（K-30 实装）

### 3.1 后台建项

1. Steamworks App Admin → Stats & Achievements → Achievements：按 §2 建 43 项，API Name 必须与表一致（大小写敏感）。
2. 每项标题用「名称」，描述用 `data_achievements.js` 的 `desc`；隐藏项勾 Hidden。
3. 图标：Steam 要求 64×64 PNG（未达成 / 达成两版）。另行保留 256×256 源图，命名 `ach_<id>_locked.png` / `ach_<id>_unlocked.png`。K-26 交付不带图，正式图标走 L-04 / 美术资产包。
4. 发布前用 App Admin 的「Publish」把成就定义推到 Steam。

### 3.2 客户端（Electron，K-30）

```js
import { setUnlockSink, observe } from './achievements.js';
// 只示意：steamworks.js / greenworks 由 K-30 选型，密钥不进库
setUnlockSink((list) => {
  for (const a of list) {
    steamworks.achievement.activate(a.steam); // 或 stats.setAchievement(a.steam)
  }
  steamworks.stats.store();                  // 或 storeStats()
});
// scenes.js 的 syncHud 已经在调 observe(state)，无需第二套判定
```

- `setUnlockSink` 只在**新解锁**时回调，重复 `observe` 不会重复上报。
- 回调失败不影响本地成就；Steam 不可用时降级为纯本地。
- 首次运行补种旧结局时可能一次回报多项；K-30 应逐项 `activate` 后再统一 `storeStats`，避免限流。
- 云存档 / Rich Presence / 启动参数不在本卡；K-30 另写 `docs/STEAM.md`。

### 3.3 与存档的关系

- 成就记录独立于 `lingxu.save.v1`；Steam 云同步只同步主档时，成就仍在本机 `lingxu.ach.v1`。
- K-30 若要做「Steam 成就 ↔ 本地成就」双向校验，以 `lingxu.ach.v1` 的 `unlocked` 为准，Steam 侧只做补报，不回写主档。
- 不把 token / App ID 密钥写进仓库；App ID 走构建期注入。

## 4. 面板与提示

- 入口：HUD 右侧「更多 → 成就」；死亡页也可打开。
- 面板：6 组，进度条 + 每组 `已达成 / 总数`；未达成压暗，隐藏成就显示「？？？」。
- 提示：`toast('成就解锁 · 名1、名2…')`，超过 3 项显示「等 N 项」，不打断操作、不弹窗。
- 无障碍：沿用面板既有字号档（`--fs-k`）与减少动效规则；成就条宽度过渡在 `data-motion="reduce"` 下自动压到 1ms。

## 5. 自检与验收

| 检查 | 期望 | 本次结果 |
|---|---|---|
| `node --check src/data_achievements.js src/achievements.js src/scenes.js` | 无输出 | 通过 |
| K-26 Node 专项（仓库外 `/tmp/k26-test.mjs`） | 定义/解锁/去重/结局/跨世/面板/键隔离 | 19 PASS / 0 FAIL |
| `node scripts/validate-content.mjs` | ERROR 0 · WARN 2 | 通过 |
| `node scripts/test-ledger.mjs` | 222 PASS / 0 FAIL | 通过 |
| `node scripts/sim-events.mjs 40` | 正常输出 | 通过 |
| 面板手工路径 | 更多 → 成就；隐藏项显示 ???；解锁后显名 | 见 REPORT_K-26 |

专项测试覆盖：
1. 43 条定义数量、id/steam/name 唯一、分组与字段完整、12 结局齐全；
2. 空档不解锁；测灵根只提示一次；年份/剑/丹/心事/账/路线/境界批量解锁；
3. 渡劫成功 → 碑；寿终有徒 → 传（含渡劫失败后寿终）；走出门 → 出；渡劫失败 → 雷；守井 → 井；普通寿终不误判结局但计死计年；死亡只计一次；
4. 百册补种旧结局/旧世/累计年数；12 结局 → 六种/十二种收场；
5. 面板进度、隐藏名、解锁显名；只写 `lingxu.ach.v1`，不碰主档；`announce` 截断。

## 6. 已知边界 / 待 lead 定

1. **「三回死」从 K-26 起算**：百册只记「这一世结算过」，没有死因；旧世的死亡次数无法准确回填。若 lead 要追溯，需要在百册加死因字段（会动 `codex.js` / 存档），不在本卡。
2. **结局达成与百册同源**：`thunder` 在渡劫失败时就记，即便玩家后来重试成功。这是现有 `codex.record` 的口径，K-26 跟随，未另立规则。
3. **图标是占位字形**：面板里用单字印章（印/剑/丹…），正式成就图标与两态图未出，属于美术资产（L-04 / Steam 后台）。
4. **面板不做筛选/搜索**：43 条按组平铺，窄屏单列；若 lead 认为太长，可后续加「只看未达成」开关（只改 `panelHtml`）。
5. **成就数值回报**：本卡只做记录与展示，不给悟/道行/寿元等数值奖励；如果要做「成就点换东西」，属于玩法决定，待 lead 拍板。

## 7. 回退

- 删 `src/achievements.js`、`src/data_achievements.js`；摘掉 `scenes.js` 的 import、`syncHud` 末尾三行、`openPanel` 的 `achievements` 注册与宽面板项、`#btn-achievements` 监听；删 `scenes.html` 的按钮与 `.ach-*` 样式；删本页。
- `lingxu.ach.v1` 留在玩家本机也无害：没有代码读它，不会影响主档。
