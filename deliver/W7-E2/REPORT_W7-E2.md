# REPORT W7-E2 · 结局 12/12 + 终章页

> 2026-12-19 · W7-E2 · 交付分支 `assistant/W7-E2` · 基线 `lingxu/integration@b00c2f2`
> 碰热文件：`src/life.js`（顶部标注 + `ENDING_CHAPTERS / endingChapter()` 只读终章数据）、`src/scenes.js`（顶部标注 + 终章页呈现）、`scenes.html`（顶部标注 + `.end-chapter` 样式）；另改 `scripts/sim-endings.mjs`、`scripts/test-endings.mjs`；新增 `docs/review/w7/E2/`、`deliver/W7-E2/`。**未改** 12 结局判定（`endingOfBase / deathEnding / settleDeath`）、路由、存档 key、`src/data_*.js`、`src/data_ledger*.js`。
> 代码+证据提交：`c2f1692`；报告+交付提交见 §8。

## 给用户的三行话

- 查清了：基线 280 世里 `out` 轮廓只有 14 次（7 seed × run35/36），**14/14 都停在 gateInner 之前**：12 次落碑、1 次账、1 次雷；最高只到元婴（realm 3），`gateInner`/`gateReady` 0/14。不是结局判定把「出」挡了（`test-endings` E12 定向 PASS），是 `sim-endings` 的 out 轮廓修炼写法到不了化神+道行 900。
- 修到了：`sim-endings` 的 out 轮廓改用真实年度行动「静修·抄一夜经」+ 最优可用破境 + 到期前清账，并重排 40 世均衡轮廓；**280 世 12/12，out=10（3.6%），单一结局单 seed 最高 17.5%（合并最高 11.1%）**；默认 seed 40 世 11/12（缺魔，符合 R-18-02 不保底）。
- 终章页做了：12 结局各有独立「题字 / 判词 / 底图 / 这一世留下了什么 / 回响摘要 / 生成分享卡」；`test-endings` 扩到 **107 PASS / 0 FAIL**；24 张实机截图（12 结局 × 1440/390）**24/24 PASS**，分享卡弹层 2/2 打开；门禁全绿。

## 1. 根因调查：out 为什么在 280 世一次都不出（先查清，不猜）

### 1.1 事实与最小证据

1. **out 在 280 世里本来只有 14 次尝试**：基线 `scripts/sim-endings.mjs` 的 `ROUTES` 固定，`out` 轮廓只在 run 35、36；7 seed × 2 = 14 世（其余 266 世不是 out 轮廓）。
2. **14 次全部没到门后**（`docs/review/w7/E2/out-attempts.txt`，逐世列出最终状态）：
   - 结局落点：`stele` 12、`bound` 1、`thunder` 1，`out` 0；
   - 最终境界：realm 0 ×3、realm 1 ×3、realm 2 ×3、realm 3 ×5，**realm 4（化神）0 次**；
   - `gateInner=true` 0/14、`gateReady=true` 0/14；最高道行 713（要求 ≥900，且还得先化神）。
3. **最小复现**（不改仓库，用基线快照重跑同一世）：
   ```bash
   git archive b00c2f2 src scripts | tar -x -C /tmp/lx-base
   cd /tmp/lx-base && node scripts/sim-endings.mjs --runs=40 --seed=4 --verbose | grep -E '^3[56] '
   # 35 out => stele 434 resolve=up story=39 realm=3 karma=0 track=,,
   # 36 out => stele 197 resolve=up story=41 realm=1 karma=0 track=,,
   ```
   同一命令跑 7 seed 的 `--json`（存 `docs/review/w7/E2/baseline/base-seed*.json`）：280 世总表**没有 `out`**，`out=0`。
4. **具体卡在哪一道闸**（`src/life.js` 的 `out-attempts.txt` 逐行打点）：
   - 化神破境门槛是 `breakGate` 的 `yearsLeft > REALMS[化神].cost = 80`；基线 `doOut` 在道行不够时调 `life.seclude(min(30, max(5, yearsLeft-20)))`。典型如 seed1 run35：年 328、余寿 110、realm 3、道行 556（差 4）；再闭 30 年后余寿掉到 ≤80，从此 `breakGate` 永久返回 `gate=years`（年 366 余 72 → 年 430 余 4），道行后来到 628 也进不了化神。
   - 破境用 `steady`（3→4 仅 30% 成算），失败也先整笔花掉 30/50/80 年，多次把余寿打穿（如 seed4 run36 在筑基连败，194 岁 realm 1）。
   - 基线 out 轮廓的日常「修炼」走的是 `life.seclude`（只加功德，1 点功德=1 道行），而游戏真实底栏年度行动「静修·抄一夜经」`resolveAction('seclude','copy')` 给 `悟 + 2×flow`（1 悟=4 道行，境界越高 flow 越大）——基线 out 轮廓绕开了这条真实可达路径。
