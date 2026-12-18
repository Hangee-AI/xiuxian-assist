# REPORT_INT22 · 灵墟集成分支 LX-INT22（并入 W6-21 收口，出最终 1.0-rc 包）

- 日期：2026-12-18（Asia/Shanghai）
- 集成分支：`lingxu/integration`
- 基线（起点）：`f6a0c2d799f2ca18365b302ac5e829240eca670e`（`f6a0c2d`，LX-INT21 远端 tip）
- 合入输入：`deliver/W6-21` @ `aa56f080c8ae3ddd375e9ab4a7369fbc2654ea5e`
- 合并提交（代码）：`7563e87f10ba1750e7c3295411ac8f4defbb9a89`（`--no-ff`，非 force）
- 结论摘要：**合并前核 tip 与任务记录逐一相符；W6-21 为基线直接后继，`--no-ff` 合入自动完成，Git 文本冲突 0**（`scripts/release-check.mjs` 中 W6-18 与 W6-21 断言相邻，逐段核对两侧均完整保留）；全量门禁通过（`release:check` **38 PASS / 0 FAIL**、`test-first-hour` **88/0/1**、`test-endings` **99/0**、`test-fates` **87/0**、`test-breaking` **108/0**）；`metrics:gate` 如实 **22/25 FAIL**（3 项：322,508 字 / 纯读 59 分 / 280 世 11/12，未改阈值）；干净目录 `publish.sh` 演练 **exit 0**（`endings` 8 个、11 个禁止音频全 ABSENT、`intro-amb`/`chest_open` PRESENT）；已重打 `/workspace/lingxu-1.0.0-rc-playable.zip`（**20,686,955 B** / **152 文件** / sha256 `78678b51855dc016f16d08f2e2bc2475dcbf1e4a93574ef91f6e96f99e8d1ee7`），`unzip -t` 无错且解压 `dist/` 与工作区 `dist/` 逐字节一致。未推 `main`、未改版本号（仍为 `0.4.0`）、未 force。

---

## 1. 合并前 tip 核对与合流

使用临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→PAT；仅进程环境变量，未写入 remote URL / 报告 / 日志；合并前已清 `.git/config` 残留 `credential.helper`，实测不存在）执行 `git ls-remote`：

```text
0d5d5e3f9567a81e443af7db868d32498272a145	refs/heads/deliver/W6-18
aa56f080c8ae3ddd375e9ab4a7369fbc2654ea5e	refs/heads/deliver/W6-21
f6a0c2d799f2ca18365b302ac5e829240eca670e	refs/heads/lingxu/integration
```

| 项 | 记录 tip | `ls-remote` 实际 tip | 相符 |
|---|---|---|---|
| 基线 `lingxu/integration` | `f6a0c2d` | `f6a0c2d799f2ca18365b302ac5e829240eca670e` | 是 |
| `deliver/W6-21` | `aa56f08` | `aa56f080c8ae3ddd375e9ab4a7369fbc2654ea5e` | 是 |

- `aa56f08` 的父提交即 `f6a0c2d`（`git merge-base` = 基线，`rev-list --left-right --count` = `0 1`）。按集成惯例使用 `--no-ff` 生成合并提交 `7563e87`；**实际 Git 文本冲突 0**（预期冲突的文件区域因 W6-21 已基于含 W6-18 断言的基线，无需人工解冲突）。
- 预期冲突点逐段核对 `scripts/release-check.mjs`：
  - W6-18 段：8 张结局 CG 断言、`publish.sh` dist-share/发布树白名单含 `endings`、`pack.mjs` 打包目录含 `endings` 均保留；
  - W6-21 段：新增 `pack.mjs 与 publish.sh 禁止音频清单一致（11 个）` 断言保留，位于 `pack endings` 断言之后、玩法逻辑检查之前；
  - 合并后 `release:check` 实测 **38 PASS / 0 FAIL**，含新增断言 `11 个路径一致`。
- 其余合入内容完整：`docs/handoff/REPORT_W6-21.md`、`scripts/publish.sh`（`mkdir -p "$ROOT/dist-share"` 与 `dist-share/assets/scenes`）、`scripts/pack.mjs`（11 路径 `FORBIDDEN_AUDIO` 双重过滤）。未改版本号（`package.json` 仍 `0.4.0`）。

---

