# K-26 · 成就系统与 Steam 成就映射（终稿）

> 轨道：K ｜ 依赖：无 ｜ 落地：`src/data_achievements.js`（K-26 43 项）+ `src/achievements.js`（`EXTRA_ACHIEVEMENTS` G-10 17 项）+ `src/scenes.js`（仅入口）+ `scenes.html`（样式/挂载）
> 口径：**60 项成就 / 7 组**；本地键 `lingxu.ach.v1`；不改 `lingxu.save.v1` 语义，不改 W3 ext 文件。
> **数量校对（证据先行）**：派单卡面写「30 成就」，早期 K-26 文档写 43 项；本轮按代码唯一真值复核：`ACHIEVEMENT_LIST.length = 60`（K-26 43 + G-10 17），7 组为初入山门 8 / 境界 4 / 年月 6 / 收场 12 / 人间 8 / 跨世 5 / 历练 17；60 个 `id` 与 60 个 `steam` API Name 均唯一。本表全列 60 条，不删减、不凑 30。
> 配套：云存档一页说明见 `docs/packaging/K-26-cloud-save.md`。

## 0. 一句话

成就只在本机记账：每次 HUD 同步读一遍这一世的状态，满足条件就解锁、写 `lingxu.ach.v1`、在画面一角闪一句；面板在「更多 → 成就」。**Steamworks 尚未接入**（K-30 未实施，无 Steam SDK/App ID 依赖）；本页给全量 60 条映射表与接入步骤，属于「若上线」的建项规格，不代表已经同步到 Steam。

## 1. 本地实现

| 项 | 做法 |
|---|---|
| 定义 | `src/data_achievements.js`：43 条 `{ id, group, name, desc, hint, hidden, steam, icon, test }`；分组 `ACHIEVEMENT_GROUPS` 6 组；结局键 `ENDING_KEYS` 12 个。`src/achievements.js` 的 `EXTRA_ACHIEVEMENTS`：17 条「历练」组（G-10）；`ALL_ACHIEVEMENTS` 合并后共 60 条、7 组 |
| 逻辑 | `src/achievements.js`：`observe(state)` 折 facts → 判条件 → 落盘 → 返回新解锁；`announce()` 出一句 HUD 提示；`panelHtml()` 出面板；`setUnlockSink(fn)` 给 Steam 留钩子（当前无外部 sink，纯本地） |
| 存档键 | `lingxu.ach.v1`：`{ v, unlocked, endings, seeds, ended, codexSeeded, stats }`。与主档分开，清成就不会动存档，清存档也不会抹成就 |
| 触发 | `scenes.js` 的 `syncHud()` 末尾调用一次 `observe(state)`；只在有新解锁时 `toast()` 一句 |
| 面板 | `更多 → 成就`（`#btn-achievements` → `openPanel('achievements')`），宽面板；死亡页也允许打开（与 `命簿`/`图鉴` 同口径） |
| 不做什么 | 不联网、不上传、不写主档、不改任何数值；不改 `lingxu.save.v1`；不改 W3 ext 文件；未接 Steamworks 成就上报 |

### 1.1 跨世怎么记

- `seeds`：见过的每一世（`life.seed`，老档退回 `bornAt`），用于「第五世」。
- `ended`：每一世结算一次（寿终 / 渡劫站住 / 走出门），防重复计死、计年。
- `endings`：见过的结局集合；判定口径与 `life.endingOf` / `heirEnding` / 百册一致。
- `stats`：`deaths`（寿终次数）、`finished`（收场次数）、`totalYears`（累计活过年数）、`bestYear`、`bestRank`。
- 第一次运行时从 `lingxu.codex.v1` **只读补种**：旧结局、旧世 seed、`totalYears`、`finished`。因此老玩家的「六种收场 / 十二种收场 / 两百载 / 第五世」能接得上；「三回死」从 K-26 起算（百册没有死因）。
- 隐藏成就未达成前只显示「？？？」；达成后才显示名字与描述。

### 1.2 是否可回填（旧档 → 成就）