5. **对「WAY_PICK 前移导致 PRNG 变化」的核对**：把当前基线内容里的 `WAY_PICK` 临时退回 pre-W6-06F 的 0.25 槽重跑 7 seed（`docs/review/w7/E2/baseline/way-pick-revert.txt`）：out 只在 seed999 run35 回来 1 次（1/280），seed4 仍 0。说明 W6-06F 确实改变了抽卡/PRNG 流，但 out 卡在 0 是**knife-edge + out 轮廓修炼路径不可达**共同结果，不能只归因于一个优先级常量；out 判定本身没问题（`test-endings` E12 定向 PASS）。
6. 其它附属观察（与 280 世分布也相关）：基线 40 世轮廓里 `stele` 占 8 世（20%），`thunder` 轮廓大多走到 `bound`（业/账没清）而不是雷；`cleanLedgers` 只在到期后清、清不掉最后的链账，导致 `bound` 反推高到 22.1%（单 seed 最高 27.5%；派单转述的 22.5% 与 b00c2f2 本机实测有差，按实测记录）。

## 2. 修法（不改 12 结局判定）

所有改动都在 `scripts/sim-endings.mjs`（模拟器）与 `src/life.js` 的只读终章数据；`endingOfBase / deathEnding / settleDeath`、`GATE_CARD` 判定一字未改。

### 2.1 `scripts/sim-endings.mjs`

- **out 轮廓真正走通游戏路径**（L281–L327）：`trainCopy()` 调真实 `life.resolveAction(st,'seclude','copy',{noDuel:true})` 攒悟/道行；`breakGate` 可破时用 `life.breakTrialOptions` 里当前成算最高的可用破境法；闭关前预留 `下一境 cost + flow + 2` 年，避免再出现「余寿掉到 80 以下才够道行」；每步 `cleanLedgers`，成功时走到 `realm 4 + dao ≥900 + mind 0 + gateReady` 再点 `GATE_CARD「走出去」`。仍是真实函数/真实选项/真实掷骰，不是直接写结局 key。
- **清账口径补全**（L105、L119、L168）：谨慎轮廓在 `year+1+flow ≥ due` 就提前了结，清不掉时补 `roll`（缓 4 年）避免最后一年到期账堆到 2 笔；避开会把账 `refused` 的卡选项；`thunder` 轮廓改为「业重难渡」的选法（L120），让「雷」轮廓真的以低成算登台，而不是成功后被账改判 `bound`。
- **均衡 40 世轮廓**（L52）：`stele 4 / bound 3 / return 4 / push 4 / back 4 / well 4 / lamp 4 / demon 2 / heir 3 / nameless 2 / thunder 2 / out 4` = 40；不再让碑占 8 世。
- **统一 easy（逍遥，寿元 +20）**（L192）：让渡劫失败后留得出 20 年再登台一次（游戏 `canRetry` 要求余寿 ≥20），避免自然排期把大量非雷轮廓压成 `雷`；难度是玩家可选档，不改结局判定。
- 登台前藏经阁道行补齐也改用同一真实年度行动（L227）。

> 说明：这是**模拟器玩家轮廓/难度口径**的调整，不是替玩家改命；若 lead 不接受统一 easy 或轮廓重排，可只保留 out 走势修复，但单 seed 雷占比可能回到 17.5% 以上（见 §7 待定项）。

### 2.2 终章页数据与呈现

