# REPORT_INT21 · 灵墟集成分支 LX-INT21（终审两处修复合流 + 最终 1.0-rc 候选包）

- 日期：2026-12-18（Asia/Shanghai）
- 集成分支：`lingxu/integration`
- 基线（起点）：`61a9c1ffa4821ea27b9b81590af3413d3c7690d8`（`61a9c1f`，LX-INT20 远端 tip）
- 合入输入：`deliver/W6-18`、`deliver/W6-19`（均 `--no-ff`、非 force）
- 结论摘要：**两分支 tip 与任务记录逐一相符；两次合入均自动合并，Git 文本冲突 0**；全量门禁通过（`test-fates` **87/0**、`release:check` **37 PASS**），`metrics:gate` 如实 **22/25 FAIL**（3 项：322,508 字 / 纯读 59 分 / 280 世 11/12，未改阈值凑数）；已重打 `/workspace/lingxu-1.0.0-rc-playable.zip`（**20,684,506 B** / **152 文件** / sha256 `d6e42fbc6bdff855017e8198852ad92862e63e867568c6ef9700ef5e90b0ef5f`）。未推 `main`、未改版本号（仍为 `0.4.0`）、未 force。

---

## 1. 分支 tip 核对与合流提交

合并前用临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→PAT；仅进程环境变量，未写入 remote URL / 报告 / 日志；已清 `.git/config` 残留 `credential.helper`）执行 `git ls-remote` 核对，**两条交付分支与基线 tip 均与任务记录相符**：

| 顺序 | 分支 | 记录 tip | `git ls-remote` 实际 tip | 相符 | 合流提交 | 文本冲突 |
|---:|---|---|---|---|---|---|
| 1 | `deliver/W6-18` | `0d5d5e3` | `0d5d5e3f9567a81e443af7db868d32498272a145` | 是 | `0403155` | 0 |
| 2 | `deliver/W6-19` | `62ba984` | `62ba984a9e267578bcead1c7b9a497d5902f2b19` | 是 | `54f7651` | 0 |
| 基线 | `lingxu/integration` | `61a9c1f` | `61a9c1ffa4821ea27b9b81590af3413d3c7690d8` | 是 | — | — |

合并后（报告提交前）tip：`54f76519ae92a2888a6d544b31c2f33d4eef023c`。

### 1.1 冲突预期逐项核对

- **`scripts/release-check.mjs`**：仅 W6-18 新增 4 条 endings/pack 断言（+41 行）；集成基线该文件与 W6-18 父提交一致，无相邻分歧，自动合并 0 冲突。
- **`package.json`**：W6-18 / W6-19 均未修改；版本保持 `0.4.0`，无冲突。
- **`scripts/test-fates.mjs`**：仅 W6-19 修改 Ⅻ 节两段（+16/-1 行），自动合并 0 冲突。
- **W6-18 其余改动**：`scripts/publish.sh`（`endings` 白名单、11 个未授权音频排除、`RIGHTS-01` 运行时阻断与 8 张结局 CG 断言）、`scripts/pack.mjs`、`scripts/release-day-check.mjs`、`scripts/verify-rights-ledger.mjs`、`docs/handoff/REPORT_W6-18.md`，全部自动合入。
- **冲突标记扫描**：合并树源码/脚本/文档/JSON/HTML 无 `<<<<<<< / >>>>>>>` 冲突标记。

---

## 2. 全量门禁（合并树，原始日志 `/tmp/LX-INT21/gates/`）

| # | 门禁 | 退出码 | 结果摘要 |
|---:|---|---:|---|
| 1 | `node --check` 全量（`git ls-files '*.js' '*.mjs' '*.cjs'`） | 0 | `checked=751 ok=751 fail=0` |
| 2 | `validate-content` | 0 | `ERROR 0 · WARN 2` |
| 3 | `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1` |
| 4 | `test-endings` | 0 | `99 PASS / 0 FAIL` |
| 5 | `test-fates` | 0 | **`87 PASS / 0 FAIL`**（Ⅻ-2 首个差异 @7，命格验收通过） |
| 6 | `test-way-fallback` | 0 | `PASS 21 · FAIL 0` |
| 7 | `test-sw-nav` | 0 | `10 PASS / 0 FAIL`（308 重定向 23 次 · 视口 1440×900） |
| 8 | `test-probe-html` | 0 | `6 PASS / 0 FAIL` |
| 9 | `test-save` | 0 | `15 PASS / 0 FAIL` |
| 10 | `test-breaking` | 0 | `108 PASS / 0 FAIL`（尝试 231 / 成功 128 / 失败 103；终境 0/1/6/17/16；终年 197–441） |
| 11 | `test-goals` | 0 | `PASS 41 · FAIL 0` |
| 12 | `test-yujian` | 0 | `PASS 39 · FAIL 0` |
| 13 | `test-risk` | 0 | `97 PASS / 0 FAIL`（终年 95–138） |
| 14 | `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1` |
| 15 | `bash -n scripts/publish.sh` | 0 | 语法通过 |
| 16 | `verify-rights-ledger` | 0 | `pass:true`，matched 130，`forbidden_publish_audio.found=[]`、`ok:true` |
| 17 | `npm run build:all` | 0 | dist **151 文件 / 34,409,683 B**；`dist/assets/endings` **8 文件** |
| 18 | `release:check` | 0 | **37 PASS / 0 FAIL「全部通过」** |
| 19 | `perf-k14 --runs 7` | 0 | 见 §2.2 |
| 20 | `sim-pace --runs=40` | 0 | 见 §2.3 |
| 21 | `metrics:gate` | **1** | **FAIL（22/25）**，见 §2.1 |