| 标记 | 含义 | 范围 |
|---|---|---|
| `可（当前存档）` | 旧档载入后，首次 `observe(state)` 从 `lingxu.save.v1` 的当前世账本/设置读到既有事实并解锁 | 初入山门 8、境界 4、年月 6、人间 8、历练中除 `codex_30/codex_play30` 外的 15 条 |
| `可（百册补种）` | 首次运行从 `lingxu.codex.v1` 的 `endings / seeds / totalYears` 补种后解锁 | 收场 12、`lives5`、`years200`、`end_six`、`end_all` |
| `可（百册当前计数）` | 读 `codex.totals()` 的 `baseGot / playGot` 当前计数解锁 | `codex_30`、`codex_play30` |
| `否` | 旧档没有该历史字段，无法准确回填 | `deaths3`（百册只记「这一世结算过」，无死因；自 K-26 起算） |

> 限制说明：`可（当前存档）` 只覆盖旧档当前这一世仍保留的字段；过去世已丢失的一次性动作（例如上一世炼过一炉丹、斗法胜场）不会从旧史回溯。旧档里的 `lingxu.save.v1` 若已被清空或损坏，则无法回填；本卡不读取外部备份。

## 2. 成就总表（60）

> `data_achievements.js` + `achievements.js` 是文案与条件的唯一真值；本表用于验收、Steam 后台建项。所有 Steam API Name 全库唯一（60/60）；「隐藏」列为 Steam 后台 Hidden 勾选项。

### 2.1 初入山门（8）

| ID | 名称 | 触发条件 | 隐藏 | 是否可回填 | Steam API Name |
|---|---|---|---|---|---|
| root | 开山第一印 | 测出灵根 | 否 | 可（当前存档） | `LINGXU_FIRST_ROOT` |
| first_event | 第一张卡 | 走过任意一张事件卡 | 否 | 可（当前存档） | `LINGXU_FIRST_EVENT` |
| first_year | 又一年 | 年份走到 17 | 否 | 可（当前存档） | `LINGXU_FIRST_YEAR` |
| sword | 手中有剑 | 在剑冢择一柄剑 | 否 | 可（当前存档） | `LINGXU_FIRST_SWORD` |
| pill | 第一炉丹 | 炼成一炉丹（有 `pillGrade`） | 否 | 可（当前存档） | `LINGXU_FIRST_PILL` |
| mind | 了一件心事 | 了结任意一件心事 | 否 | 可（当前存档） | `LINGXU_FIRST_MIND` |
| ledger | 头一笔账 | 清掉任意一笔因果账 | 否 | 可（当前存档） | `LINGXU_FIRST_LEDGER` |
| way | 十八择路 | 选择修行路线 | 否 | 可（当前存档） | `LINGXU_FIRST_WAY` |

### 2.2 境界（4）

| ID | 名称 | 触发条件 | 隐藏 | 是否可回填 | Steam API Name |
|---|---|---|---|---|---|
| zhuji | 筑基 | 境界到筑基（`realmIndex ≥ 1`） | 否 | 可（当前存档） | `LINGXU_REALM_FOUNDATION` |
| jindan | 金丹 | 境界到金丹（`≥ 2`） | 否 | 可（当前存档） | `LINGXU_REALM_GOLDEN` |
| yuanying | 元婴 | 境界到元婴（`≥ 3`） | 否 | 可（当前存档） | `LINGXU_REALM_NASCENT` |
| huashen | 化神 | 境界到化神（`≥ 4`） | 否 | 可（当前存档） | `LINGXU_REALM_SPIRIT` |

### 2.3 年月（6）

| ID | 名称 | 触发条件 | 隐藏 | 是否可回填 | Steam API Name |
|---|---|---|---|---|---|
| age20 | 弱冠 | 活到 20 岁 | 否 | 可（当前存档） | `LINGXU_AGE_20` |
| age30 | 而立 | 活到 30 岁 | 否 | 可（当前存档） | `LINGXU_AGE_30` |
| age40 | 不惑 | 活到 40 岁 | 否 | 可（当前存档） | `LINGXU_AGE_40` |
| age50 | 知天命 | 活到 50 岁 | 否 | 可（当前存档） | `LINGXU_AGE_50` |
| age60 | 花甲 | 活到 60 岁 | 否 | 可（当前存档） | `LINGXU_AGE_60` |
| age70 | 古稀 | 活到 70 岁 | 否 | 可（当前存档） | `LINGXU_AGE_70` |

### 2.4 收场（12，全部隐藏）