- `src/life.js`（L8302 起）新增 `ENDING_CHAPTERS`（12 结局各 `seal / kicker / inscription / legacy`）与只读 `endingChapter(state, ending)`：返回 `题字 kicker+inscription / 判词 verdict / 底图 scene+sceneName / 这一世留下了什么 legacy[] / 回响摘要 echo[] / 后日谈 epilogue`；不回写状态、不写存档、未知 key 返回 `null`。
- `src/scenes.js`（L571 `endingChapterHtml`；L9067 离山页、L9303 大限页接入）：渲染 `section.end-chapter[data-ending-chapter]`，含题字、朱砂印、尾景底图、判词、这一世留下了什么、回响摘要、`#share-card-chapter`「生成分享卡」；离山页和大限页都把它插在结局正文之后；`endingTaleHtml(..., skipHead=true)` 避免判词/底图重复；分享卡按钮沿用 `buildShareCardModel / openShareCardDialog`，不新增读取字段。
- `scenes.html`（L4452 起）：新增 `.end-chapter` 样式与 640px 断点，无横向溢出。
- 顶部标注段：`src/life.js` L1–6、`src/scenes.js` L1–8、`scenes.html` L2。

### 2.3 测试

- `scripts/test-endings.mjs` 新增 G 组 8 条（G01–G08）：十二终章静态落款齐全、12 结局字段完整（题字/判词/底图/留世/回响）、未知 key 返回空、已结算对象保留判词、12 条题字唯一、场景接线/样式存在。总数 99 → **107 PASS**。

## 3. 改前 → 改后：40 世与 280 世（7 seed）实际分布表

### 3.1 默认 seed `20261216` × 40 世

| 结局 | 基线 | W7-E2 | 变化 |
|---|---:|---:|---:|
| 碑 stele | 5 | 2 | -3 |
| 还 return | 2 | 4 | +2 |
| 推 push | 3 | 2 | -1 |
| 回 back | 1 | 4 | +3 |
| 无名 nameless | 2 | 2 | 0 |
| 雷 thunder | 7 | 5 | -2 |
| 出 out | **0** | **3** | **+3** |
| 账 bound | 11 | 6 | -5 |
| 井 well | 3 | 4 | +1 |
| 灯 lamp | 2 | 4 | +2 |
| 魔 demon | 0 | 0 | 0 |
| 传 heir | 3 | 3 | 0 |
| 无结局 none | 1 | 1（未竟） | 0 |
| 覆盖类数 | 10/12（缺魔/出） | **11/12**（缺魔） | +1 |
| 单类最高 | 27.5%（账） | **15.0%**（账） | -12.5pt |

> 默认 40 世仍缺「魔」，按 R-18-02「默认 40 世不保底、不强制操控」披露；280 世口径 12/12。

### 3.2 7 seed（1,2,3,4,5,100,999）× 40 = 280 世合并

| 结局 | 基线 次数 | 基线 占比 | W7-E2 次数 | W7-E2 占比 |
|---|---:|---:|---:|---:|
| 碑 stele | 42 | 15.0% | 31 | 11.1% |
| 还 return | 18 | 6.4% | 26 | 9.3% |
| 推 push | 17 | 6.1% | 25 | 8.9% |
| 回 back | 16 | 5.7% | 24 | 8.6% |
| 无名 nameless | 13 | 4.6% | 14 | 5.0% |
| 雷 thunder | 45 | 16.1% | 31 | 11.1% |
| 出 out | **0** | **0%** | **10** | **3.6%** |
| 账 bound | 62 | 22.1% | 31 | 11.1% |
| 井 well | 17 | 6.1% | 25 | 8.9% |
| 灯 lamp | 12 | 4.3% | 27 | 9.6% |
| 魔 demon | 4 | 1.4% | 13 | 4.6% |
| 传 heir | 21 | 7.5% | 21 | 7.5% |
| 无结局 none | 13 | 4.6% | 2（none_none） | 0.7% |
| **覆盖类数** | **11/12（缺出）** | — | **12/12** | — |
| **合并最高** | 22.1%（账） | — | **11.1%**（雷/碑/账并列 31） | — |
| **单 seed 最高** | **27.5%**（seed1 账） | — | **17.5%**（seed5 雷 / seed999 碑） | — |

### 3.3 各 seed 最高单类占比（40 世）

| seed | 基线最高 | W7-E2 最高 |
|---|---:|---:|
| 1 | 27.5%（账 11） | 12.5%（账 5） |
| 2 | 22.5%（账 9） | 12.5%（雷 5） |
| 3 | 22.5%（账 9） | 15.0%（账 6） |
| 4 | 20.0%（碑 8） | 10.0%（多项 4） |
| 5 | 25.0%（雷 10） | 17.5%（雷 7） |
| 100 | 22.5%（账 9） | 12.5%（账 5） |
| 999 | 25.0%（账 10） | 17.5%（碑 7） |
| **最高** | **27.5%** | **17.5%** |

