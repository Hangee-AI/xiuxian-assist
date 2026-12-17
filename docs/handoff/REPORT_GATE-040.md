# REPORT_GATE-040 · 灵墟 0.4.0 收口前验收 Gate（只核不改）

- 日期：2026-12-18
- 基线：`lingxu/integration` @ `1b4129572ae74523905ade29e45b7f68189b0ee3`（LX-INT17，已合 W5-VF3 + I-07 + G-08）
- 交付分支：`deliver/GATE-040`
- 依据：`docs/handoff/DISPATCH_W5_VISIBLE.md` §4（L201-208）验收 Gate、§5（L210-217）报告话术，以及 v0.3.0 已合内容
- 性质：**只核不改**。未改任何 `src/`、`scenes.html`、`index.html`、`package.json` 版本号；未推 `main`。仅新增本报告、`deliver/GATE-040/` 证据与截图。
- 环境：Node v22.23.4 / npm 10.9.9 / headless Chrome 157（`/opt/google/chrome/chrome`）/ Playwright Python；本地静态服务 `127.0.0.1:8790` 服务 `dist/`；未使用 4042/3003。

---

## 0. 结论（先看）

**Gate 未全量通过：0.4.0 不能按 §4 全部条件直接放行。** 核心玩法/内容/构建门禁通过，但有 **3 项 Gate FAIL + 1 项待用户（真人）**，另有 1 项 V3 默认样本口径风险与若干非阻断文档旧账。

| # | Gate 项（§4） | 状态 | 一句话依据 |
|---:|---|---|---|
| 1 | V1（6）+ V2（9）在线上全部通过（截图/录屏为证） | **FAIL（未验证）** | 0.4.0 未部署；实测线上 `https://xiuxian1-a10.pages.dev/` 仍为 `v0.3.1 · 存档只留本机`；本地 `dist/` 关键路径已走通，线上需 lead 发布后复验 |
| 2 | 40 世中位纯阅读 ≥60 分钟（目标 60–90），含决策 70–95 | **PASS** | `sim-pace 40`：density 口径纯读 **65 分 / 含决策 81 分**；实读口径 **71 分 / 87 分** |
| 2b | 新卡出现率 ≥60% | **FAIL（口径待 lead 定）** | 40 世样本 50/50 新卡均至少出现 1 次（覆盖 100%），但**单卡出现率 0/50 ≥60%**（40 世 17.5%–50.0%，均值 33.6%–36.9%；300 世均值 35.2%–36.8%） |
| 2c | 重复率 ≤2% | **PASS** | 40 世共抽 4,693 张，重复 6 张（**0.13%**）；300 世 101/35,268（**0.29%**） |
| 3 | 破境试炼 / 心魔三问 / 五幕目标 / 云游接入 4 个新玩法从主 UI 可达、有截图、有测试 | **PASS** | 测试 `test-breaking 108/0`、`test-heartdemon 75/0`、`test-goals 41/0`、`test-yujian 39/0`；本机真机验证破境面板、心魔三问、五幕目标条、云游入口均可达（截图见 §4） |
| 4 | 12 结局可达；`test-endings` 12/12 | **PASS**（附默认样本风险） | `test-endings` **99 PASS / 0 FAIL**（含 E01–E13 十二类）；`sim-endings` 默认 seed 40 世触发 10/12（魔 0、出 0），**7 个 seed × 40 世 = 280 世全部 12 类触发**（魔 3、出 1），单类最高占比 **22.5%** |
| 5 | 5 人真人试玩完成或有明确排期（用户）；试玩包与主持包就绪 | **待用户（真人相关）** | 真人记录 **0/5**；W5 主持包 `docs/packaging/P-21-w5-playtest-host-kit.md` 已就绪（状态 BLOCKED 等真人数据）；可玩包 zip 不在基线，需 lead 在完整工作区重打 |
| 6 | P0 bug = 0；`release-check` 全过；`ls-remote` 对得上；`validate-content` ERROR 0 | **PASS** | 本地关键路径无阻塞、无 pageerror；`release-check` **33 PASS / 0 FAIL**；`validate-content` ERROR 0 / WARN 2；基线 `ls-remote` = `1b41295…` 一致 |
| 7 | 商店物料（P-20/P-23..P-29）与授权台账（L）齐备 | **FAIL** | 基线缺 **P-20 与 P-23..P-29 共 8 份**指定文档；`L-02-rights-ledger` 已交且 130 文件一致率 100%，但仍有 **3 个 BLOCKED**（G-01 OpenRAIL 凭证、G-02 第三方 MIT 声明随包、G-04 Steam AI 披露回执） |
| 8 | 首世 60–90 分钟区间 / ≥80 事件卡 / 首小时 0 FAIL（用户要点） | **PASS** | 事件卡中位 **118**（min 107）；首小时 `PASS 88 / FAIL 0 / WARN 1`（WARN Ⅲ-7 存量） |
| 9 | 版本号口径统一（用户要点） | **PASS**（基线口径） | `package.json` `0.3.0` → `src/legal-config.js` 读取 → 标题页实测 `v0.3.0 · 存档只留本机`（1440/390 一致）；0.4.0 版本号未 bump（按指令不改）；`app-version.json` 旧值与 P-18 文档 0.2.0 属非运行时旧账 |
| 10 | 390 与 1440 两视口关键路径无阻塞（用户要点） | **PASS** | 两视口真实走通「启航 → 首卡 → 首笔因果账（18 岁）→ 结局」，全程 `scrollWidth==innerWidth`，无 pageerror |
| 11 | 4 项新增内容真在玩家可见路径（W5-VF2 / F-05 / J-01 / G-08） | **PASS** | 两视口真机路径各 1 条，截图与 DOM 断言见 §4 |
| 12 | 已知存量问题是否影响 0.4.0 | **不影响（非阻断）** | 768/820/1100 宗门广场×百宝阁重叠为 P2 外观问题，两个热点中心仍各自命中自身、无横向溢出；EV 对比度实测全部 ≥4.5:1 |