| ID | 名称 | 触发条件（结局 key） | 隐藏 | 是否可回填 | Steam API Name |
|---|---|---|---|---|---|
| end_stele | 碑 | `stele`：渡劫成功且账上干净 | 是 | 可（百册补种） | `LINGXU_END_STELE` |
| end_return | 还 | `return`：把道行还回井里 | 是 | 可（百册补种） | `LINGXU_END_RETURN` |
| end_push | 推 | `push`：让别人替你上台 | 是 | 可（百册补种） | `LINGXU_END_PUSH` |
| end_back | 回 | `back`：下山后又回来站住 | 是 | 可（百册补种） | `LINGXU_END_BACK` |
| end_nameless | 无名 | `nameless`：站住了但没有明确的路 | 是 | 可（百册补种） | `LINGXU_END_NAMELESS` |
| end_thunder | 雷 | `thunder`：天劫里没有站住 | 是 | 可（百册补种） | `LINGXU_END_THUNDER` |
| end_out | 出 | `out`：从门后走出去 | 是 | 可（百册补种） | `LINGXU_END_OUT` |
| end_bound | 账 | `bound`：站住了但账没清 | 是 | 可（百册补种） | `LINGXU_END_BOUND` |
| end_well | 井 | `well`：守井到最后一刻 | 是 | 可（百册补种） | `LINGXU_END_WELL` |
| end_lamp | 灯 | `lamp`：接下守台老人的火 | 是 | 可（百册补种） | `LINGXU_END_LAMP` |
| end_demon | 魔 | `demon`：用邪门的路站住 | 是 | 可（百册补种） | `LINGXU_END_DEMON` |
| end_heir | 传 | `heir`：寿终时有徒弟接着活 | 是 | 可（百册补种） | `LINGXU_END_HEIR` |

### 2.5 人间（8）

| ID | 名称 | 触发条件 | 隐藏 | 是否可回填 | Steam API Name |
|---|---|---|---|---|---|
| marry | 结为道侣 | 与一位同行者结契（`daoLv`） | 否 | 可（当前存档） | `LINGXU_BOND_MARRY` |
| disciple | 收徒 | 收一个徒弟（`disciple`） | 否 | 可（当前存档） | `LINGXU_BOND_DISCIPLE` |
| elder | 坐上长老位 | 成为宗门长老（`elder`） | 否 | 可（当前存档） | `LINGXU_BOND_ELDER` |
| mount | 收服坐骑 | 收服一只坐骑（`mount`） | 否 | 可（当前存档） | `LINGXU_BOND_MOUNT` |
| dungeon_clear | 剑狱走到底 | `dungeon.cleared` | 否 | 可（当前存档） | `LINGXU_DUNGEON_CLEAR` |
| dungeon_deep | 剑狱第八层 | `dungeon.deepest ≥ 8` | 否 | 可（当前存档） | `LINGXU_DUNGEON_DEEP` |
| jiazi | 甲子一问 | 参加过一次甲子问 | 否 | 可（当前存档） | `LINGXU_JIAZI` |
| dsl_five | 大比五连胜 | `dsl.best ≥ 5` | 否 | 可（当前存档） | `LINGXU_DSL_FIVE` |

### 2.6 跨世（5）

| ID | 名称 | 触发条件 | 隐藏 | 是否可回填 | Steam API Name |
|---|---|---|---|---|---|
| deaths3 | 三回死 | 累计寿终 3 次 | 否 | 否（百册无死因；自 K-26 起算） | `LINGXU_META_DEATHS3` |
| years200 | 两百载 | 累计活过 200 年 | 否 | 可（百册补种） | `LINGXU_META_YEARS200` |
| lives5 | 第五世 | 见过 5 个不同的 seed | 否 | 可（百册补种） | `LINGXU_META_LIVES5` |
| end_six | 六种收场 | 累计见过 6 种结局 | 否 | 可（百册补种） | `LINGXU_META_END6` |
| end_all | 十二种收场 | 累计见过 12 种结局 | 否 | 可（百册补种） | `LINGXU_META_END12` |

### 2.7 历练（17，G-10 新增）

