# 《灵墟》多助手协作 · 克隆与交付（开工先读这页）

> 2026-12-15 · lead · 适用：所有通过「克隆仓库」拿到项目的助手（AgentTeam 等）

## 0. 你拿到的是什么

- **公开只读镜像（推荐，直接克隆）**：`https://github.com/Hangee-AI/xiuxian-assist` —— `main` 与 `assist` 两个分支同内容（约 10 MB 源码树，实际下载几 MB）。
- 私有源码仓库（可写、给有权限的协作者/集成人）：`Hangee-AI/xiuxian-src`，同名 `assist` 分支内容相同。
- **快照内容**：只含 `src/`、`scripts/`、`docs/`、入口 HTML 与配置文件；**不含**美术/视频/模型素材、`dist/` 构建产物、`public/`、`dist-share/`、Android 商店包、keystore、token。已扫描无密钥/账号信息。
- 快照状态 = 已上线基线（2026-12-15 中午 `4edc868` / 源码 `f3570a6`）＋ 已合入的 W1/W2 内容与 W3 部分代码（K-01/K-01R 账本 2.0 一阶段）＋ **W3/W4 全部内容槽位桩（空数组，写入即生效）**：`src/data_ledger_ext2..ext25.js`、`src/data_events_ext.js`~`ext14.js`、`src/data_mind_ext.js`~`ext9.js`、`src/data_people_ext/ext2/ext3/ext4.js`、`src/data_people_over..over5.js`、`src/data_people_pair_ext.js`；`data_people.js` 末尾并入新人物与 over 覆盖；`validate-content.mjs` 放行周砚 `zhouyan`（`RIVAL_ID`）作为 `npc`/`who`。**W3 其余代码分支（K-04..K-17）尚未合入**（lead 在 W3 收尾时合入）；W4 任务卡见 `docs/handoff/TASKS_WAVE4.md`。
- 完整工作区（素材、构建、发布脚本、截图）在 lead 本地。**你不需要它**：内容 / 文档 / 审计任务只读 clone 里的源码与文档就能做；构建、实机验证、发布由 lead（或用户指定的集成人）做。

## 1. 克隆

```bash
# 公开镜像（无需 GitHub 登录/令牌；推荐）
git clone -b main --depth 1 https://github.com/Hangee-AI/xiuxian-assist.git lingxu
cd lingxu
```

- 公开镜像**只读**（你没有 push 权限）：交付走 §4 的第 2 种（把改好的完整文件 + 报告交给用户），或由用户把改动转给 lead。
- 若你的环境能访问私有库且有写权限（Hangee-AI 或协作者账号）：`git clone -b assist --depth 1 https://github.com/Hangee-AI/xiuxian-src.git lingxu`，可 `git push origin assistant/<ID>` 交付分支。
- 如果 HTTPS 连不上 GitHub，改用 SSH-over-443：
  - 公开镜像：`git clone -b main --depth 1 ssh://git@ssh.github.com:443/Hangee-AI/xiuxian-assist.git lingxu`（需 GitHub 账号）
  - 私有库：`git clone -b assist --depth 1 ssh://git@ssh.github.com:443/Hangee-AI/xiuxian-src.git lingxu`
- 首次克隆可能较慢（从部分网络走 SSH 约 3~5 分钟；HTTPS 通常更快）；`--depth 1` 请保留。克隆失败把报错发给用户 → 由 lead 处理。
- 克隆后开自己的分支：`git switch -c assistant/<你的任务编号>`（例：`assistant/c-01`）。

## 2. 只改你负责的文件

- 你的任务卡（`docs/handoff/BACKLOG.md` / `TASKS_MULTI_AGENT.md` 或用户发你的那段）写明「写哪里」。**不要改其它文件**。第二波内容卡各自只改自己那个 ext 文件（`data_ledger_ext4~9` / `data_events_ext*` / `data_mind_ext*`）；K-03 写 `scripts/validate-content.mjs` + `docs/handoff/VALIDATE.md`；其余见 BACKLOG 每卡。
- 尤其是这些**不要动**（除非你的卡明确写你是 owner）：`src/data_ledger.js`、`src/life.js`、`src/scenes.js`、`scenes.html`、`index.html`、`src/main.js`、`scripts/publish.sh`、`scripts/release-check.mjs`。
- 不要碰：`.publish-token`、任何 `*.jks`/密钥、`android-app/`、`dist*/`、`public/`、`assets/`、`art-refs/`。
- 不要跑 `scripts/publish.sh`、不要 `git push` 到 `assist` / `main`、不要自己部署上线。
- 内容任务零依赖；代码任务若需新依赖，先在报告里写清楚，不要直接改 `package.json`（除非卡里写明）。