---

## 1. 改了什么

**未改任何源码/构建脚本/版本号。** 新增文件：

| 文件 | 说明 |
|---|---|
| `docs/handoff/REPORT_GATE-040.md` | 本报告 |
| `deliver/GATE-040/evidence/*` | 本机实跑原始日志、JSON 结果、baseline `ls-remote` |
| `deliver/GATE-040/shots/*` | 1440×900 / 390×844 真机截图 20 张 + 补充验证 6 张 |
| `deliver/GATE-040/scripts/sim-pace-count.mjs` | 复跑「新卡出现率」的只读探针（基于 `scripts/sim-pace.mjs`，不改源码；输出每张卡出现世数） |

`git diff --stat` 对源码应为 0；构建产生的未跟踪根文件（`abyss.js` 等）未入库。

---

## 2. 逐项证据

### 2.1 首世 60–90 分钟 + ≥80 事件卡 + 重复率

复跑：`node scripts/sim-pace.mjs --runs=40`（原始日志 `deliver/GATE-040/evidence/sim-pace.log`）：

```text
每世事件卡：中位 118 · p10 109 · p90 125 · min 107 · max 131 · mean 117.3
  其中主拍中位 60 · 余拍中位 59
去重：每世唯一中位 118 · 40 世共抽 4693 张，重复 6 张（重复卡占比 0.13% / 去重率 99.87%）· 余拍重复 0 张
空档年合计：0（40 世）
决策：可决策卡中位 117 · 多选卡(≥2 项)中位 114 · 年度行动中位 59 · 决策点合计(卡+行动)中位 176
字数（density 口径）：中位 29417 ...
  时长（450 字/分）：纯阅读中位 65 分钟（p10 57.1 / p90 72.5）· 含决策转场(+8s/卡)中位 81 分钟（p10 72.2 / p90 88.6）
字数（实读口径，函数正文代入）：中位 31978 字 → 纯阅读 71 分钟 · 含决策 87 分钟
```

- 40 世中位 **118 张卡 ≥ 80**（40/40 最少 107）；纯读 **65 分**（实读 71 分），含决策 **81 分**（实读 87 分），均在 60–90 / 70–95 区间。
- 300 世加跑（`evidence/sim-pace-300.log`）：卡中位 **117**，纯读 **63 分 / 含决策 79 分**，实读 **69 / 85 分**，重复率 **0.29%**，仍满足区间。

### 2.2 新卡出现率（FAIL，口径待 lead 定）

复跑命令（只读探针，不改源码）：

```bash
LIFECOUNT_OUT=/tmp/lc40.json node deliver/GATE-040/scripts/sim-pace-count.mjs --runs=40 > /tmp/pace40.log
LIFECOUNT_OUT=/tmp/lc300.json node deliver/GATE-040/scripts/sim-pace-count.mjs --runs=300 > /tmp/pace300.log
python3 - <<'PY'
import re,json,statistics
for fn,label in [('src/data_events_ext12.js','E-14'),('src/data_events_ext13.js','E-15'),('src/data_events_ext14.js','E-16')]:
    ids=re.findall(r"^\s*id:\s*'([^']+)'",open(fn).read(),re.M)
    for n,p in ((40,'/tmp/lc40.json'),(300,'/tmp/lc300.json')):
        lc=json.load(open(p)); r=[lc.get(i,0)/n*100 for i in ids]
        print(label,n,'cards',len(ids),'>=60%',sum(1 for x in r if x>=60),'min',round(min(r),1),'max',round(max(r),1),'mean',round(sum(r)/len(r),1))
PY
```

期望（按 E-14/15/16 卡面及 W5-C1 口径）：新卡单卡出现率 ≥60%（40 世）。
实测（原始 JSON：`evidence/sim-pace-lifecount-40.json`、`-300.json`）：