## 2. 全量门禁（合并树 `7563e87`，原始日志 `/tmp/LX-INT22/gates/`）

环境：Linux / Node v22.23.4 / npm 10.9.9；`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` exit 0（423 packages）。

| # | 门禁 | 退出码 | 结果摘要 |
|---:|---|---:|---|
| 1 | `node --check` 全量（`git ls-files '*.js' '*.mjs' '*.cjs'`） | 0 | `checked=751 fail=0` |
| 2 | `validate-content` | 0 | `ERROR 0 · WARN 2` / 内容校验通过 |
| 3 | `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（既有 Ⅲ-7） |
| 4 | `test-endings` | 0 | `99 PASS / 0 FAIL` |
| 5 | `test-fates` | 0 | `87 PASS / 0 FAIL`，命格验收通过 |
| 6 | `test-way-fallback` | 0 | `PASS 21 · FAIL 0` |
| 7 | `test-sw-nav` | 0 | `10 PASS / 0 FAIL`（308 重定向 23 次 · 视口 1440×900） |
| 8 | `test-probe-html` | 0 | `6 PASS / 0 FAIL` |
| 9 | `test-save` | 0 | `15 PASS / 0 FAIL` |
| 10 | `test-breaking` | 0 | `108 PASS / 0 FAIL`（尝试 231 / 成功 128 / 失败 103；终境 0/1/6/17/16；终年 197–441） |
| 11 | `test-goals` | 0 | `PASS 41 · FAIL 0` |
| 12 | `test-yujian` | 0 | `PASS 39 · FAIL 0` |
| 13 | `test-risk` | 0 | `97 PASS / 0 FAIL`（终年 95–138） |
| 14 | `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）` |
| 15 | `bash -n scripts/publish.sh` | 0 | 语法通过 |
| 16 | `verify-rights-ledger` | 0 | `pass:true`，`matched 130/130`（100.00%），`forbidden_publish_audio.found=[]`、`ok:true` |
| 17 | `npm run build:all` | 0 | dist **151 文件 / 34,409,683 B**；`dist/assets/endings` **8 文件** |
| 18 | `release:check` | 0 | **38 PASS / 0 FAIL「全部通过」** |
| 19 | `perf-k14 --runs 7` | 0 | 见 §2.1 |
| 20 | `sim-pace --runs=40` | 0 | 见 §2.2 |
| 21 | `metrics:gate` | **1** | **FAIL（22/25）**，见 §2.3 |

### 2.1 `perf-k14 --runs 7`（exit 0）

| 目标 | 中位可交互(ms) | FCP(ms) | DCL(ms) | Load(ms) | 请求数 | 传输量(KB) | 失败 |
|---|---:|---:|---:|---:|---:|---:|---:|
| title | 59 | 0 | 45 | 129 | 6 | 1,777.9 | 7 |
| scenes | 163 | 136 | 138 | 158 | 8 | 2,975.8 | 7 |
| yujian | 1,550 | 92 | 12,484 | 12,484 | 3 | 717.0 | 0 |
| shijing | 1,449 | 128 | 5,888 | 5,889 | 4 | 3,793.4 | 0 |

`title` / `scenes` 的「失败 7」为 7 轮各 1 次轻量镜像缺素材 404（`/assets/video/intro-a-poster.jpg`、`/assets/hero/hero_face.png`），与 INT18–INT21 已知口径一致。

### 2.2 `sim-pace --runs=40`（exit 0）

```text
每世事件卡：中位 117 · p10 110 · p90 121 · min 103 · max 126 · mean 117
  其中主拍中位 59 · 余拍中位 58
去重：每世唯一中位 117 · 40 世共抽 4681 张，重复 12 张（重复卡占比 0.26% / 去重率 99.74%）· 余拍重复 0 张
空档年合计：0（40 世）
时长（450 字/分）：纯阅读中位 59 分钟（p10 53 / p90 68.4）· 含决策转场(+8s/卡)中位 74 分钟（p10 67.6 / p90 84.3）
字数（实读口径，函数正文代入）：中位 28611 字 → 纯阅读 64 分钟 · 含决策 79 分钟
```

与 LX-INT21 完全一致（内容池未变）。

### 2.3 `metrics:gate` 实测 22/25（如实 FAIL，未改阈值）

```text
基线：lingxu/integration @ 7563e87f10ba1750e7c3295411ac8f4defbb9a89 · package 0.4.0
内容量：事件 687 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 42 · 回响链 46 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · data 中文 322508
节奏 40 世：中位 117 卡 · 纯读 59 分 · 含决策 74 分（实读 64/79）· 重复 0.26% · 空档年 0
结局 R-18-02：默认 40 世 11/12（披露）· 280 世 11/12（单 seed 最高单类 30%）
硬门槛：FAIL（22/25）
  FAIL content.data_cjk_chars：322508（目标 ==324488）
  FAIL pace.pure_minutes：59（目标 range60–90）
  FAIL r1802.multi_seed_280.kinds：11（目标 ==12）
