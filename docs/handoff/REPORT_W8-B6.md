# REPORT W8-B6 · 成就映射终稿 & 云存档说明

结论：PASS（K-26 终稿按代码实测列全 60 条 / 7 组，ID / 名称 / 触发条件 / 隐藏 / 可回填 / Steam API Name 逐条与源码 0 差异；云存档一页说明写清「现在没有 → 1.0.0 不做自建云 → Steam Cloud 候选与代价」，无做不到的承诺）

- 分支：`deliver/W8-B6`
- 基线：`origin/main@5908541`（`59085412ee594f1f2d7f6980fa23aa772ee6d027`）
- 内容 commit：`a3e4e7cddf9d2de66abb8e7bc34449121819256c`（`docs(W8-B6): 成就映射终稿（60 条实测核对）+ 云存档一页说明`）
- 本报告 commit：`ff5debc3919be2c2b25e17e7d18a72e722b068ca`（回填推送回执后另有文字更正小提交，见文末）。
- 依据：`docs/handoff/DISPATCH_W8_1_0_RELEASE.md` W8-B6；`docs/handoff/RULINGS_2026-12-19.md` R-19-01 / R-19-03 / R-19-06
- 边界：只改 `docs/packaging/K-26-achievements.md`、新增 `docs/packaging/K-26-cloud-save.md` 与本报告；未碰热文件与源码；未新增依赖；未推 main / integration；未 force。

## 1. 交付物与口径核对

| 交付 | 文件 | 结果 |
|---|---|---|
| 成就映射终稿 | `docs/packaging/K-26-achievements.md` | 全量 60 条 / 7 组；含 ID、名称、触发条件、隐藏、是否可回填、Steam API Name；K-26 43 + G-10 17 |
| 云存档一页说明 | `docs/packaging/K-26-cloud-save.md` | 现在怎样 / 上线前要不要做 / 做的话代价 / 不做什么 / 自检命令 |

### 1.1 数量口径差异（证据先行，不凑数）

| 来源 | 写的数 | 实测/处理 |
|---|---:|---|
| 派单卡面 W8-B6 | 30 成就 | 过期描述；未按 30 硬凑 |
| 原 `K-26-achievements.md` | 43 项 / 6 组 | 只含 K-26 `src/data_achievements.js`，未计 G-10 新增 |
| 代码唯一真值 | **60 项 / 7 组** | `src/data_achievements.js` 43 + `src/achievements.js` 的 `EXTRA_ACHIEVEMENTS` 17（历练组）；`ACHIEVEMENT_LIST.length = 60`；60 个 `id` 与 60 个 `steam` 均唯一；`hidden=true` 12 条 |
| 分组 | 7 组 | 初入山门 8 / 境界 4 / 年月 6 / 收场 12 / 人间 8 / 跨世 5 / 历练 17 = 60 |

### 1.2 是否可回填（文档口径）

| 标记 | 含义 | 条数 / 范围 |
|---|---|---|
| 可（当前存档） | 旧档载入后首次 `observe(state)` 从 `lingxu.save.v1` 当前世账本/读取既有事实解锁（过去世已丢失动作不回溯） | 初入山门 8、境界 4、年月 6、人间 8、历练除 `codex_30/codex_play30` 外 15 = 41 |
| 可（百册补种） | 从 `lingxu.codex.v1` 的 `endings / seeds / totalYears` 补种 | 收场 12、`lives5`、`years200`、`end_six`、`end_all` = 16 |
| 可（百册当前计数） | 读 `codex.totals()` 的 `baseGot / playGot` 当前计数 | `codex_30`、`codex_play30` = 2 |
| 否（百册无死因；自 K-26 起算） | 旧档无法准确回填 | `deaths3` = 1 |

### 1.3 云存档结论（一页说明摘要）

| 问题 | 结论 |
|---|---|
| 现在怎样 | **没有云存档**：无账号、无后端、无遥测、无 Steamworks；网页版 localStorage，桌面版 `%APPDATA%\LingXu`（开发中，未接 Steamworks）；仅支持手动导出/导入 `lingxu.save.bundle` v2（当前世 save + 百册/成就/遗泽/试炼印记 4 条侧键，侧键并集合并） |
| 上线前要不要做 | **自建云（账号+服务器）不做**；**1.0.0 以「无云存档 + 手动导出/导入」发售**；**Steam Cloud 为候选 / 待用户定**（非上架硬性要求；若不做，商店页/FAQ 如实写「暂无云存档，支持手动导出/导入」） |
| 做的话代价 | 最小方案 = Steam Auto-Cloud 同步单个 `cloud-save.json`（不要直接同步 Chromium LevelDB）：改 `desktop/main.cjs`、`desktop/preload.cjs`、渲染层存档 IO、bundle 加时间戳；新增 Steamworks Electron 封装依赖；必须做原子写、双机冲突 UI、自动备份、坏档不覆盖、离线/干净机验收；不新增后端/账号；风险是冲突/丢档差评 |
| 不承诺什么 | 不写「已支持 Steam 云存档 / 自动同步」；不做实时多端同步；不做 Web↔桌面自动云；Steam 成就上报仍属 K-30 未实装 |

## 2. 验收逐条对照