| 批次 | 卡数 | 40 世单卡 ≥60% | 40 世 min–max | 40 世均值 | 300 世均值 | 40 世样本覆盖 |
|---|---:|---:|---|---:|---:|---:|
| E-14（`data_events_ext12.js`） | 16 | **0 / 16** | 22.5%–47.5% | 34.1% | 35.2% | 16/16（100%） |
| E-15（`data_events_ext13.js`） | 18 | **0 / 18** | 22.5%–45.0% | 33.6% | 36.8% | 18/18（100%） |
| E-16（`data_events_ext14.js`） | 16 | **0 / 16** | 17.5%–50.0% | 36.9% | 35.6% | 16/16（100%） |
| **合计** | **50** | **0 / 50** | 17.5%–50.0% | — | — | **50/50（100%）** |

- 卡都「能出现」（50/50 在 40 世中至少出现 1 次），但**没有一张达到单卡 ≥60%**。推测原因：E-14/15/16 三批 50 张同在中段池竞争，单独合入时的命中率被另外两批稀释。
- **待 lead 定**：若 Gate 的「新卡出现率 ≥60%」指「单卡在 40 世中 ≥60% 的世出现」→ FAIL；若指「新卡样本覆盖率 ≥60%」→ 50/50=100% PASS。按 E-14/15/16 原报告的口径（单卡 ≥60%），应记 FAIL。

### 2.3 12 结局可达与分布

- `node scripts/test-endings.mjs` → **99 PASS / 0 FAIL**（`evidence/test-endings.log`），含 E01–E12 十二类实卡可达、E13 十二类齐全、F 组预判/提示、O 组旧档兼容。
- `node scripts/sim-endings.mjs` 默认 seed `20261216`（`evidence/sim-endings.log`）：

```text
RUNS 40 counts { thunder: 9, stele: 8, bound: 5, return: 2, none_none: 3, push: 1,
                 none_unfinished: 1, back: 1, well: 3, lamp: 2, heir: 3, nameless: 2 }
shares { thunder: 22.5%, stele: 20.0%, bound: 12.5%, none_none: 7.5%, well: 7.5%,
         heir: 7.5%, return: 5.0%, lamp: 5.0%, nameless: 5.0%, push: 2.5%,
         none_unfinished: 2.5%, back: 2.5% }
```

- 默认 40 世：**10/12** 结局触发（魔、出 0），4/40 无结局（none_none 3 + none_unfinished 1）；单一最高 **22.5%**（雷）。
- 多 seed 加跑（7 × 40 = 280 世，`evidence/endings-*.json`）：**12 类全部触发**——`demon` 在 seed 2/3/4 各 1，`out` 在 seed 4 共 1；各 seed 最高占比仍为 **22.5%**（无单一结局过高）。
- **风险提示**：V3-17「每个结局至少 1 个模拟世触发」在**默认 seed 40 世**不满足（魔/出 0）；跨 seed 280 世满足。是否接受跨 seed 证据由 lead 定。

### 2.4 首小时 0 FAIL

`node scripts/test-first-hour.mjs`（`evidence/test-first-hour.log`）：

```text
================ 汇总 ================
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。
```

PASS（0 FAIL）；WARN Ⅲ-7 为基线存量，非本 Gate 新引入，不阻断 0.4.0（待 lead 确认）。

### 2.5 构建与包体门禁

复跑（`evidence/build-all.log`、`evidence/release-check.log`）：

```text
$ ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci            # exit 0，added 423 packages
$ ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all # exit 0
$ node scripts/release-check.mjs                    # exit 0，33 PASS / 0 FAIL，「全部通过」
$ git ls-files '*.js' '*.mjs' '*.cjs' | node --check 全量 → checked=731 fail=0
```

- `dist/` 实测：**151 个文件 / 34,401,703 B（32.81 MiB）**；`dist/index.html` 引用 `assets/index-BDNFBykS.js`、`assets/index-C8bpnKBU.css`、`assets/gate-lite-CvrmtZB1.webp`；`scenes.html` / `yujian.html` / `shijing.html` 均产出。
- 基线无 `lingxu-playable.zip` / `START.md`（按 §1.2 由 lead 在完整素材工作区重打）；本地构建产物未入库。

### 2.6 版本号口径

| 位置 | 实测 | 结论 |
|---|---|---|
| `package.json:4` | `"version": "0.3.0"` | 唯一真源 |
| `src/legal-config.js:18` | ``version: `v${pkg.version}` `` | 从 package.json 读取 |
| `src/main.js:953-954` | 写 `#title-version` | 标题页运行时生成 |
| 标题页实测（1440 / 390） | `v0.3.0 · 存档只留本机` | 两视口一致 |
| 线上 `https://xiuxian1-a10.pages.dev/` | `v0.3.1 · 存档只留本机` | 0.4.0 未发布 |
| `app-version.json:2-6` | `version: 10`、旧 repo URL、`at: 2026-11-09` | 安装包整数序号（P-15/P-18 已说明非 semver），但内容陈旧 |
| `docs/packaging/P-18-demo-and-changelog.md:14` | 仍写 `0.2.0` | 文档旧账 |