```

运行 `metrics:gate` 生成的 `docs/handoff/metrics-0.4.0.{json,md}` 已用 `git checkout --` 还原，未提交；未修改 `scripts/metrics-content.mjs` 阈值，也未回改内容凑数。

---

## 3. 干净目录发布演练（临时 bare，不碰真实发布仓库、不部署）

演练目录：`/tmp/LX-INT22/rehearsal`（`git archive HEAD` 导出的干净 build 目录 + 复制 `dist/` + `node_modules` 软链；起跑前 `dist-share` **absent**）。

隔离措施：

- 本地临时 bare：`/tmp/LX-INT22/rehearsal/bare.git`，初始 `main`（`0d37345`）预置旧发布树：11 个禁止音频 + `intro-amb.mp3` + 真实 `chest_open.mp3` + 旧 `index.html`。
- 演练 build 的 `public/assets` 与 `dist/assets` 同时预置 11 个禁止音频与 `intro-amb.mp3`（模拟最坏输入）；`chest_open.mp3` 为仓库真实 31,077 B 文件。
- 通过进程级 `GIT_CONFIG_GLOBAL=/tmp/LX-INT22/rehearsal/rehearsal.gitconfig` 把 `publish.sh` 硬编码的 SSH/HTTPS 发布地址重写到本地 bare 的 `file://` 地址；未改 `publish.sh` 发布逻辑与地址；`.publish-token` 为临时 dummy 文件。全程未访问真实发布仓库、未部署、未推 `main`。

### 3.1 起跑结果

```text
cd /tmp/LX-INT22/rehearsal/build
# before_dist_share=absent
GIT_CONFIG_GLOBAL=/tmp/LX-INT22/rehearsal/rehearsal.gitconfig bash scripts/publish.sh "rehearsal LX-INT22"
# PUBLISH_EXIT=0
...
[3/5] 同步 dist-share（页面 + 素材）
  + assets/voice/./intro-amb.mp3
  + assets/voice/./sfx/chest_open.mp3
  + assets/endings/./ending-*.jpg（8 个）
...
[5/5] 推送发布仓库（先合入对方最新，再叠加本次构建，避免互相覆盖）
  远端基底与本地一致（0d373452），跳过 fetch 与 reset
  尝试 SSH 推送（ssh.github.com:443）
To file:///tmp/LX-INT22/rehearsal/bare.git
   0d37345..bddca90  HEAD -> main
完成。
```

### 3.2 发布树与 dist-share 校验

本地 bare `main`（`bddca90`）实测：

```text
assets/endings 计数 = 8
  assets/endings/ending-ascend-v1.jpg
  assets/endings/ending-ascend-v1-portrait.jpg
  assets/endings/ending-fall-v1.jpg
  assets/endings/ending-fall-v1-portrait.jpg
  assets/endings/ending-passing-v1.jpg
  assets/endings/ending-passing-v1-portrait.jpg
  assets/endings/ending-retire-v1.jpg
  assets/endings/ending-retire-v1-portrait.jpg
```

```text
ABSENT  assets/voice/bgm/bgm-1.mp3
ABSENT  assets/voice/bgm/bgm-2.mp3
ABSENT  assets/voice/bgm/bgm-3.mp3
ABSENT  assets/voice/bgm/bgm-4.mp3
ABSENT  assets/voice/bgm/bgm-5.mp3
ABSENT  assets/voice/bgm/bgm-6.mp3
ABSENT  assets/voice/bgm/battle.mp3
ABSENT  assets/voice/bgm/ending.mp3
ABSENT  assets/music/tiyuan-01.mp3
ABSENT  assets/voice/intro-a-full.mp3
ABSENT  assets/voice/intro-b-full.mp3
PRESENT assets/voice/intro-amb.mp3
PRESENT assets/voice/sfx/chest_open.mp3
```

