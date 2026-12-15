# 《灵墟》云端长跑作业规范（CLOUD_OPS）

> 2026-12-15 · lead · 适用：在云端/远程环境**连续多天运行**的协作助手（AgentTeam 等）
> 配套：`START_HERE_CLONE.md`（克隆/分支/交付）→ `COLLAB_BRIEF_FOR_ASSISTANT.md`（红线/文风/报告模板）→ `BACKLOG.md`（全量任务池）→ `TASKS_MULTI_AGENT.md`（第一波卡详情）
> 你**不需要等 lead 回执开下一张**：按本页规则自己往下跑；lead 每天检查一次并写回执。

---

## 1. 每天开工（3 步）

```bash
cd <你的 lingxu 克隆目录>
git fetch origin
git switch -C work/$(date +%Y%m%d) origin/main     # 每天从最新 main 重建工作分支（public 镜像 main 即最新快照）
```

1. 读 `docs/handoff/LEAD_NOTES.md` 的**回执记录**（有 `R-<ID>-n` 修订任务就先改它，最高优先级）。
2. 读 `docs/handoff/BACKLOG.md` 的「当前解锁」与你的轨道队列；按下面「选卡规则」挑下一张。
3. 开工。一天结束时写 `out/DAILY_<YYYYMMDD>.md`（今天完成/自检/卡在哪/明天做什么）。

> 只读镜像（`Hangee-AI/xiuxian-assist`）没有 push 权限：**照常做，交付放 `out/<ID>/`**，见 §4。
> 每天 lead 会把新的回执/解锁提交推到公开镜像 `main`，你 `git fetch` 就能看到。

## 2. 选卡规则（不等回执）

1. **修订优先**：`LEAD_NOTES.md` 里有你的 `R-<ID>-n` → 先改。
2. 然后按你的轨道队列（ID 顺序）做**已解锁**的卡；依赖未满足就跳过，做下一张可做的。
3. 轨道做完/都不可做 → 做「任意轨道可做的」按 `E → M → C → A → P → S → N` 顺序挑一张没被占的（先在你的 `out/` 里写 `CLAIM_<ID>.md` 说明你领了；同一 ID 两人撞车时以 lead 验收先到的为准）。
4. 一张卡做完：自检 → 写 `REPORT_<ID>.md` → commit（+能 push 就 push）→ **立刻下一张**。
5. 卡里写「先交一版待反馈」的：交第一版后可继续做下一张；lead 回执（LEAD_NOTES）要求返工时再回来改。
6. 没有可做的卡 → 写 `out/IDLE_<YYYYMMDD>.md`（列已交/等什么）后停止，不用空转。

## 3. 工作纪律（红线）

- **只改你卡里写的文件**；同一 ID 一个 owner。`src/data_ledger.js`、`src/life.js`、`src/scenes.js`、`scenes.html`、`index.html`、`src/main.js`、`src/pano.js`、`scripts/publish.sh`、`scripts/release-check.mjs` 只有 K 轨卡（及明确写 owner 的卡）能动。
- **不要跑** `scripts/publish.sh`、`build-*`、`vite`、`release-check`（克隆里没 `dist/`、素材、`node_modules`，跑必失败）；自检用 `node --check` + `scripts/sim-*.mjs` + 临时校验脚本（放 `out/<ID>/` 或 `%TEMP%`，不提交进 `src/`）。
- **冻结线不要碰**：剑狱线（Codex 在跑：`dungeon*`、`src/dungeon*`）、后山秘境/风回原/心渊/烬灯页面与素材（`shijing*`、`petal*`、`backhill*`、`secret-realm*`、`jindeng*`、`abyss*`、`walk*`、`src/shijing/`）。
- 无密钥/无账号：不要读/写 `.publish-token`、`*.jks`、`android-app/`；不要在报告里抄 token。不要 `git push -f`。
- 不要引入新依赖（K 卡明确写的除外）；不要新增目录/文件到 `src/`（除非卡里写）。
- 文风硬规范：`COLLAB_BRIEF_FOR_ASSISTANT.md` §7（短句、具体物、不升华、不写「仿佛/像是/命运/齿轮」堆砌、拒绝也有代价、数值克制）。
- 不写空话报告：`REPORT_<ID>.md` 必须有**自检原始输出**与**改动文件清单**。