- 基线运行口径统一为 `0.3.0`；**0.4.0 尚未 bump**（用户明确「不改版本号」，由 lead 发布时改 `package.json` 一处即可联动标题页/设置/说明）。`app-version.json` 与 P-18 旧值建议 lead 发布时一并清理（非运行时阻断）。

### 2.7 两视口关键路径（390 / 1440）

真机脚本（Playwright + 系统 Chrome，本地 `dist/`；结果 `evidence/browser-results.json`）：

| 步骤 | 1440×900 实测 | 390×844 实测 |
|---|---|---|
| 标题 | `v0.3.0 · 存档只留本机`；`scrollW/innerW=1440/1440` | 同文案；`390/390` |
| 启航（`#menu-new` → `scenes.html?first=1`） | 身份层可见；`1440/1440` | 身份层可见；`390/390` |
| 首卡（出身） | `你从哪儿来`，5 选项；`1440/1440` | 同标题，5 选项；`390/390` |
| 测灵根 → F-05 引导 | `#hour-guide` 可见，含「这是一世的账本…」；`1440/1440` | 同文案；`390/390` |
| 首笔因果账（18 岁） | 游历 17→18 抽到 `炉边那碗药`（`lg_med_open`），选 1 后 `ledger=[lg_med_chen, due 26]`；`1440/1440` | 同卡同账；`390/390` |
| 结局（状态注入 `year=span, tribulation.ok=true, resolve=up`，清账本后 `__scene.death()`） | 先出「心魔三问 · 大限前」，点跳过 → `大限 · 碑`（印 `碑`）；`1440/1440` | 同样先心魔三问 → `大限 · 碑`；`390/390` |

- 两视口全程 `pageerror` 0、控制台 error（除资源 404）0；面板内滚动正常（结局 `clientHeight/scrollHeight` 790/2238、774/2672，为长内容正常滚动）。
- 404 仅来自 clone 缺素材：`assets/cg/s01_gate.jpg`、`assets/hero/hero_face.png`、`assets/video/intro-a-poster.jpg`、`assets/voice/bgm/bgm-*.mp3`、`ending.mp3`（§1.2 已说明素材在 lead 完整工作区；非新代码硬依赖）。

---

## 3. 4 个新玩法从主 UI 可达（Gate 项 3）

| 新玩法 | 测试（本机实跑） | 主 UI 可达性（本机实测） | 截图 |
|---|---|---|---|
| 破境试炼（I-03） | `test-breaking` **108 PASS / 0 FAIL** | 舆图 HUD `#btn-break` 点开，面板标题 `破境 · 练气 → 筑基` | `deliver/GATE-040/shots/extra-break-1440.png` |
| 心魔三问（I-04） | `test-heartdemon` **75 PASS / 0 FAIL** | 大限路径 `__scene.death()` 先弹「心魔三问 · 大限前」，可「先不理它（跳过）」进入结局 | `deliver/GATE-040/shots/extra-heartq-1440.png` |
| 五幕目标（G-11） | `test-goals` **41 PASS / 0 FAIL** | 舆图 `#life-goal` 可见：`本世目标 · 第一幕 · 山门 \| 0/80 \| 踏入筑基` | `deliver/GATE-040/shots/extra-goals-1440.png` |
| 云游接入（J-01） | `test-yujian` **39 PASS / 0 FAIL** | 舆图热点「御剑云游」→ `yujian.html?from=scenes`，`zone=壹 · 山门 · 云阶`，`loading=done`，`hud-seen=0/6`，`scrollW/innerW` 两视口相等 | `gate-09-j01-yujian-1440.png` / `-390.png` |

---

## 4. 新增内容真在玩家可见路径（用户要点 3，各抽 1 条真机路径）

> 均为本机 headless Chrome 自动走查（非真人试玩），1440×900 与 390×844 各跑一遍；完整 JSON 见 `deliver/GATE-040/evidence/browser-results.json`。

### 4.1 W5-VF2 · 首笔因果账 18 岁（PASS）

- 代码：`src/life.js:5528`（`due = 18 + seenN * 3`）、`src/life.js:5742-5745`（18 岁保底槽）。
- 真机路径：启航 → 首卡 → 测灵根 → 回舆图 → 游历两次（16→17→18，选不耗年选项）→ 18 岁主拍抽到 `炉边那碗药`（`lg_med_open`），选「端起来喝了（欠一碗药钱）」后 `ledger=[{id:'lg_med_chen', kind:'pact', due:26}]`。
- 实测：1440 与 390 均为 `first_ledger_shot=true`、`year=18`、`lg_med_open` 已在 `seen`；截图：

![首笔因果账 1440](../../deliver/GATE-040/shots/gate-05-first-ledger-1440.png)
![首笔因果账 390](../../deliver/GATE-040/shots/gate-05-first-ledger-390.png)

### 4.2 F-05 · 首小时引导（PASS）