`dist-share` 同样通过：`assets/endings` 8 个；11 个禁止音频全部 ABSENT；`assets/voice/intro-amb.mp3`（16 B 占位）与 `assets/voice/sfx/chest_open.mp3`（31,077 B）PRESENT。`scripts/slim-release.py` 对 `dist-share` 图片做了常规瘦身（含 8 张 endings），不影响发布树文件计数与逐项断言。

---

## 4. 可玩包 `lingxu-1.0.0-rc-playable.zip`

- 路径：`/workspace/lingxu-1.0.0-rc-playable.zip`
- 字节数：**20,686,955 B**（19.73 MiB）
- 文件数：**152 个文件**（151 个 `dist/` 运行文件 + `START.md`；`unzip -Z1` 条目 166，含目录条目）
- SHA256：`78678b51855dc016f16d08f2e2bc2475dcbf1e4a93574ef91f6e96f99e8d1ee7`
- 结构：顶层 `lingxu-1.0.0-rc-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`、source map、锁文件、token/keystore。
- 校验：
  - `unzip -t` → `No errors detected in compressed data of /workspace/lingxu-1.0.0-rc-playable.zip.`
  - 解压后 `dist/` 与工作区 `dist/` `diff -rq` → **0 差异**；
  - 151 个 `dist/` 文件逐项 `sha256sum` 清单 `cmp` 一致（逐字节一致）；
  - 包内 `dist/assets/endings/*.jpg` 8 个；11 个禁止音频命中 0；`chest_open.mp3` 存在。
- `START.md` 已按 LX-INT22 / `0.4.0`（1.0-rc 候选）口径写明启动（`dist/` 目录起服务）、存档、本版 W6-21 合入清单与 `metrics:gate` 22/25 已知说明。

---

## 5. 推送状态（鉴权失败，已停手走 bundle）

使用临时 `GIT_ASKPASS`（`Username→x-access-token`，`Password→token`；仅进程环境变量，未写入 remote URL / 报告 / 日志；`.git/config` 无 `credential.helper`）执行：

```text
git push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration
push_rc=128
remote: Invalid username or token. Password authentication is not supported for Git operations.
致命错误：'https://github.com/Hangee-AI/xiuxian-assist.git/' 鉴权失败
```

按任务要求「403 停手走 bundle」立即停手，**未重试、未 force、未推 `main`、未改版本号**；token 未落盘，临时 `GIT_ASKPASS` 脚本随后已删除。改用 bundle / patch 交付（均以基线 `f6a0c2d` 为前置）：

- bundle：`/trae/shared/agv2_71d3d2bcefe4d047dd3d05c7f4296a50c16bedaf/LX-INT22/deliver-LX-INT22.bundle`
- patch：`/trae/shared/agv2_71d3d2bcefe4d047dd3d05c7f4296a50c16bedaf/LX-INT22/deliver-LX-INT22.patch`
- 说明：`/trae/shared/agv2_71d3d2bcefe4d047dd3d05c7f4296a50c16bedaf/LX-INT22/HANDOFF.txt`

应用方式（二选一，需本地已有 `f6a0c2d`）：

```bash
git fetch /trae/shared/agv2_71d3d2bcefe4d047dd3d05c7f4296a50c16bedaf/LX-INT22/deliver-LX-INT22.bundle lingxu/integration:lingxu/integration
# 或
git am /trae/shared/agv2_71d3d2bcefe4d047dd3d05c7f4296a50c16bedaf/LX-INT22/deliver-LX-INT22.patch
```

> 本回填提交紧随 `eb57e29` 之后并一并进入 bundle；最终 HEAD 以 bundle 内 `git log` 为准。

---

## 6. 待 lead 定 / 未做

1. `metrics:gate` 22/25 FAIL（§2.3）保持如实披露，未改阈值或内容凑数，待 lead 定口径。
2. 未推 `main`，未改版本号，未 force；未运行 `publish.sh` 部署真实发布仓库/线上（仅本地临时 bare 演练）。
3. 轻量镜像缺素材导致的已知 404（`intro-a-poster.jpg`、`hero_face.png`）未处理。