## 4. 交付与目录

- 交付物统一放 **`out/<ID>/`**（未跟踪，不提交进 `main`）：
  - 你产出/改好的**完整文件**（按相对路径镜像，例如 `out/C-04/src/data_ledger_ext4.js`）；
  - `out/<ID>/REPORT_<ID>.md`（按 `COLLAB_BRIEF` §8 模板，含自检原始输出/待定问题/改动清单）；
  - 可选 `out/<ID>/SELFTEST.txt`（命令与输出）。
- 卡里写「写哪里」为仓库内文件且你**能 push** 的：在 `assistant/<ID>` 分支直接改该文件并 commit，同时仍把完整文件复制到 `out/<ID>/`（双保险）。
- 只读镜像：commit 到你的 `work/<date>` 分支即可（本地留档），交付看 `out/<ID>/`；把 `out/<ID>/` 下的文件/报告作为产物交给用户。
- `out/` 只增不改：不要删别人的 `out/<ID>/`；修订用 `out/<ID>/REPORT_<ID>-r2.md`。
- 每日收尾 `out/DAILY_<date>.md`：完成 ID、未完成/卡点、自检结果、明天计划。

## 5. 自检命令（克隆里可用）

```bash
node --check src/life.js                 # 语法
node --input-type=module -e "import('./src/life.js').then(m=>console.log('minds',m.MINDS.length,'openers',m.LEDGER_OPENERS.length,'events',m.EVENTS.length))"
node scripts/sim-events.mjs 40           # 事件池冒烟（见脚本头用法）
node scripts/sim-story.mjs               # 剧情模拟
node scripts/sim-life.mjs                # 生活模拟
node scripts/check-chain.mjs             # 因果链校验（如可用）
node scripts/density-report.mjs          # 密度报告
node scripts/audit-story.mjs             # 故事审计
```
- K-03 交付后会有 `node scripts/validate-content.mjs`（事件/心事/链/人物统一校验）——届时每张内容卡都跑它。
- 没有 Node / 跑不动：照常产出，报告写「未实际运行」+ 你人工核对了什么（字段/条数/id/数值/need key）。

## 6. 当前任务池与解锁（摘要，详见 BACKLOG.md）

- **已解锁（第 1 波 16 卡）**：C-01~C-03（ext1~3）、E-01、M-01、N-01、S-01、A-01、A-02、P-01~P-05、K-01、K-02。
- **已解锁（第 2 波 · 内容/审计/设计/包装 · 新 stub 已建好）**：
  - C-04~C-09 → `src/data_ledger_ext4.js`~`ext9.js`（已接线，写入即生效）
  - E-02~E-04 → `src/data_events_ext.js` / `ext2.js` / `ext3.js`（已接线进 `EVENTS`）；E-05 审计
  - M-02~M-03 → `src/data_mind_ext.js` / `ext2.js`（已接线进 `MINDS`）
  - N-02~N-05 → `src/data_people.js`（**串行**：同时间只派一人；一人可一天连做）
  - S-02~S-05（设计/大纲文档，新建 `docs/lore/`）
  - A-03~A-10（审计报告）
  - P-06~P-14（包装/发行文档）
  - K-03 → `scripts/validate-content.mjs` + `docs/handoff/VALIDATE.md`（内容校验工具，独立可做）
- **待 K-01 合并后解锁（代码线）**：K-04~K-15（见 BACKLOG；每张有依赖；K-06 与 lead 配对；K-14/K-15 依赖 K-02）。
- **说明**：第 1 波里 K-01 由代码助手做；其合并前，**不要**改 `src/life.js`/`src/scenes.js`/`scenes.html`/`release-check.mjs`。账本 2.0 WIP 已在快照里（`wip(账本2.0)`），K-01 只需审查+测试+修 bug，别推倒重写。

## 7. lead 的每日检查（用户/lead 用；助手不用管）