- 代码：`src/scenes.js:669`（`HOUR_TIPS`）、`src/scenes.js:827`（浮层文案）、`src/scenes.js:959`（`syncHourGuide`）、`scenes.html:3984`（`#hour-guide`）。
- 真机路径：测灵根后关闭面板，底部出现 `#hour-guide`：
  `第一世 · 第一年 / 这是一世的账本，点卡做选择：卡上写「−1 年」就扣一年寿元，寿元走完这一世收场。/ 回舆图 · 开始第一年 / 知道了`
- 实测：1440 / 390 均可见、可点 CTA 回舆图，无横向溢出；截图：

![F-05 引导 1440](../../deliver/GATE-040/shots/gate-04-f05-guide-1440.png)
![F-05 引导 390](../../deliver/GATE-040/shots/gate-04-f05-guide-390.png)

### 4.3 J-01 · 云游入口（PASS）

- 代码：`src/scenes.js:2876-2879`（舆图热点 `act==='yujian'`）、`src/scenes.js:4903-4910`（`openYujian` 写 sessionStorage 并跳 `?from=scenes`）、`src/scenes.js:1112`（更多抽屉 `#btn-yujian`）、`yujian.html:398`（回舆图链接）。
- 真机路径：舆图点击热点「御剑云游」→ 跳 `yujian.html?from=scenes` → 页面 `loading=done`、`zone=壹 · 山门 · 云阶`、`hud-seen=0/6`、`scrollW/innerW=1440/1440`（390 为 `390/390`）；回链 href 实测为 `/scenes.html?first=1`。
- 限制：本次只进页面未实际飞到见闻点，返回时无待领见闻，故「云游归来」弹窗未出现（`#yujian-return` 静态文案在但 hidden）；J-01 奖励结算由 `test-yujian 39/0` 覆盖。截图：

![J-01 云游 1440](../../deliver/GATE-040/shots/gate-09-j01-yujian-1440.png)
![J-01 云游 390](../../deliver/GATE-040/shots/gate-09-j01-yujian-390.png)

### 4.4 G-08 · 风险选项（PASS）

- 代码：`src/data_actions.js:199-211`（游历「替人捎信」检定）、`src/life.js:9812-9850`（`riskRateParts` / `riskCheck`）、`src/scenes.js:10899/10973`（账本 `data-lg-act="risk"`）。
- 真机路径：舆图底栏「游历」→ 行动面板第三项实测为：
  `替人捎信 · 路活 / 耗 1 年 · 灵石 +3~8 · 20% 亲疏 +2 · 检定 成算 88%（390 为 87%）· 败：只拿一半脚钱 · 再折 1 年`
  点选后年结显示：
  `检定 · 成 成算 88%（底+85% · 境+0% · 道行+0% · 悟+2% · 人情+0% · 心魔+0%）· 掷 87`（390：成算 87% · 掷 50），并写「【检定·成】…」。
- 补充：18 岁首笔链账的因果面板已出现「抵偿检定（成算 47% / 46%）」按钮，但因「链上的旧事还没找上门」按既有规则置灰（title 写明原因），非缺失。截图：

![G-08 风险选项 1440](../../deliver/GATE-040/shots/gate-07-g08-risk-option-1440.png)
![G-08 风险选项 390](../../deliver/GATE-040/shots/gate-07-g08-risk-option-390.png)
![G-08 检定结果 1440](../../deliver/GATE-040/shots/gate-08-g08-result-1440.png)
![G-08 检定结果 390](../../deliver/GATE-040/shots/gate-08-g08-result-390.png)

---

## 5. 已知存量问题（是否影响 0.4.0）

### 5.1 768/820「宗门广场 × 百宝阁」P2 重叠（非阻断）

本机 1440/1100/820/768 舆图实测（`evidence/extra-results.json`、`shots/extra-map-*.png`）：

| 宽度 | 宗门广场 rect | 百宝阁 rect | 交集（宽×高 / 面积） | 中心命中广场 | 中心命中百宝阁 | 文档横向溢出 |
|---:|---|---|---|---|---|---:|
| 768 | 302.97,535–431.22,581 | 416.29,571–505.30,617 | 14.9×10 / 149.3px² | 自身 | 自身 | 0 |
| 820 | 327.83,535–456.08,581 | 447.49,571–536.51,617 | 8.6×10 / 85.9px² | 自身 | 自身 | 0 |
| 1100 | 445.14,535–606.45,581 | 604.12,571–715.88,617 | 2.3×10 / 23.4px² | 自身 | 自身 | 0 |
| 1440 | 607.66,535–768.97,581 | 808.12,571–919.88,617 | 0 | 自身 | 自身 | 0 |

- 结论：与 W5-VF3 §7 记录一致，仅木牌边缘相交（768/820/1100），两个热点中心都仍命中自身、可点击，无横向溢出。**P2 外观问题，不影响 0.4.0 发布/试玩**；建议后续卡顺手修。

### 5.2 EV 对比度（已修，非阻断）

本机在首卡（`你从哪儿来`）读取 computed style 并按 `#14181f` 底色合成计算对比度（`evidence/extra-results.json`）：