| ID | 名称 | 触发条件 | 隐藏 | 是否可回填 | Steam API Name |
|---|---|---|---|---|---|
| duel_first | 初试斗法 | 在任意一场斗法里出过手（胜、负、退都算） | 否 | 可（当前存档） | `LINGXU_DUEL_FIRST` |
| duel_win | 剑下站住 | 赢下任意一场斗法 | 否 | 可（当前存档） | `LINGXU_DUEL_WIN` |
| duel_six | 六种对手 | 在斗法里遇到六位不同的对手 | 否 | 可（当前存档） | `LINGXU_DUEL_SIX` |
| duel_all | 十六对手 | 在斗法里遇到全部十六位对手 | 否 | 可（当前存档） | `LINGXU_DUEL_ALL` |
| alch_first | 新方一炉 | 在炼丹房按 G-03 方子成功炼成一炉 | 否 | 可（当前存档） | `LINGXU_ALCH_FIRST` |
| alch_fu | 落笔成符 | 在炼丹房制符页成功画成一张符 | 否 | 可（当前存档） | `LINGXU_ALCH_FU` |
| alch_eight | 八方在手 | 在炼丹房成功炼成八张不同的方子 | 否 | 可（当前存档） | `LINGXU_ALCH_EIGHT` |
| alch_all | 十六方全 | 在炼丹房成功炼成全部十六张方子 | 否 | 可（当前存档） | `LINGXU_ALCH_ALL` |
| sj_enter | 入后山 | 进一次后山秘境寻物试炼并出山结算 | 否 | 可（当前存档） | `LINGXU_SJ_ENTER` |
| sj_clear | 三信物齐 | 一趟后山寻物带出三件信物 | 否 | 可（当前存档） | `LINGXU_SJ_CLEAR` |
| sj_scene | 一景看全 | 把后山秘境任一景的四处观景点全部走全 | 否 | 可（当前存档） | `LINGXU_SJ_SCENE` |
| sj_view20 | 二十观景 | 收录后山秘境全部二十处观景点 | 否 | 可（当前存档） | `LINGXU_SJ_VIEW20` |
| sj_relic4 | 四路信物 | 收齐后山秘境四件信物 | 否 | 可（当前存档） | `LINGXU_SJ_RELIC4` |
| sj_demon | 心魔破 | 在后山心渊破一次心魔试炼 | 否 | 可（当前存档） | `LINGXU_SJ_DEMON` |
| sj_box | 后山宝匣 | 用三件信物换一次后山宝匣 | 否 | 可（当前存档） | `LINGXU_SJ_BOX` |
| codex_30 | 百册三十 | 百册旧册累计收录 30 项 | 否 | 可（百册当前计数） | `LINGXU_CODEX_30` |
| codex_play30 | 新册三十 | 百册新玩法单列累计收录 30 项 | 否 | 可（百册当前计数） | `LINGXU_CODEX_PLAY30` |

合计：8 + 4 + 6 + 12 + 8 + 5 + 17 = **60**。

## 3. Steamworks 接入（若上线；当前未实装）

> 现状：**没有 Steamworks 接入**。仓库无 Steam SDK 依赖、无 App ID、无成就上报调用；`setUnlockSink` 目前无外部 sink；Steam 侧成就与云存档均未上线。以下为若决定上架 Steam 时的建项规格，不承诺已接入。

### 3.1 后台建项

1. Steamworks App Admin → Stats & Achievements → Achievements：按 §2 建 **60 项**，API Name 必须与表一致（大小写敏感）；不得自行改名/shorten。
2. 每项标题用「名称」，描述用定义里的 `desc`；隐藏项（收场 12 条）勾 Hidden。
3. 图标：Steam 要求 64×64 PNG（未达成 / 达成两版）。另行保留 256×256 源图，命名 `ach_<id>_locked.png` / `ach_<id>_unlocked.png`。当前仓库未交正式图标（面板用单字印章占位，正式图标走 L-04 / 美术资产包），上线前需补齐并过 L-02 台账。
4. 发布前用 App Admin 的「Publish」把成就定义推到 Steam；核对 60 项数量、60 个 API Name 唯一、12 个 Hidden。
5. 不建 Steam Stats / 排行榜；成就是离散成就，不新增数值门禁。

### 3.2 客户端（Electron，K-30 待做）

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
- 本地 `lingxu.ach.v1` 仍是判定真值；Steam 侧只做补报，不回写主档。若要做「Steam 成就 ↔ 本地成就」双向校验，以 `lingxu.ach.v1` 的 `unlocked` 为准，Steam 侧只做补报，不回写主档。
- 不把 token / App ID 密钥写进仓库；App ID 走构建期注入。

### 3.3 与存档 / 云存档的关系