### 2.1 `metrics:gate` 实测 22/25（如实记录，未改阈值）

```text
基线：lingxu/integration @ 54f76519ae92a2888a6d544b31c2f33d4eef023c · package 0.4.0
内容量：事件 687 · 心事 265 · 人物 44 · 开篇 42 · 回响链 46 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · data 中文 322508
节奏 40 世：中位 117 卡 · 纯读 59 分 · 含决策 74 分（实读 64/79）· 重复 0.26% · 空档年 0
结局 R-18-02：默认 40 世 11/12（披露）· 280 世 11/12（单 seed 最高单类 30%）
硬门槛：FAIL（22/25）
  FAIL content.data_cjk_chars：322508（目标 ==324488）
  FAIL pace.pure_minutes：59（目标 range60–90）
  FAIL r1802.multi_seed_280.kinds：11（目标 ==12）
```

运行 `metrics:gate` 生成的 `docs/handoff/metrics-0.4.0.{json,md}` 改动已还原，未提交；未修改 `scripts/metrics-content.mjs` 阈值，也未回改内容凑数。

### 2.2 `perf-k14 --runs 7`（exit 0）

| 目标 | 中位可交互(ms) | FCP(ms) | DCL(ms) | Load(ms) | 请求数 | 传输量(KB) | 失败 |
|---|---:|---:|---:|---:|---:|---:|---:|
| title | 88 | 196 | 74 | 137 | 7 | 1,819.5 | 7 |
| scenes | 161 | 124 | 133 | 155 | 8 | 2,975.8 | 7 |
| yujian | 1,374 | 80 | 10,336 | 10,336 | 3 | 717.0 | 0 |
| shijing | 1,292 | 128 | 4,971 | 4,972 | 4 | 3,793.4 | 0 |

title / scenes 的「失败 7」为 7 轮各 1 次轻量镜像缺素材 404（`/assets/video/intro-a-poster.jpg`、`/assets/hero/hero_face.png`），与 INT18/INT19/INT20 已知口径一致。

### 2.3 `sim-pace --runs=40`（exit 0）

```text
每世事件卡：中位 117 · p10 110 · p90 121 · min 103 · max 126 · mean 117
去重：40 世共抽 4681 张，重复 12 张（0.26% / 去重率 99.74%）· 余拍重复 0 张
空档年合计：0（40 世）
时长（450 字/分）：纯阅读中位 59 分钟（p10 53 / p90 68.4）· 含决策转场中位 74 分钟（p10 67.6 / p90 84.3）
字数（实读口径）：中位 28611 字 → 纯阅读 64 分钟 · 含决策 79 分钟
```

---

## 3. 可玩包 `lingxu-1.0.0-rc-playable.zip`

- 路径：`/workspace/lingxu-1.0.0-rc-playable.zip`
- 字节数：**20,684,506 B**（19.73 MiB）
- 文件数：**152 个文件**（151 个 `dist/` 运行文件 + `START.md`；`unzip -Z1` 条目 166，含目录条目）
- SHA256：`d6e42fbc6bdff855017e8198852ad92862e63e867568c6ef9700ef5e90b0ef5f`
- 结构：顶层 `lingxu-1.0.0-rc-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`、source map、锁文件、token/keystore。
- 校验：`unzip -tq` → `No errors detected`；解压后 `dist/` 与工作区 `dist/` `diff -rq` 0 差异（151 文件逐字节一致）。
- `START.md` 已按 LX-INT21 / `0.4.0`（1.0-rc 候选）口径写明启动、存档、W6-18/W6-19 合入清单与 `metrics:gate` 22/25 已知说明。

---

## 4. `git ls-remote` 证明（合并前）

```text
0d5d5e3f9567a81e443af7db868d32498272a145	refs/heads/deliver/W6-18
62ba984a9e267578bcead1c7b9a497d5902f2b19	refs/heads/deliver/W6-19
61a9c1ffa4821ea27b9b81590af3413d3c7690d8	refs/heads/lingxu/integration
```

## 5. 推送状态

**push 成功**（非 force、未推 `main`、未改版本号；token 仅通过临时 `GIT_ASKPASS` 进程环境提供，未落盘、未写入 remote URL / commit message / 报告 / 日志）。执行：

```text
git push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration
To https://github.com/Hangee-AI/xiuxian-assist.git
   61a9c1f..76463e9  lingxu/integration -> lingxu/integration
```

推送后 `git ls-remote` 实测输出：

```text
0d5d5e3f9567a81e443af7db868d32498272a145	refs/heads/deliver/W6-18
62ba984a9e267578bcead1c7b9a497d5902f2b19	refs/heads/deliver/W6-19
76463e9fba8f6115eae0c04b7697454f869f9fb5	refs/heads/lingxu/integration
df151f0733ffdf13dd9b0cf81448916da5b4fdef	refs/heads/main
```

> 说明：上表为报告提交 `76463e9` 推送后的实测输出；本节回填会形成紧随其后的提交并推送到同一分支，最终 HEAD 以再次执行 `git ls-remote` 为准。未遇 403，未生成 bundle。

---

## 6. 待 lead 定 / 未做

1. `metrics:gate` 22/25 FAIL（§2.1）保持如实披露，未改阈值或内容凑数，待 lead 定口径。
2. 未推 `main`，未改版本号，未 force，未运行 `publish.sh` 发布线上。
3. 轻量镜像缺素材导致的已知 404（`intro-a-poster.jpg`、`hero_face.png`）未处理。