| 元素 | 计算色（1440 / 390 一致） | 对比度（vs #14181f） | 门槛 4.5:1 |
|---|---|---:|---|
| `.ev-age` | `rgba(242,232,213,0.56)` | **5.35** | PASS |
| `.ev-keyhint` | `rgba(242,232,213,0.56)` | **5.35** | PASS |
| `.lx-opt .ev-num` | `rgba(232,201,138,0.72)` | **6.30** | PASS |
| `.ev-body` | `rgba(242,232,213,0.88)` | **11.51** | PASS |
| `.ev-tail`（首卡提示） | `rgb(201,168,106)` | **7.87** | PASS |

- 与 `scenes.html:3276/3299/3351/3321/3336` 的修复一致；**已修，非阻断**。`<13px` 小字存量不在本 Gate 口径内。

### 5.3 其他存量/旧账

- `test-first-hour` WARN Ⅲ-7（陈执事记忆点自然排期不可靠）：非 FAIL，不阻断；待 lead 定是否接受。
- `scripts/audit-act2.mjs` 退出码 1：输出「第二幕卡：64 张 / FAIL：数量不在 8–12 之间」。为旧审计脚本阈值（8–12）未随内容扩容更新，非玩家路径问题；本报告不作为 Gate 项，仅记录（`evidence/audit-act2.log` 未入包，可复跑）。
- `scripts/sim-events.mjs 40` 输出 64 次/世、111 种（旧口径脚本）；本 Gate 的卡数/时长以 `sim-pace` 118 张中位为准，不混用。

---

## 6. 验收命令与原始输出摘要（汇总）

| 命令 | 退出码 | 结果摘要 | 日志 |
|---|---:|---|---|
| `node scripts/validate-content.mjs` | 0 | `ERROR 0 · WARN 2`（既有「丹房起火」重名、`LEDGER_RETURNS.med` 仅 1 个第二笔选项） | `evidence/validate-content.log` |
| `node scripts/test-first-hour.mjs` | 0 | `PASS 88 · FAIL 0 · WARN 1`（Ⅲ-7） | `evidence/test-first-hour.log` |
| `node scripts/test-endings.mjs` | 0 | `99 PASS / 0 FAIL` | `evidence/test-endings.log` |
| `node scripts/test-ledger.mjs` | 0 | `222 PASS / 0 FAIL` | `evidence/test-ledger.log` |
| `node scripts/test-risk.mjs` | 0 | `97 PASS / 0 FAIL`；40 世检定 1800 次、死锁 0、非法状态 0 | `evidence/test-risk.log` |
| `node scripts/test-breaking.mjs` | 0 | `108 PASS / 0 FAIL`；40 世终境 练气/筑基/金丹/元婴/化神 = 0/1/6/17/16 | `evidence/test-breaking.log` |
| `node scripts/test-heartdemon.mjs` | 0 | `75 PASS / 0 FAIL`；三处出现率 40/40 | `evidence/test-heartdemon.log` |
| `node scripts/test-goals.mjs` | 0 | `PASS 41 · FAIL 0` | `evidence/test-goals.log` |
| `node scripts/test-yujian.mjs` | 0 | `PASS 39 · FAIL 0` | `evidence/test-yujian.log` |
| `node scripts/test-save.mjs` | 0 | `15 PASS / 0 FAIL` | `evidence/test-save.log` |
| `node scripts/test-actions.mjs` | 0 | `75 PASS / 0 FAIL` | `evidence/test-actions.log` |
| `node scripts/test-fates.mjs` | 0 | `87 PASS / 0 FAIL` | `evidence/test-fates.log` |
| `node scripts/test-duel.mjs` | 0 | `115 PASS / 0 FAIL` | `evidence/test-duel.log` |
| `node scripts/test-alchemy.mjs` | 0 | `125 PASS / 0 FAIL` | `evidence/test-alchemy.log` |
| `node scripts/test-shijing.mjs` | 0 | `125 PASS / 0 FAIL` | `evidence/test-shijing.log` |
| `node scripts/test-codex.mjs` | 0 | `80 PASS / 0 FAIL` | `evidence/test-codex.log` |
| `node scripts/test-economy.mjs` | 0 | `10 PASS / 0 FAIL` | `evidence/test-economy.log` |
| `node scripts/audit-gated-cards.mjs` | 0 | `16/16 PASS` | `evidence/audit-gated.log` |
| `node scripts/check-chain.mjs` | 0 | `OK 剑狱账只多一行、runs 只 +1` | `evidence/check-chain.log` |
| `node scripts/sim-pace.mjs --runs=40` | 0 | 中位 118 卡 / 65 分纯读 / 81 分含决策；重复 0.13% | `evidence/sim-pace.log` |
| `node scripts/sim-pace.mjs --runs=300` | 0 | 中位 117 卡 / 63 分 / 79 分；重复 0.29% | `evidence/sim-pace-300.log` |
| `node scripts/sim-endings.mjs` | 0 | 默认 40 世 10/12（魔/出 0），最高 22.5%；多 seed 280 世 12/12 | `evidence/sim-endings.log`、`endings-*.json` |
| `node scripts/verify-rights-ledger.mjs` | 0 | `pass: true`，130 文件一致率 100%；仍有 G-01/G-02/G-04 BLOCKED | `evidence/verify-rights.log` |
| `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci && npm run build:all` | 0 | 构建全过；dist 151 文件 34,401,703 B | `evidence/build-all.log` |
| `node scripts/release-check.mjs` | 0 | **33 PASS / 0 FAIL**，「全部通过」 | `evidence/release-check.log` |
| `node --check` 全量 tracked JS | 0 | `checked=731 fail=0` | 本报告 §2.5 |
| `curl -sS -L https://xiuxian1-a10.pages.dev/` | 0 | `v0.3.1 · 存档只留本机`（0.4.0 未部署） | 本报告 §2.6 |