- 成就记录独立于 `lingxu.save.v1`；Steam 云同步只同步主档时，成就仍在本机 `lingxu.ach.v1`。
- 游戏内导出 `lingxu.save.bundle`（v2）会把 `lingxu.ach.v1` 作为 sidecar 一并导出/导入（与百册、遗泽、试炼印记一起；合并规则为并集/较大值，不覆盖本机已有解锁）。
- **云存档是否需要、现在怎样、上线前要不要做、做的话代价**：见 `docs/packaging/K-26-cloud-save.md`（一页说明）。结论摘要：现在**没有**云存档、没有后端/账号；上线前**不做自建云**；Steam Cloud 仅为候选，若做只做 Steam Auto-Cloud，代价集中在桌面壳存档落地与冲突处理。

## 4. 面板与提示

- 入口：HUD 右侧「更多 → 成就」；死亡页也可打开。
- 面板：7 组，进度条 + 每组 `已达成 / 总数`；未达成压暗，隐藏成就显示「？？？」。
- 提示：`toast('成就解锁 · 名1、名2…')`，超过 3 项显示「等 N 项」，不打断操作、不弹窗。
- 无障碍：沿用面板既有字号档（`--fs-k`）与减少动效规则；成就条宽度过渡在 `data-motion="reduce"` 下自动压到 1ms。

## 5. 自检与验收

| 检查 | 期望 | 本次结果 |
|---|---|---|
| `node` 导入 `src/achievements.js` 的 `ACHIEVEMENT_LIST` | 60 条 / 7 组；id 与 steam 均唯一 | 60 / 7；uniqueId=60，uniqueSteam=60（见 REPORT_W8-B6） |
| `node --check src/data_achievements.js src/achievements.js src/scenes.js` | 无输出 | 通过 |
| K-26 Node 专项（仓库外 `/tmp/k26-test.mjs`） | 定义/解锁/去重/结局/跨世/面板/键隔离 | 19 PASS / 0 FAIL |
| `node scripts/validate-content.mjs` | ERROR 0 · WARN 2 | 通过 |
| `node scripts/test-ledger.mjs` | 222 PASS / 0 FAIL | 通过 |
| `node scripts/sim-events.mjs 40` | 正常输出 | 通过 |
| 面板手工路径 | 更多 → 成就；隐藏项显示 ???；解锁后显名 | 见 REPORT_K-26 |

专项测试覆盖：
1. 43 条 K-26 定义 + 17 条 G-10 定义数量、id/steam/name 唯一、分组与字段完整、12 结局齐全；
2. 空档不解锁；测灵根只提示一次；年份/剑/丹/心事/账/路线/境界批量解锁；
3. 渡劫成功 → 碑；寿终有徒 → 传（含渡劫失败后寿终）；走出门 → 出；渡劫失败 → 雷；守井 → 井；普通寿终不误判结局但计死计年；死亡只计一次；
4. 百册补种旧结局/旧世/累计年数；12 结局 → 六种/十二种收场；
5. 面板进度、隐藏名、解锁显名；只写 `lingxu.ach.v1`，不碰主档；`announce` 截断。

## 6. 已知边界 / 待用户定

1. **「三回死」从 K-26 起算**：百册只记「这一世结算过」，没有死因；旧世的死亡次数无法准确回填。若要追溯，需要在百册加死因字段（会动 `codex.js` / 存档），不在本卡。
2. **结局达成与百册同源**：`thunder` 在渡劫失败时就记，即便玩家后来重试成功。这是现有 `codex.record` 的口径，K-26 跟随，未另立规则。
3. **图标是占位字形**：面板里用单字印章，正式成就图标与两态图未出，属于美术资产（L-04 / Steam 后台）；上线前补齐 60×2 张 64×64 图标（另留 256×256 源图）并过 L-02。
4. **面板不做筛选/搜索**：60 条按 7 组平铺，窄屏单列；若用户认为太长，可后续加「只看未达成」开关（只改 `panelHtml`）。
5. **成就数值回报**：本卡只做记录与展示，不给悟/道行/寿元等数值奖励；如果要做「成就点换东西」，属于玩法决定，待用户拍板。
6. **Steamworks / 云存档未上线**：当前仅本地；上线需用户完成 Steamworks 配置、AI 披露回执与平台条款（R-19-03/R-19-06）。

## 7. 回退

- 删 `src/achievements.js`、`src/data_achievements.js`；摘掉 `scenes.js` 的 import、`syncHud` 末尾三行、`openPanel` 的 `achievements` 注册与宽面板项、`#btn-achievements` 监听；删 `scenes.html` 的按钮与 `.ach-*` 样式；删本页与 `K-26-cloud-save.md`。
- `lingxu.ach.v1` 留在玩家本机也无害：没有代码读它，不会影响主档。