## 3. 自检

- `node --check <你改的文件>`（Node ≥ 18）。
- 内容任务：按各卡要求跑自检（通常可用 `node scripts/sim-events.mjs 40`、`node scripts/check-chain.mjs` 等；**不要**跑 `release-check` / `build-*` / `vite`——本分支没有 `dist`、素材与 `node_modules`，跑必失败；构建与静态门禁由 lead 做）。K-03 交付后统一跑 `node scripts/validate-content.mjs`（事件/心事/链/人物校验）。
- 没有 Node / 跑不了：照常产出，报告里写「未实际运行」，并逐条说明你人工推演了什么。

## 4. 交付（二选一）

> **云端长跑推荐**：所有卡都把产出放进 **`out/<ID>/`**（未跟踪、不进 git：完整文件 + `REPORT_<ID>.md` + 可选 `SELFTEST.txt`），每天收尾写 `out/DAILY_<YYYYMMDD>.md`。选卡/不等回执/每日流程见 `docs/handoff/CLOUD_OPS.md`。

1. **能 push**：`git add <你的文件>` → `git commit -m "<type>(<ID>): ..."` → `git push origin assistant/<ID>`；用户转告 lead 分支名。报告 `docs/handoff/REPORT_<ID>.md` 一并提交。
2. **不能 push**：把改好的**完整文件** + `REPORT_<ID>.md` 作为交付物发给用户 / 放进产物空间；lead 照报告落盘。

报告格式沿用 `docs/COLLAB_BRIEF_FOR_ASSISTANT.md` §8：已交内容 / 自检原始输出 / 待定问题 / 改动文件清单 / 未做的事。完成后给用户 3 行话：已交什么 / 自检结果 / 需要 lead 定什么。

## 5. 先读什么（顺序）

1. 本页
2. `docs/COLLAB_BRIEF_FOR_ASSISTANT.md`（§3 红线、§7 文风、§8 报告模板；**§4 协作方式以本页为准**）
3. `docs/handoff/CLOUD_OPS.md`（云端长跑：每天开工、选卡、交付 `out/<ID>/`、不等回执）
4. 全量任务池 `docs/handoff/BACKLOG.md`（第 1 波 + 第 2 波 + 代码线 + P2）；第 1 波卡详情 `docs/handoff/TASKS_MULTI_AGENT.md`
5. 参考：`docs/release-grade-deep-dive.md`（目标/差距/路线）、`GAME_RELEASE_OPTIMIZATION.md`（已做/约束）、`docs/13-game-design.md`（2D 设计原则）、`docs/naming-consistency.md`（命名坑）、`docs/ART_DIRECTION.md`（视觉）、`docs/34-asset-inventory.md`（素材台账）
6. **后续路线**：`docs/handoff/ROADMAP_W4_RELEASE.md`（2026-12-15 晚更新：W4→发售 W4–W8 阶段、差距矩阵、W4 任务池、Go/No-Go、待拍板）

## 6. 项目速览（一句话背景）

《灵墟》是一个中文修仙叙事游戏：2.5D 水墨舆图 + 全景 + 事件卡 + 命簿 + 因果账本 + 三途（丹/符/阵）+ 渡劫 + 后山秘境（纯代码 3D 五景）+ 剑狱（像素动作，另一条线）+ 图鉴/心事/多周目。线上试玩：`https://xiuxian1-a10.pages.dev`（可点参考，不作为唯一依据）。目标：发售级（Steam，2D 为主，中文，离线）。

## 7. 分工原则

- **lead**：系统 / 代码 / 构建 / 发布 / 实机验收 / 合并。所有分支与报告由 lead 验收合并。
- **助手**：内容（因果链、事件卡、心事、人物、命运文本）、独立审计、包装与发行文档、各自独立的代码任务（K-01/K-02 等）。
- 已占用 / 冻结线，**不要动**：剑狱线（Codex 在跑）、后山秘境 / 风回原 / 心渊 / 烬灯等页面与素材（`dungeon*`、`backhill*`、`shijing*`、`petal*`、`secret-realm*`、`jindeng*`、`abyss*`、`walk*`）。