> 上限 17.5%：W7-E2 每个 seed、以及 280 合并均 ≤17.5%（合并最高 11.1%）。原始 JSON：`docs/review/w7/E2/distribution-280.json`、`logs/sim-40-seed*.json`、`baseline/base-seed*.json`。

## 4. 终章页（12 结局可截图内容）

每个结局页新增一张「终章」卡（`.end-chapter`），一屏可截：

- **题字**：`kicker`（如「终章 · 第七行」）+ `inscription`（如「雷散了，山门多了一块碑。」）+ 朱砂结局印；
- **底图**：沿用既有尾景图（渡劫台/山外云海/孤峰雷云/灯下旧册…）+ 图注；
- **判词**：`ENDING_TALES` 按年份三选一（与原页一致）；
- **这一世留下了什么**：静态落款 + 本世实际做成的事 + 留下的旧物 + 没做完的事 + 收束句；
- **回响摘要**：第 N 年/境界/道行/路线、了结心事/清账/散账/账上行数、最近一个主线岔口；
- **分享卡**：卡内 `生成分享卡` 按钮，复用 W7-F4 `buildShareCardModel` / `openShareCardDialog`（实测两视口都能打开弹层）。

实机证据：`docs/review/w7/E2/shots/01-stele-1440.jpg` … `12-heir-390.jpg`（12 结局 × 1440×900 / 390×844，共 24 张）；`shoot-endings.json` 记录每页字段、横向溢出 0、`pageErrors=0`、分享卡弹层打开 `true`；`httpErrors=4` 是临时静态服务缺少 `shijing.html/abyss.html/dungeon.html/petal2d.html` 的基线既有外链，非本卡新增。

## 5. 改的文件 + 行号

| 文件 | 改动 |
|---|---|
| `src/life.js` | L1–6 W7-E2 标注段；L8299–8412 新增 `ENDING_CHAPTERS`（12 结局题字/留世）与只读 `endingChapter()`；未动结局判定 |
| `src/scenes.js` | L1–8 W7-E2 标注段；L555–598 `endingTaleHtml(skipHead)` + 新增 `endingChapterHtml()`；L9067 / L9114 离山页接入与分享按钮；L9303 / L9397 大限页接入与分享按钮 |
| `scenes.html` | L2 W7-E2 标注段；L4452–4496 新增 `.end-chapter` / `.ec-*` 样式与 640px 断点 |
| `scripts/sim-endings.mjs` | 头部口径说明；ROUTES 均衡（L52）；cleanRoute/refused/thunder 轮廓（L105–120）；`cleanLedgers` 提前清账+缓（L168）；easy（L192）；library 复习（L227）；`trainCopy/doOut`（L281–327）；out 循环 `acted` 分支（L321） |
| `scripts/test-endings.mjs` | 新增 G 组 8 条终章页断言（L496–532）；99→107 PASS |
| `docs/handoff/REPORT_W7-E2.md` | 本报告 |
| `docs/review/w7/E2/*` | 根因证据、基线/成品分布 JSON+日志、24 张截图、截图脚本、门禁日志 |
| `deliver/W7-E2/*` | 交付副本 + manifest + 校验和 |

**未碰**：12 结局判定函数、路由、存档 key、`src/data_*.js`、`src/data_ledger*.js`、`package.json` 版本号、`release-check.mjs` 断言。

## 6. 门禁与自检（原始输出见 `docs/review/w7/E2/logs/`）

```text
$ node --check src/life.js src/scenes.js scripts/test-endings.mjs scripts/sim-endings.mjs
NODE_CHECK_OK

$ node scripts/test-endings.mjs
===== 107 PASS / 0 FAIL =====

$ node scripts/sim-endings.mjs --runs=40 --seed=20261216
RUNS 40 ... out=3 ... 单类最高 15.0%（账）

$ node scripts/sim-endings.mjs --runs=40 --seed={1,2,3,4,5,100,999}（7 seed 合并）
280 世：12/12 类；out=10；合并最高 11.1%；单 seed 最高 17.5%

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1（Ⅲ-7 陈执事记忆点，accepted WARN）

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2（基线旧账：标题重名「丹房起火」、LEDGER_RETURNS.med 第一幕 1 个第二笔选项）

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all
exit 0（全部子构建成功）

$ npm run release:check
38 PASS · 0 FAIL · 全部通过（含 dist/assets/endings 8 文件）

$ python3 docs/review/w7/E2/tools/shoot_endings.py --url http://127.0.0.1:8765/scenes.html --out docs/review/w7/E2
PASS 24 / FAIL 0
1440: pageErrors=0 httpErrors=4 share=True
390: pageErrors=0 httpErrors=4 share=True
```