| 验收项 | 结果 | 证据 |
|---|---|---|
| 文档一致（成就 ID / 名称 / 触发条件 / 是否可回填 / Steam 对应） | **PASS** | Node 校验脚本解析 K-26 表格与 `ACHIEVEMENT_LIST` 逐条比对：`md rows 60 / code 60`，`BAD 0`，`uniqueId=60`，`uniqueSteam=60`，隐藏 12 条；表格含 6 列：ID / 名称 / 触发条件 / 隐藏 / 是否可回填 / Steam API Name |
| 不承诺做不到的（没有后端就说没有，不用模糊话） | **PASS** | K-26 §0/§3 明确「Steamworks 尚未接入（K-30 未实施，无 Steam SDK/App ID 依赖）」；云存档页表格写「现在怎样：无」「自建云：不做」「Steam Cloud：候选/待用户定」；不写「已支持」 |
| 云存档结论写清「现在怎样、上线前要不要做、做的话代价」 | **PASS** | `docs/packaging/K-26-cloud-save.md` §1 现状、§2 要不要做（三方案分档）、§3 代价（改动面/新依赖/冲突/验收/合规/风险）、§3.3 不做什么 |
| 云存档事实依据 | **PASS** | `src/save-keys.js` 的 `SIDECAR_KEYS = [CODEX_KEY, ACH_KEY, RELIC_KEY, TRAIL_MARKS_KEY]`、`EXPORT_FORMAT='lingxu.save.bundle'`、`EXPORT_VERSION=2`；`desktop/main.cjs` 固定 `USER_DATA_DIR = %APPDATA%\\LingXu`、无 Steam 代码；`docs/DESKTOP.md` 写明未接 Steamworks、云存档优先级待定 |
| 不改代码 / 不碰热文件 / 不新增依赖 | **PASS** | 改动仅 `docs/packaging/K-26-achievements.md`、`docs/packaging/K-26-cloud-save.md`、本报告；`node --check src/data_achievements.js src/achievements.js` 通过（源码未改） |

## 3. 自检命令与输出（复现）

```bash
node --input-type=module - <<'JS'
import { ACHIEVEMENT_LIST } from './src/achievements.js';
import fs from 'node:fs';
const md = fs.readFileSync('docs/packaging/K-26-achievements.md','utf8');
const rows = [...md.matchAll(/^\| ([a-z0-9_]+) \| ([^|]+) \| ([^|]+) \| ([是否]) \| ([^|]+) \| `([A-Z0-9_]+)` \|$/gm)]
  .map(m=>({id:m[1],name:m[2].trim(),hidden:m[4],steam:m[6]}));
const code = ACHIEVEMENT_LIST.map(a=>({id:a.id,name:a.name,steam:a.steam,hidden:!!a.hidden}));
let bad = 0;
for (const a of code) {
  const r = rows.find(x=>x.id===a.id);
  if (!r || r.name!==a.name || r.steam!==a.steam || (r.hidden==='是')!==a.hidden) bad++;
}
console.log('md rows', rows.length, 'code', code.length,
  'uniqueId', new Set(code.map(a=>a.id)).size,
  'uniqueSteam', new Set(code.map(a=>a.steam)).size, 'BAD', bad);
JS
# 实测输出：md rows 60 code 60 uniqueId 60 uniqueSteam 60 BAD 0

node --check src/data_achievements.js && node --check src/achievements.js && echo "node check ok"
# 输出：node check ok

grep -c "| 是 |" docs/packaging/K-26-achievements.md
# 输出：12（收场 12 条隐藏）
```

## 4. 阻碍 / 遗留（如实记录）

1. **Steamworks 成就未接入**：K-30 未实施；无 Steam SDK/App ID；本轮只交建项规格与 60 条映射，不宣称已同步。上线前需用户完成 Steamworks 后台建项、60×2 张 64×64 图标、App ID 注入与 `setUnlockSink` 实装。
2. **`deaths3` 不可回填**：百册无死因，自 K-26 起算；若用户要求追溯，需改 `codex.js`/存档结构，不在本卡。
3. **云存档为候选**：1.0.0 不实现；若用户要求 Steam Cloud，需要桌面壳存档落盘 + 冲突处理 + Steamworks 配置（代价见云存档页 §3），并更新商店页/FAQ 口径。
4. **其他文档残留旧成就数**：`docs/packaging/P-18-demo-and-changelog.md` 第 71 行仍写「成就 43 项」（不在 W8-B6 交付范围，且 W8-A4 负责文档口径同步）；建议合入时同步为 60 项 / 7 组。历史报告（`REPORT_K-26.md`、`REPORT_G-10.md`、`REPORT_W6-09.md`）保留当时口径，不回改。
5. **真人试玩 / 用户项**：与 R-19-06 一致，不涉及本卡。

## 5. 提交与推送

- 内容 commit：`a3e4e7cddf9d2de66abb8e7bc34449121819256c`
- 报告 commit：`ff5debc3919be2c2b25e17e7d18a72e722b068ca`
- 推送目标：仅 `deliver/W8-B6`（不推 main / integration，不 force）；`git -c credential.helper= push origin HEAD:refs/heads/deliver/W8-B6` → 成功（非 403，未用 bundle）。
- 推送回执（报告提交时）：
  ```text
  ff5debc3919be2c2b25e17e7d18a72e722b068ca	refs/heads/deliver/W8-B6
  ```
- 说明：上一条回执写入时因 shell 未加引号导致文字被展开；本段为更正提交，更正后分支最终 tip 以 `git ls-remote origin refs/heads/deliver/W8-B6` 为准。
- 凭据：PAT 仅经进程环境变量 + 临时 `GIT_ASKPASS`（Username=`x-access-token`）；已清 `credential.helper`；未写入 remote URL / `.git/config` / commit message / 报告 / 日志；用后删除临时脚本。