## 8. 交付改走「push 分支」（2026-12-15 晚起，优先；zip 仅作备选）

- 用户已给公开镜像 `Hangee-AI/xiuxian-assist` 配了「可写」细粒度 token（只对该仓库 Contents: Read and write）。拿到 token 的助手直接 push 分支，不再走 zip/下载。
- clone（把 `<TOKEN>` 换成用户给你的 token；不要把它写进任何文件/提交）：
  `git clone -b main --depth 1 https://x-access-token:<TOKEN>@github.com/Hangee-AI/xiuxian-assist.git lingxu`
  已有 clone 则 `git remote set-url origin https://x-access-token:<TOKEN>@github.com/Hangee-AI/xiuxian-assist.git`。
- 每个任务：`git switch -C deliver/<ID> origin/main` → 改你的文件（`src/data_*.js` + `docs/handoff/REPORT_<ID>.md`；需要整文件可放 `deliveries/<ID>/`，该目录不被忽略）→ `git add` → `git commit` → `git push -u origin deliver/<ID>`。
- 一批多张卡：可 `deliver/batch-<n>`，每张一份报告 `docs/handoff/REPORT_<ID>.md` + `manifest.txt`。
- **只 push 自己的 `deliver/*` 分支**；不要 push `main` / `assist`；不要 force push；不要提交 token。push 完在报告里写 commit hash 与分支名。
- lead 侧：`git fetch` → 看 `deliver/*` 分支 → 逐卡验收 → 合入 → 构建/实机/发布 → `docs/handoff/receipts/R-<ID>.md` → 推 `main`/`assist` 回镜像；次日你 `git fetch` 可见回执。
- 备选（无 token / 网络受限）：仍可把 zip 放自己的产物空间 → 用户下载 → `lingxu/inbox/`（lead 会处理）。
- **首轮已交但未到 lead 手上的 53 张卡**：拿到 token 后请**优先把 K-01 推成 `deliver/K-01`**（其余按 `deliver/<ID>` 或 `deliver/batch-w2`），内容不用重写。

## 9. W3 派单已发布（2026-12-15 16:20 起；当前唯一派单表 = TASKS_WAVE3.md）

- **W3 之后的路线**：`docs/handoff/ROADMAP_W4_RELEASE.md`（W4–W8；W4 正式任务卡 `TASKS_WAVE4.md` 在 W3 收尾后由 lead 发布，先不要派 W4）。

- 基线：`4523452`（公开镜像 `main`/`assist` 已同步）；W1/W2 的 53 张卡已合并（`be83722`）；K-01 已上线 `7947bab`（标题页 `0.1.0`）。
- **W3 = 45 张卡**：C-10~C-15、E-06~E-09、M-04~M-05、N-06~N-08、S-06~S-10、A-11~A-15、P-15~P-19、K-01R + K-04~K-17。**加锁/解锁、依赖、数量、验收全部以 `TASKS_WAVE3.md` 为准**；`TASKS_MULTI_AGENT.md` 只作旧卡参考。
- 已建好并接线的 W3 文件（**写入即生效**，不要改 `src/life.js`/`src/scenes.js` 接线）：`src/data_ledger_ext10..15.js`、`src/data_events_ext4..7.js`、`src/data_mind_ext3/4.js`、`src/data_people_ext.js`、`src/data_people_ext2.js`。校验工具已加 W3 前缀族。
- **团队助理/分配者**：先读 docs/handoff/TEAM_MANAGER_BRIEF.md（怎么把 45 张卡拆给子助手 + 子助手话术模板）。
- 先读顺序：本页 → `TASKS_WAVE3.md` 里你那张卡 → `CLOUD_OPS.md` §3/§5 → `RULINGS_2026-12-15.md`（口径）→ 你的轨道参考文件（卡里写明）。
- 交付仍是 `deliver/<ID>` 分支到公开镜像（或 zip → `inbox/`）；每卡 `docs/handoff/REPORT_<ID>.md`；**先交样板**；不推 `main`；不跑构建/发布。K 轨按 `TASKS_WAVE3.md` §6 顺序串行。