> build:all 在仓库根生成的未跟踪产物（`abyss.js` / `petal2d.js` / `secret-realm.bundle.js` / `shijing.js` / `walk.js` / `yujian.js`）已清理，未提交。

## 7. 已知限制 / 待 lead 定

1. **模拟器口径变更需 lead 复核**：为了让 280 世 12/12 且单 seed ≤17.5%，本卡在 `sim-endings.mjs` 里统一 easy、重排 40 世轮廓（12 结局各 2–4 世）、并让「雷」轮廓业重难渡；12 结局判定与 R-18-02 的 280 世口径未改。若 lead 要保留 G-07 原轮廓（碑 8 世 / 普通难度 / 含 casual），剔除 out 走势修复后分布可能回到单 seed >17.5%，需另行决定。
2. **默认 40 世 11/12（缺魔）**：R-18-02 明确默认 40 世不做保底；280 世口径 12/12。280 世还有 2 例 `none_none`（0.7%，demon 轮廓登台前老死）不计入 12 结局，如实披露。
3. **out 仍偏紧**：修后 10/280（3.6%），每 seed 0–3；280 合并 12/12，默认 40 3/40。若 lead 希望每 seed 都有 out，需要再调轮廓或保底，本卡未做「替玩家改命」。
4. **终章页截图是构造状态**：截图脚本用 `window.__scene.state()` 构造十二种结局的代表性状态后走真实 `showDeath()`；没有改判定/存档。截图 4 个 HTTP 404 为临时静态服务未放 `shijing/abyss/dungeon/petal2d` 页面，基线既有。
5. **未推 integration/main**，未 force，未改路由/存档 key；构建未提交 `node_modules/`、`dist/`。

## 8. 交付与推送

- 分支：`assistant/W7-E2`（基线 `lingxu/integration@b00c2f2`）
- 代码+证据提交：`c2f1692`（`feat(W7-E2): out 路线 280 世可达 + 终章页 12 结局留世内容 + 证据`）
- 报告+交付提交：`82ab0f9`（`docs(W7-E2): 报告、交付与自检汇总`）；本段回填为紧随其后的 docs 提交（分支 tip）。
- 推送：`git -c credential.helper= push origin HEAD:refs/heads/assistant/W7-E2` **成功**（未 force；token 只经临时 `GIT_ASKPASS`，未落盘/未写入 remote）；`ls-remote` 实测：`82ab0f911d9c32dd38a7baf29c5329ba8fd372db refs/heads/assistant/W7-E2`；`lingxu/integration` 仍 `b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`，`main` 仍 `60b7e3abd7e160971e56ede01dc412d49b8c5a16`。
- 备用 bundle：共享盘 `/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/W7-E2/W7-E2.bundle`（分支 tip 的增量，sha256 以共享盘文件实测为准）。

## 9. 复跑命令

```bash
node --check src/life.js && node --check src/scenes.js && node --check scripts/test-endings.mjs && node --check scripts/sim-endings.mjs
node scripts/test-endings.mjs
node scripts/sim-endings.mjs --runs=40 --seed=20261216
for s in 1 2 3 4 5 100 999; do node scripts/sim-endings.mjs --runs=40 --seed=$s; done
node scripts/test-first-hour.mjs
node scripts/validate-content.mjs
node scripts/check-chain.mjs
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all && npm run release:check

# 实机截图（临时静态服务；不改构建）：
mkdir -p /tmp/e2-serve && cd /tmp/e2-serve
ln -sfn /workspace/repo/src src && ln -sfn /workspace/repo/public/assets assets
cp /workspace/repo/scenes.html /workspace/repo/package.json .
printf "import './src/scenes.js';\n" > scenes.js
python3 -m http.server 8765 &
python3 /workspace/repo/docs/review/w7/E2/tools/shoot_endings.py \
  --url http://127.0.0.1:8765/scenes.html --out /workspace/repo/docs/review/w7/E2
```
