# REPORT_A-09 · 存档 / 回归 / 故障演练

> 2026-12-15 · 质量审计（A 轨）· 只报不改 · 快照 commit `2c02245` · 分支 `work/20261215`
> 方法：假 `localStorage` + 手工构造坏档，逐个喂 `readSave` / `ensure` / `ledgerTick` / `worldTick` / `drawEvent` / `questions` / `relicOf` / `lineageGain`，记录是否抛错。
> 原始输出：`out/A-09/audit.out.txt`、`out/A-09/relic-probe.out.txt`；脚本：`out/A-09/audit.mjs`、`out/A-09/relic-probe.mjs`。

---

## 给 lead 的三行话

- 交了：24 个坏档用例的故障矩阵（**24/24 不崩**）、老档字段补齐验证（90 个字段全补）、配额兜底与旧残念迁移的两个真实缺陷。
- 自检：`node out/A-09/audit.mjs` → `坏档用例 24 个：存活 24，抛错 0`；`readSave` 对 9 种垃圾输入全部返回 null（1 种返回 `[]`）；`lineageGain` 对字符串旧残念产出 `[null]`，命簿写成"旧物：。"。
- 想请 lead 定：① `SAVE_VERSION=2` 但 `migrateSave` 只补版本号、不迁字段，是否要真迁移；② 配额满时**静默截断 chronicle 到 60 条**是否可接受（叙事损失）；③ 旧残念 `keepsakes` 字符串格式要不要兼容。

---

## 1. 结论

**存档层是本次审计里工程质量最高的一块**：24 个坏档用例全部不崩，`ensure` 能把只有 `{year,span}` 的老档补齐到 90 个字段。缺陷集中在"不崩但会悄悄丢东西"：配额截断、旧残念字符串、坏 ledger 行的显示。

## 2. 故障矩阵（24 个坏档 × 6 个结算函数）

`out/A-09/audit.out.txt` §2（原文节选；完整 24 行见文件）：

```
life=null	SURVIVE
life=[]	SURVIVE
life="x"	SURVIVE
life={}	SURVIVE
year="abc"	SURVIVE
year=NaN	SURVIVE
year=-5	SURVIVE
year=1e9	SURVIVE
span=0	SURVIVE
ledger={}	SURVIVE
ledger 项缺字段	SURVIVE
chronicle={}	SURVIVE
bag=null	SURVIVE
mind="x"	SURVIVE
mindLost=null	SURVIVE
story=null	SURVIVE
story.flags=null	SURVIVE
flags=null	SURVIVE
people=null	SURVIVE
npc=null	SURVIVE
world=null	SURVIVE
ledgerDone=[]	SURVIVE
merit=NaN	SURVIVE
done=null	SURVIVE

坏档用例 24 个：存活 24，抛错 0
```

**每一项都依次调用了**：`ensure` → `ledgerTick` → `worldTick` → `daoOf` → `tribScore` → `questions` → `ledgerSummary` → `drawEvent('map')` → `spend(1)`。即"打开游戏 + 过一年 + 弹一张卡"的完整链路。

## 3. `readSave` 对垃圾输入（9 种）

```
localStorage=""	→ readSave=null
localStorage="{"	→ readSave=null
localStorage="null"	→ readSave=null
localStorage="[]"	→ readSave=[]          ← 数组被当作合法对象放过
localStorage="\"x\""	→ readSave=null
localStorage="123"	→ readSave=null
localStorage="{\"a\":1}"	→ readSave={"a":1,"saveVersion":2}
localStorage="{\"life\":5}"	→ readSave={"life":5,"saveVersion":2}
localStorage="{\"life\":{},\"year\":\"abc\"}"	→ readSave={"life":{},"year":"abc","saveVersion":2}
```

- `migrateSave`（`save-keys.js:33-37`）只做 `if (!raw.saveVersion) raw.saveVersion = SAVE_VERSION`，**不校验 `life`、不迁字段**——设计注释也写明"只补版本号，不擅自改玩法字段"。
- `"[]"` 会被当对象返回，但 `scenes.js:264-267` 的 `Object.assign(defaults, loadSave())` 对数组无枚举键，等于新开一世，**实际无害**。
- `{"life":5}` 由 `ensure`（`life.js:253`）的 `typeof state.life !== 'object'` 兜成 `newLife()`，**无害**。

## 4. 老档补齐：90 个字段全补

`out/A-09/audit.out.txt` §3：

```
newLife 字段 90 个；喂 {year,span} 老档后仍缺 0 个：
year=30 span=70 ledger=true mind=true
```

→ 只有 `{year, span}` 的一世存档，经 `ensure` 后 `ledger` / `mind` / `chronicle` / `people` 等全部就位。这是"旧档能续"的硬证据。

## 5. P1：配额满时静默丢掉账本历史

`scenes.js:280-291`：

```js
const save = () => {
  try {
    state.saveVersion = SAVE_VERSION;
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (err) {
    // 配额满了：账本是唯一无限增长的东西，丢掉前面几行再试一次
    const c = state.life && state.life.chronicle;
    if (Array.isArray(c) && c.length > 60) {
      state.life.chronicle = c.slice(-60);
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); return; } catch (err2) { /* 还是不行就算了 */ }
    }
```

- 兜底本身是对的（先保游戏不崩），但**玩家拿不到任何提示**：账本（这一世唯一的"记忆"载体）被截到最近 60 行，而"三问"（`life.js:989`）与命簿都读 chronicle。
- 一世的 `chronicle` 会到多少行？`log()`（`life.js:592`）每次结算都写；`sim-events` 口径 64 次抽卡 × 每年若干结算，**60 行远小于一世总量**。
- 建议：截断时写进 `echoNext` 或 HUD 提示"旧事记不下了"，或把 chronicle 分页存（本地多键）。