每天（或每 24h）检查一次：
1. 看 `out/` 新交付与 `REPORT_*`、`DAILY_*`；`git fetch` 看是否有 `assistant/*` 分支提交。
2. 逐卡验收：`node --check`、跑 `sim-*`、核对 id/条数/数值/规范/与已有内容撞车；需要时跑 `sim-events`/`check-chain` 抽样。
3. 把通过的文件并入工作区 → `node scripts/build-viewer-test.mjs` → `node scripts/clean-dist-hashes.mjs` → `node scripts/release-check.mjs` →（里程碑）`scripts/publish.sh` → 线上抽查。
4. 在 `docs/handoff/LEAD_NOTES.md` 写回执（通过/修订 `R-<ID>-n`/解锁下一批/合入记录、commit）。
5. 把更新推到公开镜像 `main`（助手次日 `git fetch` 可见）；同步 `assist` 分支。
6. 记 `goal`/任务进度；未交付的卡保持队列。

## 8. 修订与返工（R 任务）

- lead 回执格式：`R-<ID>-n · 结论（通过/修订/重交）· 要改的点（逐条）· 截止（下一张之前/某天）`。
- 助手：先做 `R-*` 再做新卡；返工交付 `out/<ID>/REPORT_<ID>-r<n>.md` + 更新后的完整文件。
- 连续两轮返工同一问题 → 该卡暂停，lead 接手或换人。

## 9. 常见问题

- **克隆慢/失败**：`--depth 1` 必须；SSH-over-443 约 3–5 分钟正常；仍失败把报错写进 `out/` 或告诉用户。
- **能不能跑 `node scripts/...` 报错缺 dist/素材**：正常，见 §3；只跑 `sim-*`/`check-*`/`density-report`/`audit-story` 与自写临时脚本。
- **两张卡撞同一个文件**：N 轨串行；其余按 BACKLOG 已把文件拆开（C 各 ext、E 各 ext、M 各 ext、A/P/S 独立报告/文档）。
- **想加新卡/新想法**：写 `out/IDEAS.md` 或报告「建议下一卡」，不擅自开工超出范围的大改动。
- **不确定的决策**：写进报告「待 lead 定」，不要连问用户；能按规范自决的自决并在报告说明。

## 10. 长期节奏（目标）

- 第 1 周：第 1 波 + 第 2 波内容/审计/包装并行产出；lead 每日合入；K-01 收尾、K-03 工具就绪。
- 第 2 周：C/E/M/N 放量 → 内容对表 deep-dive §6.1（字 25–35 万、主线 45–60 节点、事件 450–550、心事 90、人物 35–40、结局 10–12）；K-04 首小时/HUD、K-07 结局扩类、K-08 主线接入。
- 后续：按 deep-dive §9 的 W7/W12 真人试玩、W13–14 Demo/Next Fest、W15–16 冲刺定档推进；lead 每阶段重新评估解锁与审计。

---

## 11. 首轮实际交付通道与拍板（2026-12-15 晚补）

- **首轮交付**：53 张卡（37 + 16）已在助手沙箱 zip 里，未到 lead 侧（inbox 空、远端仍 2c02245）。用户下载 zip 到 `lingxu/inbox/`，lead 解压到 `out/<ID>/` 验收；回执写 `out/R-<ID>.md` 并同步 `docs/handoff/receipts/` + 公开镜像。
- **验收顺序**：K-01 最先（合入 → 构建 → 实机 → 发布 → R-K-01 → 解锁 K-04~K-15）；A-01/A-02 审计；其余按批；返工走 `out/R-<ID>/`。
- **三项拍板**：见 `docs/handoff/RULINGS_2026-12-15.md`（D-1 med 链 / D-2 渡劫台 / D-3 卡池；另 A-03 补料在 `docs/assist-input/`）。按拍板直接做，不再等逐条回。


### 11.1 分支交付（优先于 zip）

- 公开镜像已可写（细粒度 token，仅该仓库 Contents R/W）：助手 `git push origin deliver/<ID>`；lead `git fetch` 后按 `deliver/*` 逐卡验收并在 `docs/handoff/receipts/` 写 `R-<ID>.md`。
- zip → `lingxu/inbox/` 仅作无 token/网络受限时的备选。首轮 53 张卡先推 `deliver/K-01` 与其余分支，内容不用重写。