---

## 7. 截图/录屏路径

目录：`deliver/GATE-040/shots/`（全部为本机 headless Chrome 实拍，非真人试玩；1440×900 与 390×844 像素尺寸已校验）。

| 关键路径 / 功能 | 1440×900 | 390×844 |
|---|---|---|
| 标题（含版本号） | `gate-01-title-1440.png` | `gate-01-title-390.png` |
| 启航身份层 | `gate-02-firstrun-1440.png` | `gate-02-firstrun-390.png` |
| 首卡（出身） | `gate-03-first-card-1440.png` | `gate-03-first-card-390.png` |
| F-05 首小时引导 | `gate-04-f05-guide-1440.png` | `gate-04-f05-guide-390.png` |
| W5-VF2 首笔因果账 18 岁 | `gate-05-first-ledger-1440.png` | `gate-05-first-ledger-390.png` |
| 因果面板（含 G-08 抵偿检定按钮） | `gate-06-ledger-panel-1440.png` | `gate-06-ledger-panel-390.png` |
| G-08 风险选项（游历牌面） | `gate-07-g08-risk-option-1440.png` | `gate-07-g08-risk-option-390.png` |
| G-08 检定结果 | `gate-08-g08-result-1440.png` | `gate-08-g08-result-390.png` |
| J-01 云游入口页 | `gate-09-j01-yujian-1440.png` | `gate-09-j01-yujian-390.png` |
| 结局（大限 · 碑） | `gate-11-ending-1440.png` | `gate-11-ending-390.png` |
| 补充：破境面板 / 心魔三问 / 五幕目标 | `extra-break-1440.png` / `extra-heartq-1440.png` / `extra-goals-1440.png` | — |
| 补充：舆图 768 / 820 / 1100 重叠量测 | `extra-map-768.png` / `extra-map-820.png` / `extra-map-1100.png` | — |

（无录屏；按用户要点以真机截图 + DOM/状态断言为证。）

---

## 8. 未做 / 限制

- **未做真人试玩**：按 §1.4，AI 不冒充真人、不造试玩数据；5 人由用户组织。P-21 W5 主持包已在基线（`docs/packaging/P-21-w5-playtest-host-kit.md`，状态 BLOCKED 等真人记录）。
- **未在线上复验 0.4.0**：0.4.0 未发布，线上实测仍是 `v0.3.1`；本报告只验证本地 `dist/`。
- **未在完整素材工作区构建**：clone 缺 `public/assets/cg`、`voice/bgm`、`hero/hero_face.png` 等，导致本地 404；正式包由 lead 在完整工作区重打（§1.2）。未重打 `lingxu-playable.zip`。
- **未做 Firefox/Edge/Safari/真机移动端**：浏览器验证均为 headless Chrome 157（与 A-18R/W5-VF3 同环境）。
- **未做真机云游飞行**：只验证入口页可达与返回链接；见闻领取/结算由 `test-yujian 39/0` 覆盖。
- **未改任何源码、版本号、构建脚本；未推 `main`；未部署。**
- 本报告结论中的「新卡出现率」「默认 seed 结局覆盖」两项口径拿不准，已在表中标 **待 lead 定**。

---

## 9. 「0.4.0 能不能发」结论与剩余阻塞清单

### 结论

- **按 §4 Gate 全量条件：No-Go（不能直接发）。** 核心玩法、内容时长、事件卡数量、12 结局可达（跨 seed）、首小时、构建/包体、两视口关键路径、4 项新增内容可见性均通过；但 Gate 仍有 **3 项 FAIL** 与 **1 项待用户**。
- **若用户只做小范围内部试玩（非公开/非上架）**：核心可玩路径无阻塞、无 P0，可先内部试玩；但需 lead 明确书面豁免以下 FAIL 项，并在试玩前确认包与版本号。

### 剩余阻塞清单（按优先级）