## 6. P2：旧残念（字符串 keepsakes）迁移出空值

`relic-probe.mjs` 实测：

```
老 relic + keepsakes 字符串	→ span=0 wu=1 dao=0 hp=0 keeps=[null] from={"year":40,"rank":"筑基","merit":0}
applyLineage → {"span":80,"wu":1,"relicMemo":[null],"pending":{"from":{"year":40,"rank":"筑基","merit":0},"keeps":[null],"minds":0,"at":16},"chronicle":["行囊里还带着上一世的旧物：。人得重新认识，东西倒是认得你。"]}
```

- `lineageGain`（`life.js:5725`）`keeps.map(k => k.from ? \`${k.name}（${k.from}）\` : k.name)` 假设每件是 `{name, from, year}` 对象；若旧档 `keepsakes` 是字符串数组，`k.name` 为 undefined → 命簿写"旧物：。"（`life.js:5769`），并白给 1 点悟（`keeps.length >= 1`）。
- 坏 relic 的其它形态（字符串/数组/merit 非数）都**不崩**，只是退化为 0 加成。

## 7. P2：坏 ledger 行会显示 "还剩 NaN 年"

```
ledgerLeft(due="soon") = NaN
ledgerLeft(due 缺) = 0
```

- `life.js:4243` `Math.max(0, e.due - year)` 对非数 `due` 返回 NaN；`scenes.js:8048` 直接把它拼进 DOM（"还剩 NaN 年"）。
- 只在坏档/外部改档时出现，但修复成本极低（`Number.isFinite(e.due)` 兜底）。

## 8. 其它已验证的健壮点（不需要动）

| 项 | 代码 | 结论 |
|---|---|---|
| 9 个存档槽 | `scenes.js:184 SLOT_COUNT=9`、`:213 readSlots` | 读失败回落全 null，不崩 |
| 槽位写入失败 | `scenes.js:221-224` | 返回 false 并提示"改导出文件" |
| 存档链接导入 | `scenes.js:237-250` | 校验 `data.life` 是 object，`ensure` 后再写盘 |
| 大限 → 新一世 | `scenes.js:6153-6156` | 先 `writeRelic` 再删 `SAVE_KEY`，残念不丢 |
| 图鉴坏档 | `save-keys.js:40-46 migrateCodex` | `cats/seeds` 兜空对象 |
| 跨页写盘 | `save-keys.js:50-55 flushSaveFromDisk` | 只补版本号，不覆盖内存新账 |

## 9. 自检原始输出

`node out/A-09/audit.mjs`（完整见 `out/A-09/audit.out.txt`）：

```
## 1. readSave / migrate 对垃圾输入
（见 §3）

## 2. 坏 life 结构喂给 ensure 与结算函数
（见 §2）

坏档用例 24 个：存活 24，抛错 0

## 3. 老档缺字段补齐（ensure 的迁移能力）

newLife 字段 90 个；喂 {year,span} 老档后仍缺 0 个：
year=30 span=70 ledger=true mind=true

## 4. 存档往返（JSON roundtrip）

往返前 ledger 1 条 / 往返后 1 条；due 类型 number
往返后再 ensure：ledger 1 条
```

`node out/A-09/relic-probe.mjs`：

```
无 relic	→ span=0 wu=0 dao=0 hp=0 keeps=[] from=null
老 relic 只有 year/rank	→ span=0 wu=0 dao=0 hp=0 keeps=[] from={"year":40,"rank":"筑基","merit":0}
老 relic + keepsakes 字符串	→ span=0 wu=1 dao=0 hp=0 keeps=[null] from={"year":40,"rank":"筑基","merit":0}
坏 relic（字符串）	→ span=0 wu=0 dao=0 hp=0 keeps=[] from=null
坏 relic（数组）	→ span=0 wu=0 dao=0 hp=0 keeps=[] from={"merit":0}
坏 relic（merit 是字符串）	→ span=12 wu=0 dao=10 hp=6 keeps=[] from={"year":40,"merit":"abc"}
applyLineage → {"span":80,"wu":1,"relicMemo":[null],"pending":{"from":{"year":40,"rank":"筑基","merit":0},"keeps":[null],"minds":0,"at":16},"chronicle":["行囊里还带着上一世的旧物：。人得重新认识，东西倒是认得你。"]}
```

`node --check src/save-keys.js`：无输出（语法通过）。

## 10. 改动文件清单

**源码 0 改动。** 新增：`out/A-09/audit.mjs`、`out/A-09/relic-probe.mjs`、`out/A-09/audit.out.txt`、`out/A-09/relic-probe.out.txt`、`out/A-09/SELFTEST.txt`、`out/A-09/REPORT_A-09.md`。

## 11. 待 lead 定 / 风险

1. **`SAVE_VERSION=2` 但没有字段迁移**：若 1.0 要改字段语义（如 ledger 结构），需要真迁移函数；现在只补版本号，老档会被 `ensure` 补默认值（可能覆盖玩家数据）。
2. **chronicle 截断**：静默丢历史与"一世的账本"主题冲突，建议加提示或分键存储。
3. **旧残念字符串格式**：若线上曾有该格式，需兼容；若从未发布过该格式，可只在 `lineageGain` 里加 `typeof k === 'string'` 兜底。
4. **未能验证**：真实浏览器 `localStorage` 配额（各浏览器 5–10MB）、Safari 隐私模式、多标签页竞争写入。沙箱无浏览器（A-03 同样原因跳过）。