| 级别 | 阻塞项 | 证据 | 责任/下一步 |
|---|---|---|---|
| **P0（Gate FAIL）** | **新卡出现率口径**：50 张新卡（E-14/15/16）单卡 40 世出现率 0/50 ≥60%（17.5%–50.0%，均值 33.6%–36.9%；300 世均值 35.2%–36.8%），仅样本覆盖 50/50=100% | §2.2、`evidence/sim-pace-lifecount-*.json` | 待 lead 定口径；若按单卡 ≥60%，需调排期/池权重或接受「覆盖 100%」口径 |
| **P0（Gate FAIL）** | **线上 0.4.0 未发布/未复验 V1+V2**：线上实测仍 `v0.3.1` | §2.6 | lead 发布 0.4.0 后在线上逐项复验 V1/V2（本地已验关键路径） |
| **P0（Gate FAIL）** | **商店物料与授权台账未齐备**：缺 `docs/packaging/P-20-store-assets-v1.md`、`P-23-trailer-final.md`、`P-24-rights-ledger.md`、`P-25-press-kit.md`、`P-26-community-devlog.md`、`P-27-store-page-design.md`、`P-28-audio-plan.md`、`P-29-launch-checklist.md`；L-02 仍有 G-01（OpenRAIL 许可全文/模型卡/权重取证）、G-02（`THIRD_PARTY_LICENSES.txt` 随包）、G-04（Steam AI 披露回执）3 个 BLOCKED | §2.6、`docs/packaging/L-02-rights-ledger.md:175-177`、`evidence/verify-rights.log` | lead/包装/法务：补 8 份物料或明确合并豁免；关闭 L 轨 3 个 BLOCKED（正式上架前必须） |
| **待用户（真人）** | **5 人真人试玩 0/5**；P-21 主持包就绪但可玩包 zip 未在基线 | §0 表 #5、`docs/packaging/P-21-w5-playtest-host-kit.md:10-18` | 用户组织 5 位真人并排期；lead 用完整工作区重打 `lingxu-playable.zip` |
| **P1（待 lead 定）** | 默认 seed 40 世 `sim-endings` 未触发「魔」「出」（10/12，4/40 无结局）；跨 7 seed 280 世 12/12 且最高占比 22.5% | §2.3、`evidence/endings-*.json` | lead 决定接受跨 seed 证据，或调整模拟路线/默认样本 |
| **P1（非阻断）** | `test-first-hour` WARN Ⅲ-7（陈执事记忆点自然排期不可靠）；`audit-act2.mjs` 旧阈值 8–12 对 64 张报错 | §2.4、§5.3 | lead 确认接受；后续卡清理旧脚本阈值 |
| **P2（非阻断）** | 768/820/1100「宗门广场×百宝阁」木牌重叠（P2 外观）；`app-version.json` 旧值、P-18 仍写 0.2.0；clone 缺素材 404 | §5.1、§2.6、§8 | 后续小修/发布时一并更新；正式包在 lead 完整工作区构建 |

---

## 10. 交付记录（ls-remote 证据）

- 基线 `git rev-parse HEAD`：`1b4129572ae74523905ade29e45b7f68189b0ee3`
- 基线 `git ls-remote origin refs/heads/lingxu/integration refs/heads/main` 原始输出（`evidence/ls-remote-baseline.txt`）：

```text
1b4129572ae74523905ade29e45b7f68189b0ee3	refs/heads/lingxu/integration
61f6ba98b37d4fbd47fbb7e33eb491914ab684ad	refs/heads/main
```

- 交付分支：`deliver/GATE-040`（从基线切出，未碰 `main`）
- 本地提交（报告 + 证据 + 截图）：`5202c87f8bd5d2751ef73aa274274b008307408d`
- 推送尝试（按 §1.3，失败后立即停手，不重复重试、不假称已推）：

```text
$ git push origin HEAD:refs/heads/deliver/GATE-040
exit=128
致命错误：could not read Username for 'https://github.com': terminal prompts disabled
```

- `git ls-remote origin refs/heads/deliver/GATE-040` 原始输出：**空**（远端无此分支；本沙箱无 GitHub 写凭证）。
- 回退交付（bundle + 补丁，供 lead/用户落地）：
  - bundle：`/workspace/GATE-040/deliver-GATE-040.bundle`（base `1b4129572ae74523905ade29e45b7f68189b0ee3`；含本分支全部提交；`git bundle list-heads` 与最终 HEAD 见 `/workspace/GATE-040/delivery.txt`）
  - 补丁：`/workspace/GATE-040/patches/*.patch`（`git format-patch 1b4129572ae74523905ade29e45b7f68189b0ee3..deliver/GATE-040`）
  - 落地命令：`git fetch /workspace/GATE-040/deliver-GATE-040.bundle deliver/GATE-040:deliver/GATE-040`
- 说明：本段为推送失败后的回填提交；最终本地 HEAD 与 bundle 头以 `/workspace/GATE-040/delivery.txt` 的 `git rev-parse HEAD` / `git bundle list-heads` 输出为准，远端未变（`lingxu/integration` 仍为 `1b41295…`，`main` 仍为 `61f6ba9…`）。
